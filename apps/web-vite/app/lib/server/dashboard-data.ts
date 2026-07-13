/**
 * Server-only dashboard layout persistence (kv_store_24f09bbb).
 *
 * Uses the service-role client only after JWT + tenant + dashboard
 * authorization middleware has already succeeded. Every query enforces
 * explicit tenant isolation; never relies on app.current_tenant GUC.
 *
 * Writes are race-safe conditional UPDATE/INSERT only — never an
 * unscoped precheck followed by unconditional upsert.
 *
 * This file is server-only. Do not import it in client components.
 */

import * as v from "valibot";
import {
  DashboardLayoutValueSchema,
  type DashboardLayoutValue,
} from "@khanect/data-layer";
import { createSupabaseServiceClient } from "../supabase/server";

const KV_TABLE = "kv_store_24f09bbb";

/** Safe client-facing messages — never leak Supabase/PostgreSQL details. */
export const DASHBOARD_LAYOUT_FETCH_ERROR =
  "Failed to load dashboard layout. Please try again.";
export const DASHBOARD_LAYOUT_SAVE_ERROR =
  "Failed to save dashboard layout. Please try again.";
export const DASHBOARD_LAYOUT_AUTH_ERROR =
  "You are not authorized to access this dashboard layout.";

interface KVRow {
  key: string;
  value: unknown;
  tenant_id: string | null;
}

export function dashboardLayoutKey(userId: string): string {
  return `dashboard-layout:${userId}`;
}

/**
 * Runtime-validate persisted JSON before it reaches RGL / clients.
 * Malformed service-role data → safe load failure.
 */
export function parsePersistedLayoutValue(raw: unknown): DashboardLayoutValue {
  try {
    return v.parse(DashboardLayoutValueSchema, raw);
  } catch (err) {
    console.error(
      "[dashboard-layout] invalid stored value:",
      err instanceof Error ? err.message : "parse failed",
    );
    throw new Error(DASHBOARD_LAYOUT_FETCH_ERROR);
  }
}

function isUniqueViolation(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  if (error.code === "23505") return true;
  return /duplicate key|unique constraint|already exists/i.test(error.message ?? "");
}

/**
 * Fetch the authenticated user's dashboard layout for the authorized tenant.
 *
 * Normal path: exact key + tenant_id.
 * Legacy path: exact authenticated-user key with NULL tenant_id is adopted
 * into the current tenant (tenant_id only; value preserved). Conditional
 * update must return the adopted row — zero rows re-reads owned key, never
 * returns a pre-adoption snapshot after a lost race.
 * A row with a different non-null tenant_id is never returned or overwritten.
 */
export async function fetchDashboardLayout({
  userId,
  tenantId,
}: {
  userId: string;
  tenantId: string;
}): Promise<DashboardLayoutValue | null> {
  if (!userId) {
    throw new Error("userId is required for dashboard layout fetch");
  }
  if (!tenantId) {
    throw new Error("tenantId is required for dashboard layout fetch");
  }

  // kv_store is not in generated Database types; service client is post-auth only.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = createSupabaseServiceClient() as any;
  const key = dashboardLayoutKey(userId);

  // 1. Normal tenant-scoped read
  const { data: owned, error: ownedError } = await supabase
    .from(KV_TABLE)
    .select("key, value, tenant_id")
    .eq("key", key)
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (ownedError) {
    console.error("[dashboard-layout] fetch failed:", (ownedError as { message: string }).message);
    throw new Error(DASHBOARD_LAYOUT_FETCH_ERROR);
  }

  if (owned) {
    return parsePersistedLayoutValue((owned as KVRow).value);
  }

  // 2. Narrow legacy-adoption check: exact user key only
  const { data: byKey, error: byKeyError } = await supabase
    .from(KV_TABLE)
    .select("key, value, tenant_id")
    .eq("key", key)
    .maybeSingle();

  if (byKeyError) {
    console.error(
      "[dashboard-layout] legacy lookup failed:",
      (byKeyError as { message: string }).message,
    );
    throw new Error(DASHBOARD_LAYOUT_FETCH_ERROR);
  }

  if (!byKey) {
    return null;
  }

  const row = byKey as KVRow;

  if (row.tenant_id === tenantId) {
    return parsePersistedLayoutValue(row.value);
  }

  if (row.tenant_id === null) {
    // Conditional adopt: only if still NULL. Return only the post-update row.
    const { data: adopted, error: adoptError } = await supabase
      .from(KV_TABLE)
      .update({ tenant_id: tenantId })
      .eq("key", key)
      .is("tenant_id", null)
      .select("key, value, tenant_id")
      .maybeSingle();

    if (adoptError) {
      console.error(
        "[dashboard-layout] legacy adopt failed:",
        (adoptError as { message: string }).message,
      );
      throw new Error(DASHBOARD_LAYOUT_FETCH_ERROR);
    }

    const adoptedRow = adopted as KVRow | null;
    if (adoptedRow && adoptedRow.tenant_id === tenantId) {
      // Value came from DB after successful conditional update — never pre-read snapshot alone.
      return parsePersistedLayoutValue(adoptedRow.value);
    }

    // Zero rows: another actor adopted/changed first. Re-read owned only.
    const { data: ownedAfterRace, error: retryError } = await supabase
      .from(KV_TABLE)
      .select("key, value, tenant_id")
      .eq("key", key)
      .eq("tenant_id", tenantId)
      .maybeSingle();

    if (retryError) {
      console.error(
        "[dashboard-layout] post-adopt re-read failed:",
        (retryError as { message: string }).message,
      );
      throw new Error(DASHBOARD_LAYOUT_FETCH_ERROR);
    }

    if (ownedAfterRace) {
      return parsePersistedLayoutValue((ownedAfterRace as KVRow).value);
    }

    // Row is gone or owned by another tenant — never leak pre-adoption value.
    throw new Error(DASHBOARD_LAYOUT_AUTH_ERROR);
  }

  // Different non-null tenant — never expose row contents
  throw new Error(DASHBOARD_LAYOUT_AUTH_ERROR);
}

/**
 * Race-safe write for the authenticated user within the authorized tenant.
 *
 * 1. Conditional UPDATE key + tenant_id (owned)
 * 2. Conditional UPDATE key + tenant_id IS NULL (legacy adopt + value)
 * 3. INSERT new row; unique conflict fails safely — never unconditional upsert
 */
export async function upsertDashboardLayout({
  userId,
  tenantId,
  value,
}: {
  userId: string;
  tenantId: string;
  value: DashboardLayoutValue;
}): Promise<{ success: boolean }> {
  if (!userId) {
    throw new Error("userId is required for dashboard layout update");
  }
  if (!tenantId) {
    throw new Error("tenantId is required for dashboard layout update");
  }

  // Validate outbound payload shape (defense in depth; server-fn already validates input)
  let safeValue: DashboardLayoutValue;
  try {
    safeValue = v.parse(DashboardLayoutValueSchema, value);
  } catch {
    throw new Error(DASHBOARD_LAYOUT_SAVE_ERROR);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = createSupabaseServiceClient() as any;
  const key = dashboardLayoutKey(userId);
  const payload = safeValue as unknown as Record<string, unknown>;

  // 1. Conditional update of owned row
  const { data: ownedUpdated, error: ownedUpdateError } = await supabase
    .from(KV_TABLE)
    .update({ value: payload })
    .eq("key", key)
    .eq("tenant_id", tenantId)
    .select("key")
    .maybeSingle();

  if (ownedUpdateError) {
    console.error(
      "[dashboard-layout] owned update failed:",
      (ownedUpdateError as { message: string }).message,
    );
    throw new Error(DASHBOARD_LAYOUT_SAVE_ERROR);
  }

  if (ownedUpdated) {
    return { success: true };
  }

  // 2. Conditional adopt + write for legacy NULL tenant row
  const { data: legacyUpdated, error: legacyUpdateError } = await supabase
    .from(KV_TABLE)
    .update({ tenant_id: tenantId, value: payload })
    .eq("key", key)
    .is("tenant_id", null)
    .select("key")
    .maybeSingle();

  if (legacyUpdateError) {
    console.error(
      "[dashboard-layout] legacy update failed:",
      (legacyUpdateError as { message: string }).message,
    );
    throw new Error(DASHBOARD_LAYOUT_SAVE_ERROR);
  }

  if (legacyUpdated) {
    return { success: true };
  }

  // 3. Insert new row — never fall through to unconditional upsert on conflict
  const { error: insertError } = await supabase.from(KV_TABLE).insert({
    key,
    tenant_id: tenantId,
    value: payload,
  });

  if (insertError) {
    if (isUniqueViolation(insertError as { code?: string; message?: string })) {
      // Row appeared under another tenant (or concurrent insert). Do not overwrite.
      console.error("[dashboard-layout] insert unique conflict — refusing overwrite");
      throw new Error(DASHBOARD_LAYOUT_AUTH_ERROR);
    }
    console.error(
      "[dashboard-layout] insert failed:",
      (insertError as { message: string }).message,
    );
    throw new Error(DASHBOARD_LAYOUT_SAVE_ERROR);
  }

  return { success: true };
}
