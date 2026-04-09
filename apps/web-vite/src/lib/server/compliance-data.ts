/**
 * Server-only compliance data helpers for web-vite (TanStack Start).
 *
 * Adapted from legacy compliance data layer.
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";

// ---------------------------------------------------------------------------
// Row types (internal)
// ---------------------------------------------------------------------------

interface ComplianceRow {
  id: string;
  tenant_id: string;
  category: string | null;
  title: string | null;
  description: string | null;
  status: string | null;
  last_checked: string | null;
  due_date: string | null;
}

// ---------------------------------------------------------------------------
// Public result types
// ---------------------------------------------------------------------------

export interface ComplianceListResult {
  items: ComplianceItem[];
  warning: string | null;
}

export interface ComplianceItem {
  id: string;
  category: string;
  title: string;
  description: string | null;
  status: string;
  lastChecked: string;
  dueDate: string;
}

export interface ComplianceDataContext {
  tenantId: string;
  userId: string;
  role: string;
}

// ---------------------------------------------------------------------------
// fetchTenantCompliance
// ---------------------------------------------------------------------------

/**
 * Returns compliance items for a tenant,
 * explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty — callers must supply a resolved tenant context.
 */
export async function fetchTenantCompliance(
  ctx: ComplianceDataContext,
): Promise<ComplianceListResult> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required for compliance queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const warnings: string[] = [];

  const { data, error } = await supabase
    .from("compliance_items")
    .select("id, tenant_id, category, title, description, status, last_checked, due_date")
    .eq("tenant_id", ctx.tenantId)
    .order("due_date", { ascending: true })
    .limit(200);

  if (error) {
    warnings.push("compliance");
  }

  const rows = (data ?? []) as ComplianceRow[];

  const items: ComplianceItem[] = rows.map((row) => ({
    id: row.id,
    category: row.category ?? "General",
    title: row.title ?? "Untitled",
    description: row.description,
    status: row.status ?? "pending_review",
    lastChecked: row.last_checked ?? row.due_date ?? new Date().toISOString(),
    dueDate: row.due_date ?? new Date().toISOString().split("T")[0],
  }));

  return {
    items,
    warning: warnings.length > 0 ? "Some compliance data could not be loaded." : null,
  };
}
