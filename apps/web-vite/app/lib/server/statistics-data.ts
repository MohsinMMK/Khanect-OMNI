/**
 * Server-only statistics data helpers for web-vite (TanStack Start).
 *
 * Adapted from legacy statistics data layer.
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";

interface RevenueRow {
  amount: number | null;
}

// ---------------------------------------------------------------------------
// Public result types
// ---------------------------------------------------------------------------

export interface DashboardStatsResult {
  patientCount: number;
  appointmentsTodayCount: number;
  staffCount: number;
  revenueThisMonth: number | null;
  warning: string | null;
}

export interface StatisticsDataContext {
  tenantId: string;
  userId: string;
  role: string;
}

// ---------------------------------------------------------------------------
// fetchTenantDashboardStats
// ---------------------------------------------------------------------------

/**
 * Returns dashboard statistics for a tenant,
 * explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty — callers must supply a resolved tenant context.
 */
export async function fetchTenantDashboardStats(
  ctx: StatisticsDataContext,
): Promise<DashboardStatsResult> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required for statistics queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const warnings: string[] = [];

  // Get patient count
  const { count: patientCount, error: patientError } = await supabase
    .from("patients")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", ctx.tenantId);

  if (patientError) {
    warnings.push("patient count");
  }

  // Get today's appointments count
  const today = new Date().toISOString().split("T")[0];
  const { count: appointmentsCount, error: appointmentsError } = await supabase
    .from("appointments")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", ctx.tenantId)
    .gte("scheduled_at", `${today}T00:00:00`)
    .lt("scheduled_at", `${today}T23:59:59`);

  if (appointmentsError) {
    warnings.push("appointments count");
  }

  // Get staff count
  const { count: staffCount, error: staffError } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", ctx.tenantId);

  if (staffError) {
    warnings.push("staff count");
  }

  // Get revenue this month
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const { data: revenueData, error: revenueError } = await supabase
    .from("invoices")
    .select("amount")
    .eq("tenant_id", ctx.tenantId)
    .eq("status", "paid")
    .gte("created_at", monthStart.toISOString());

  if (revenueError) {
    warnings.push("revenue");
  }

  const revenueThisMonth = ((revenueData ?? []) as RevenueRow[]).reduce(
    (sum, row) => sum + (row.amount ?? 0),
    0,
  );

  return {
    patientCount: patientCount ?? 0,
    appointmentsTodayCount: appointmentsCount ?? 0,
    staffCount: staffCount ?? 0,
    revenueThisMonth: revenueThisMonth > 0 ? revenueThisMonth : null,
    warning: warnings.length > 0 ? "Some statistics could not be loaded." : null,
  };
}
