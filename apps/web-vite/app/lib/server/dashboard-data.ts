import { createRequestSupabaseServerClient } from "../supabase/request.server";
import type { DashboardLayoutValue } from "@khanect/data-layer";

interface KVRow {
  key: string;
  value: unknown;
}

export async function fetchDashboardLayout({
  userId,
}: {
  userId: string;
}): Promise<DashboardLayoutValue | null> {
  if (!userId) {
    throw new Error("userId is required for dashboard layout fetch");
  }

  const supabase = await createRequestSupabaseServerClient();
  const { data, error } = await supabase
    .from("kv_store_24f09bbb")
    .select("key, value")
    .eq("key", `dashboard-layout:${userId}`)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null;
    }
    throw new Error(`Failed to fetch dashboard layout: ${error.message}`);
  }

  const row = data as KVRow;
  return row.value as DashboardLayoutValue;
}

export async function upsertDashboardLayout({
  userId,
  value,
}: {
  userId: string;
  value: DashboardLayoutValue;
}): Promise<{ success: boolean }> {
  if (!userId) {
    throw new Error("userId is required for dashboard layout update");
  }

  const supabase = await createRequestSupabaseServerClient();
  const { error } = await supabase.from("kv_store_24f09bbb").upsert({
    key: `dashboard-layout:${userId}`,
    value: value as unknown as Record<string, unknown>,
  });

  if (error) throw new Error(`Failed to update dashboard layout: ${error.message}`);
  return { success: true };
}
