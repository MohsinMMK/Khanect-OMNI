/**
 * Server-only staff data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from '../supabase/request.server'
import { splitFullName } from './schema-compat'

interface StaffRow {
  id: string
  full_name: string | null
  role: string | null
  created_at: string
}

interface UserEmailRow {
  id: string
  email: string | null
}

export interface FetchTenantStaffParams {
  tenantId: string
  limit?: number
}

export interface FetchTenantStaffResult {
  staff: Array<{
    id: string
    first_name: string
    last_name: string
    email: string
    role: string
    role_override: string | undefined
    created_at: string
  }>
  warning?: string
}

/**
 * Returns staff members list scoped to the given tenantId.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantStaff({
  tenantId,
  limit = 300,
}: FetchTenantStaffParams): Promise<FetchTenantStaffResult> {
  if (!tenantId) {
    throw new Error('tenantId is required for staff queries')
  }

  const supabase = await createRequestSupabaseServerClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at')
    .eq('tenant_id', tenantId)
    .order('full_name', { ascending: true })
    .limit(limit)

  if (error) {
    throw new Error(`Failed to fetch staff: ${error.message}`)
  }

  const rows = (data ?? []) as StaffRow[]
  const userIds = rows.map((row) => row.id)
  const emailByUserId = new Map<string, string>()

  if (userIds.length > 0) {
    const { data: userRows } = await supabase
      .from('users')
      .select('id, email')
      .in('id', userIds)

    for (const row of (userRows ?? []) as UserEmailRow[]) {
      if (row.email) {
        emailByUserId.set(row.id, row.email)
      }
    }
  }

  return {
    staff: rows.map((row) => {
      const { firstName, lastName } = splitFullName(row.full_name)
      return {
        id: row.id,
        first_name: firstName,
        last_name: lastName,
        email: emailByUserId.get(row.id) ?? `${row.id}@khanect.local`,
        role: row.role ?? '',
        role_override: undefined,
        created_at: row.created_at,
      }
    }),
  }
}

