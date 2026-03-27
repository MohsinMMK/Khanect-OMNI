/**
 * Server-only staff data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createSupabaseServerClient } from '../supabase/server'

interface StaffRow {
  id: string
  first_name: string | null
  last_name: string | null
  email: string | null
  role: string | null
  role_override: string | null
  created_at: string
}

export interface FetchTenantStaffParams {
  tenantId: string
  limit?: number
}

/**
 * Returns staff members list scoped to the given tenantId.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantStaff({
  tenantId,
  limit = 300,
}: FetchTenantStaffParams): Promise<
  Array<{
    id: string
    first_name: string
    last_name: string
    email: string
    role: string
    role_override: string | undefined
    created_at: string
  }>
> {
  if (!tenantId) {
    throw new Error('tenantId is required for staff queries')
  }

  const supabase = createSupabaseServerClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('id, first_name, last_name, email, role, role_override, created_at')
    .eq('tenant_id', tenantId)
    .order('first_name', { ascending: true })
    .limit(limit)

  if (error) {
    throw new Error(`Failed to fetch staff: ${error.message}`)
  }

  const rows = (data ?? []) as StaffRow[]
  return rows.map((row) => ({
    id: row.id,
    first_name: row.first_name ?? '',
    last_name: row.last_name ?? '',
    email: row.email ?? '',
    role: row.role ?? '',
    role_override: row.role_override ?? undefined,
    created_at: row.created_at,
  }))
}
