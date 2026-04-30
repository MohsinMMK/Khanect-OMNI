/**
 * Server-only alerts data helpers for web-vite (TanStack Start).
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";

export interface AlertItem {
  id: string;
  title: string;
  message: string | null;
  severity: "critical" | "warning" | "info";
  created_at: string;
  source: "system" | "fulfillment";
}

export async function fetchTenantAlerts(tenantId: string): Promise<AlertItem[]> {
  if (!tenantId) {
    throw new Error("tenantId is required");
  }

  const supabase = await createRequestSupabaseServerClient();

  const [{ data: systemAlerts }, { data: fulfillmentAlerts }] = await Promise.all([
    supabase
      .from("alerts")
      .select("id, title, message, severity, created_at")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("fulfillment_alerts")
      .select("id, title, message, severity, created_at")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const systemItems = (systemAlerts ?? []).map((a: Record<string, unknown>) => ({
    id: String(a.id),
    title: String(a.title ?? "Alert"),
    message: a.message as string | null,
    severity: normalizeSeverity(a.severity as string | null),
    created_at: String(a.created_at),
    source: "system" as const,
  }));

  const fulfillmentItems = (fulfillmentAlerts ?? []).map((a: Record<string, unknown>) => ({
    id: String(a.id),
    title: String(a.title ?? "Fulfillment Alert"),
    message: a.message as string | null,
    severity: normalizeSeverity(a.severity as string | null),
    created_at: String(a.created_at),
    source: "fulfillment" as const,
  }));

  return [...systemItems, ...fulfillmentItems]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10);
}

function normalizeSeverity(value: string | null): AlertItem["severity"] {
  const lower = value?.toLowerCase() ?? "";
  if (lower === "critical" || lower === "error" || lower === "danger") return "critical";
  if (lower === "warning" || lower === "warn") return "warning";
  return "info";
}
