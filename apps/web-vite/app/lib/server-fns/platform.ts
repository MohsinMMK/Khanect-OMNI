/**
 * Platform (super admin) server functions for web-vite (TanStack Start).
 *
 * These functions are CROSS-TENANT — they operate across all tenants/hospitals.
 * They use platformAdminMiddleware to verify isSuperAdmin instead of
 * tenantFunctionMiddleware. No tenant_id filtering is applied in queries.
 */

import { createServerFn } from '@tanstack/react-start'
import { createMiddleware } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { redirect } from '@tanstack/react-router'
import { queryOptions } from '@tanstack/react-query'
import * as v from 'valibot'
import { createSupabaseServerClient } from '../supabase/server'

// ============================================================================
// Types
// ============================================================================

export interface PlatformHospital {
  id: string
  name: string
  slug: string
  planType: string
  isActive: boolean
  isVerified: boolean
  insertedAt: string
  userCount: number
}

export interface PlatformHospitalListInput {
  search?: string
  sortBy?: 'name' | 'slug' | 'planType' | 'insertedAt' | 'userCount' | 'isActive' | 'isVerified'
  sortDirection?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export interface PlatformHospitalListResult {
  hospitals: PlatformHospital[]
  pageInfo: {
    limit: number
    offset: number
    total: number
    hasMore: boolean
  }
}

export interface PlatformHospitalDetail extends PlatformHospital {
  users: Array<{
    id: string
    fullName: string | null
    role: string | null
    isSuperAdmin: boolean
    tenantId: string | null
  }>
}

export interface PlatformUser {
  id: string
  fullName: string | null
  role: string | null
  isSuperAdmin: boolean
  tenantId: string | null
}

export interface PlatformUserListInput {
  search?: string
  sortBy?: 'fullName' | 'role' | 'tenantId' | 'isSuperAdmin'
  sortDirection?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export interface PlatformUserListResult {
  users: PlatformUser[]
  pageInfo: {
    limit: number
    offset: number
    total: number
    hasMore: boolean
  }
}

export interface PlatformOverviewStats {
  totalHospitals: number
  activeHospitals: number
  totalUsers: number
  newThisMonth: number
}

// Row type definitions for Supabase queries
interface TenantRow {
  id: string
  name: string
  slug: string
  subscription_status: string | null
  created_at: string | null
}

interface ProfileRow {
  id: string
  full_name: string | null
  role: string | null
  is_super_admin: boolean
  tenant_id: string | null
}

interface ProfileCountRow {
  tenant_id: string | null
}

export const PlatformHospitalListInputSchema = v.object({
  search: v.optional(v.pipe(v.string(), v.minLength(1))),
  sortBy: v.optional(
    v.picklist(['name', 'slug', 'planType', 'insertedAt', 'userCount', 'isActive', 'isVerified'] as const),
  ),
  sortDirection: v.optional(v.picklist(['asc', 'desc'] as const)),
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(500))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

export const PlatformUserListInputSchema = v.object({
  search: v.optional(v.pipe(v.string(), v.minLength(1))),
  sortBy: v.optional(v.picklist(['fullName', 'role', 'tenantId', 'isSuperAdmin'] as const)),
  sortDirection: v.optional(v.picklist(['asc', 'desc'] as const)),
  limit: v.optional(v.pipe(v.number(), v.minValue(1), v.maxValue(500))),
  offset: v.optional(v.pipe(v.number(), v.minValue(0))),
})

function buildPageInfo(total: number, limit: number, offset: number, returned: number) {
  return {
    limit,
    offset,
    total,
    hasMore: offset + returned < total,
  }
}

function compareStrings(left: string, right: string, direction: 'asc' | 'desc') {
  return left.localeCompare(right) * (direction === 'desc' ? -1 : 1)
}

// ============================================================================
// Middleware
// ============================================================================

/**
 * Middleware that verifies the current user is a super admin.
 * Cross-tenant — does NOT use tenantFunctionMiddleware.
 */
const platformAdminMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const cookieHeader = getRequestHeader('cookie')
    const supabase = await createSupabaseServerClient(cookieHeader ?? undefined)
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()
    if (userError || !user) throw redirect({ to: '/login' as any, search: {} as any } as any)
    
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_super_admin')
      .eq('id', user.id)
      .single()
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!(profile as any)?.is_super_admin) throw redirect({ to: '/login' as any, search: {} as any } as any)
    
    return next({ context: { userId: user.id, isSuperAdmin: true } })
  },
)

// ============================================================================
// Server Functions
// ============================================================================

/**
 * List all hospitals across all tenants (cross-tenant).
 */
export const listPlatformHospitalsServerFn = createServerFn({ method: 'GET' })
  .middleware([platformAdminMiddleware])
  .inputValidator((input: unknown) => v.parse(PlatformHospitalListInputSchema, input))
  .handler(async ({ data, ...ctx }): Promise<PlatformHospitalListResult> => {
    const request = (ctx as { request?: Request }).request
    const supabase = await createSupabaseServerClient(
      request?.headers.get('cookie') ?? undefined,
    )
    const limit = data.limit ?? 50
    const offset = data.offset ?? 0
    const search = data.search?.trim().toLowerCase() ?? ''
    const sortBy = data.sortBy ?? 'insertedAt'
    const sortDirection = data.sortDirection ?? 'desc'

    const { data: tenants, error } = await supabase
      .from('tenants')
      .select('id, name, slug, subscription_status, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to load hospitals: ${error.message}`)
    }

    if (!tenants || tenants.length === 0) {
      return { hospitals: [], pageInfo: buildPageInfo(0, limit, offset, 0) }
    }

    const tenantIds = (tenants as TenantRow[]).map((t: TenantRow) => t.id)

    const { data: profileCounts } = await supabase
      .from('profiles')
      .select('tenant_id')
      .in('tenant_id', tenantIds)
      .eq('is_super_admin', false)

    const countByTenant: Record<string, number> = {}
    for (const row of (profileCounts ?? []) as ProfileCountRow[]) {
      const tenantId = row.tenant_id
      if (tenantId) {
        countByTenant[tenantId] = (countByTenant[tenantId] ?? 0) + 1
      }
    }

    const hospitals = (tenants as TenantRow[]).map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      planType: t.subscription_status ?? 'active',
      isActive: t.subscription_status !== 'inactive',
      isVerified: true,
      insertedAt: t.created_at ?? new Date().toISOString(),
      userCount: countByTenant[t.id] ?? 0,
    }))

    const filteredHospitals = search
      ? hospitals.filter((hospital) =>
          [hospital.name, hospital.slug, hospital.planType, hospital.insertedAt, String(hospital.userCount)]
            .map((value) => value.toLowerCase())
            .some((value) => value.includes(search)),
        )
      : hospitals

    const sortedHospitals = [...filteredHospitals].sort((a, b) => {
      const left =
        sortBy === 'name'
          ? a.name
          : sortBy === 'slug'
            ? a.slug
            : sortBy === 'planType'
              ? a.planType
              : sortBy === 'userCount'
                ? String(a.userCount)
                : sortBy === 'isActive'
                  ? String(a.isActive)
                  : sortBy === 'isVerified'
                    ? String(a.isVerified)
                    : a.insertedAt
      const right =
        sortBy === 'name'
          ? b.name
          : sortBy === 'slug'
            ? b.slug
            : sortBy === 'planType'
              ? b.planType
              : sortBy === 'userCount'
                ? String(b.userCount)
                : sortBy === 'isActive'
                  ? String(b.isActive)
                  : sortBy === 'isVerified'
                    ? String(b.isVerified)
                    : b.insertedAt
      return compareStrings(left, right, sortDirection)
    })

    const pagedHospitals = sortedHospitals.slice(offset, offset + limit)

    return {
      hospitals: pagedHospitals,
      pageInfo: buildPageInfo(sortedHospitals.length, limit, offset, pagedHospitals.length),
    }
  })

/**
 * Get a single hospital by ID with its users (cross-tenant).
 */
export const getPlatformHospitalByIdServerFn = createServerFn({ method: 'GET' })
  .middleware([platformAdminMiddleware])
  .inputValidator((input: unknown) => v.parse(v.object({ id: v.string() }), input))
  .handler(async ({ data, ...ctx }): Promise<PlatformHospitalDetail> => {
    const request = (ctx as { request?: Request }).request
    const supabase = await createSupabaseServerClient(
      request?.headers.get('cookie') ?? undefined,
    )

    // Validate UUID format
    const uuidSchema = v.pipe(v.string(), v.uuid())
    const validatedId = v.parse(uuidSchema, data.id)

    const { data: tenant, error: tenantError } = await supabase
      .from('tenants')
      .select('id, name, slug, subscription_status, created_at')
      .eq('id', validatedId)
      .single()

    if (tenantError || !tenant) {
      throw new Error('Hospital not found')
    }

    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('id, full_name, role, is_super_admin, tenant_id')
      .eq('tenant_id', validatedId)

    if (usersError) {
      throw new Error(`Failed to load users: ${usersError.message}`)
    }

    const tenantRow = tenant as TenantRow
    const userRows = (users ?? []) as ProfileRow[]
    
    // Calculate user count
    const userCount = userRows.filter(u => !u.is_super_admin).length

    return {
      id: tenantRow.id,
      name: tenantRow.name,
      slug: tenantRow.slug,
      planType: tenantRow.subscription_status ?? 'active',
      isActive: tenantRow.subscription_status !== 'inactive',
      isVerified: true,
      insertedAt: tenantRow.created_at ?? new Date().toISOString(),
      userCount,
      users: userRows.map((u) => ({
        id: u.id,
        fullName: u.full_name,
        role: u.role,
        isSuperAdmin: u.is_super_admin,
        tenantId: u.tenant_id,
      })),
    }
  })

/**
 * List all users across all tenants (cross-tenant).
 */
export const listPlatformUsersServerFn = createServerFn({ method: 'GET' })
  .middleware([platformAdminMiddleware])
  .inputValidator((input: unknown) => v.parse(PlatformUserListInputSchema, input))
  .handler(async ({ data, ...ctx }): Promise<PlatformUserListResult> => {
    const request = (ctx as { request?: Request }).request
    const supabase = await createSupabaseServerClient(
      request?.headers.get('cookie') ?? undefined,
    )
    const limit = data.limit ?? 50
    const offset = data.offset ?? 0
    const search = data.search?.trim().toLowerCase() ?? ''
    const sortBy = data.sortBy ?? 'fullName'
    const sortDirection = data.sortDirection ?? 'asc'

    const { data: profileRows, error } = await supabase
      .from('profiles')
      .select('id, full_name, role, is_super_admin, tenant_id')
      .eq('is_super_admin', false)
      .order('full_name', { ascending: true })

    if (error) {
      throw new Error(`Failed to load users: ${error.message}`)
    }

    const users = (profileRows as ProfileRow[]).map((u) => ({
      id: u.id,
      fullName: u.full_name,
      role: u.role,
      isSuperAdmin: u.is_super_admin,
      tenantId: u.tenant_id,
    }))

    const filteredUsers = search
      ? users.filter((user) =>
          [user.fullName ?? '', user.role ?? '', user.tenantId ?? '', String(user.isSuperAdmin)]
            .map((value) => value.toLowerCase())
            .some((value) => value.includes(search)),
        )
      : users

    const sortedUsers = [...filteredUsers].sort((a, b) => {
      const left =
        sortBy === 'role'
          ? a.role ?? ''
          : sortBy === 'tenantId'
            ? a.tenantId ?? ''
            : sortBy === 'isSuperAdmin'
              ? String(a.isSuperAdmin)
              : a.fullName ?? ''
      const right =
        sortBy === 'role'
          ? b.role ?? ''
          : sortBy === 'tenantId'
            ? b.tenantId ?? ''
            : sortBy === 'isSuperAdmin'
              ? String(b.isSuperAdmin)
              : b.fullName ?? ''
      return compareStrings(left, right, sortDirection)
    })

    const pagedUsers = sortedUsers.slice(offset, offset + limit)

    return {
      users: pagedUsers,
      pageInfo: buildPageInfo(sortedUsers.length, limit, offset, pagedUsers.length),
    }
  })

/**
 * Get platform overview stats (cross-tenant).
 */
export const getPlatformOverviewServerFn = createServerFn({ method: 'GET' })
  .middleware([platformAdminMiddleware])
  .handler(async (ctx): Promise<PlatformOverviewStats> => {
    const request = (ctx as { request?: Request }).request
    const supabase = await createSupabaseServerClient(
      request?.headers.get('cookie') ?? undefined,
    )

    const [
      { count: totalHospitals },
      { count: activeHospitals },
      { count: totalUsers },
    ] = await Promise.all([
      supabase.from('tenants').select('*', { count: 'exact', head: true }),
      supabase
        .from('tenants')
        .select('*', { count: 'exact', head: true })
        .neq('subscription_status', 'inactive'),
      supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('is_super_admin', false),
    ])

    const now = new Date()
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

    const { count: newThisMonth } = await supabase
      .from('tenants')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', firstOfMonth)

    return {
      totalHospitals: totalHospitals ?? 0,
      activeHospitals: activeHospitals ?? 0,
      totalUsers: totalUsers ?? 0,
      newThisMonth: newThisMonth ?? 0,
    }
  })

// ============================================================================
// Query Options (colocated with server functions)
// Platform is cross-tenant — not shared via @khanect/data-layer
// ============================================================================

export const platformHospitalsQueryOptions = (input: PlatformHospitalListInput = {}) => queryOptions({
  queryKey: ['platform', 'hospitals', input],
  queryFn: () => listPlatformHospitalsServerFn({ data: input }),
  staleTime: 120_000,
})

export const platformHospitalDetailQueryOptions = (id: string) => queryOptions({
  queryKey: ['platform', 'hospitals', id],
  queryFn: () => getPlatformHospitalByIdServerFn({ data: { id } }),
  staleTime: 120_000,
})

export const platformUsersQueryOptions = (input: PlatformUserListInput = {}) => queryOptions({
  queryKey: ['platform', 'users', input],
  queryFn: () => listPlatformUsersServerFn({ data: input }),
  staleTime: 120_000,
})

export const platformOverviewQueryOptions = queryOptions({
  queryKey: ['platform', 'overview'],
  queryFn: () => getPlatformOverviewServerFn(),
  staleTime: 60_000,
})
