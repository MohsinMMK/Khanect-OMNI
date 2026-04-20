/**
 * Server-only staff data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { createSupabaseServiceClient } from "../supabase/server";
import { splitFullName } from "./schema-compat";
import type {
  StaffListInput,
  TablePageInfo,
  CreateStaffInput,
  UpdateStaffInput,
} from "@khanect/data-layer";

interface StaffRow {
  id: string;
  full_name: string | null;
  role: string | null;
  created_at: string;
}

interface UserEmailRow {
  id: string;
  email: string | null;
}

export interface FetchTenantStaffParams {
  tenantId: string;
  input?: StaffListInput;
}

export interface FetchTenantStaffResult {
  staff: Array<{
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    role: string;
    role_override: string | undefined;
    created_at: string;
  }>;
  pageInfo: TablePageInfo;
  warning?: string;
}

/**
 * Returns staff members list scoped to the given tenantId.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantStaff({
  tenantId,
  input = {},
}: FetchTenantStaffParams): Promise<FetchTenantStaffResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for staff queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const limit = input.limit ?? 300;
  const offset = input.offset ?? 0;
  const search = input.search?.trim().toLowerCase() ?? "";
  const sortBy = input.sortBy ?? "name";
  const sortDirection = input.sortDirection ?? "asc";

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role, created_at")
    .eq("tenant_id", tenantId)
    .not("role", "eq", "patient")
    .order("full_name", { ascending: true })
    .limit(300);

  if (error) {
    throw new Error(`Failed to fetch staff: ${error.message}`);
  }

  const rows = (data ?? []) as StaffRow[];
  const userIds = rows.map((row) => row.id);
  const emailByUserId = new Map<string, string>();

  if (userIds.length > 0) {
    const { data: userRows } = await supabase.from("users").select("id, email").in("id", userIds);

    for (const row of (userRows ?? []) as UserEmailRow[]) {
      if (row.email) {
        emailByUserId.set(row.id, row.email);
      }
    }
  }

  const staff = rows.map((row) => {
    const { firstName, lastName } = splitFullName(row.full_name);
    return {
      id: row.id,
      first_name: firstName,
      last_name: lastName,
      email: emailByUserId.get(row.id) ?? `${row.id}@khanect.local`,
      role: row.role ?? "",
      role_override: undefined,
      created_at: row.created_at,
    };
  });

  const filteredStaff = search
    ? staff.filter((member) => {
        const haystack = [member.first_name, member.last_name, member.email, member.role].map(
          (value) => value.toLowerCase(),
        );
        return haystack.some((value) => value.includes(search));
      })
    : staff;

  const sortedStaff = [...filteredStaff].sort((a, b) => {
    const direction = sortDirection === "desc" ? -1 : 1;
    const left =
      sortBy === "email"
        ? a.email
        : sortBy === "role"
          ? a.role
          : sortBy === "createdAt"
            ? a.created_at
            : `${a.first_name} ${a.last_name}`.trim();
    const right =
      sortBy === "email"
        ? b.email
        : sortBy === "role"
          ? b.role
          : sortBy === "createdAt"
            ? b.created_at
            : `${b.first_name} ${b.last_name}`.trim();
    return left.localeCompare(right) * direction;
  });

  const pagedStaff = sortedStaff.slice(offset, offset + limit);

  return {
    staff: pagedStaff,
    pageInfo: {
      limit,
      offset,
      total: sortedStaff.length,
      hasMore: offset + pagedStaff.length < sortedStaff.length,
    },
  };
}

export async function insertTenantStaff({
  tenantId,
  data,
}: {
  tenantId: string;
  data: CreateStaffInput;
}) {
  if (!tenantId) {
    throw new Error("tenantId is required for staff insert");
  }

  const supabase = createSupabaseServiceClient();
  const fullName = `${data.first_name} ${data.last_name}`.trim();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: profile, error } = await (supabase as any)
    .from("profiles")
    .insert({
      full_name: fullName,
      role: data.role,
      tenant_id: tenantId,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create staff: ${(error as { message: string }).message}`);

  return {
    id: (profile as { id: string }).id,
    first_name: data.first_name,
    last_name: data.last_name,
    email: data.email,
    role: data.role,
    role_override: undefined,
    created_at: new Date().toISOString(),
  };
}

export async function updateTenantStaff({
  tenantId,
  staffId,
  data,
}: {
  tenantId: string;
  staffId: string;
  data: Omit<UpdateStaffInput, "id">;
}) {
  if (!tenantId) {
    throw new Error("tenantId is required for staff update");
  }

  const supabase = createSupabaseServiceClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updatePayload: Record<string, any> = {};
  if (data.first_name !== undefined || data.last_name !== undefined) {
    const firstName = data.first_name ?? "";
    const lastName = data.last_name ?? "";
    updatePayload.full_name = `${firstName} ${lastName}`.trim();
  }
  if (data.role !== undefined) updatePayload.role = data.role;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("profiles")
    .update(updatePayload)
    .eq("id", staffId)
    .eq("tenant_id", tenantId);

  if (error) throw new Error(`Failed to update staff: ${(error as { message: string }).message}`);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: row, error: fetchError } = await (supabase as any)
    .from("profiles")
    .select("id, full_name, role, created_at")
    .eq("id", staffId)
    .eq("tenant_id", tenantId)
    .single();

  if (fetchError)
    throw new Error(
      `Failed to fetch updated staff: ${(fetchError as { message: string }).message}`,
    );

  const { firstName, lastName } = splitFullName((row as StaffRow).full_name);
  return {
    id: (row as StaffRow).id,
    first_name: firstName,
    last_name: lastName,
    email: data.email ?? "",
    role: (row as StaffRow).role ?? "",
    role_override: undefined,
    created_at: (row as StaffRow).created_at,
  };
}

export async function deleteTenantStaff({
  tenantId,
  staffId,
}: {
  tenantId: string;
  staffId: string;
}): Promise<{ success: boolean }> {
  if (!tenantId) {
    throw new Error("tenantId is required for staff delete");
  }

  const supabase = createSupabaseServiceClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("profiles")
    .delete()
    .eq("id", staffId)
    .eq("tenant_id", tenantId);

  if (error) throw new Error(`Failed to delete staff: ${(error as { message: string }).message}`);

  return { success: true };
}
