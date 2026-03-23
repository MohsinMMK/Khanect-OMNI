import type { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch'
import { createClient } from '@/lib/supabase/server'
import { resolveEffectiveRole } from '@/lib/auth/role-capabilities'
import {
  setTenantContext,
  clearTenantContext,
  withTenantContext,
} from '@/lib/supabase/tenant-context'
import type { SupabaseClient } from '@supabase/supabase-js'

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>
type AuthSource = 'bearer' | 'cookie' | 'none'

interface UserTenantRow {
  tenant_id: string | null
  role: string | null
  is_super_admin: boolean | null
}

/**
 * Wrapper around Supabase client that automatically sets tenant context.
 * This ensures RLS policies are properly enforced.
 */
export interface TenantAwareSupabase {
  /** The underlying Supabase client */
  client: SupabaseServerClient
  /** Current tenant ID (null for super admins without tenant) */
  tenantId: string | null
  /**
   * Sets the tenant context for RLS policies.
   * Call this before making tenant-scoped queries.
   */
  setTenant(): Promise<void>
  /**
   * Clears the tenant context.
   * Call this after completing tenant-scoped operations.
   */
  clearTenant(): Promise<void>
  /**
   * Executes a callback with tenant context set.
   * Automatically clears context after execution.
   */
  withTenant<T>(callback: (client: SupabaseClient) => Promise<T>): Promise<T>
}

function createTenantAwareSupabase(
  client: SupabaseServerClient,
  tenantId: string | null
): TenantAwareSupabase {
  return {
    client,
    tenantId,
    setTenant: () => setTenantContext(client, tenantId),
    clearTenant: () => clearTenantContext(client),
    withTenant: (callback) => withTenantContext(client, tenantId, callback),
  }
}

export interface TrpcContext {
  req: Request
  headers: Headers
  origin: string
  supabase: SupabaseServerClient
  /** Tenant-aware Supabase wrapper for RLS enforcement */
  db: TenantAwareSupabase
  authSource: AuthSource
  userId: string | null
  tenantId: string | null
  role: string | null
  patientId: string | null
  isSuperAdmin: boolean
}

function detectAuthSource(headers: Headers): AuthSource {
  const authorization = headers.get('authorization')
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    return 'bearer'
  }

  if (headers.get('cookie')) {
    return 'cookie'
  }

  return 'none'
}

export async function createTrpcContext({
  req,
}: FetchCreateContextFnOptions): Promise<TrpcContext> {
  const supabase = await createClient()
  const headers = new Headers(req.headers)
  const origin = new URL(req.url).origin
  const authSource = detectAuthSource(headers)

  // Create tenant-aware Supabase wrapper with no tenant for base context
  const baseDb = createTenantAwareSupabase(supabase, null)

  const baseContext: TrpcContext = {
    req,
    headers,
    origin,
    supabase,
    db: baseDb,
    authSource,
    userId: null,
    tenantId: null,
    role: null,
    patientId: null,
    isSuperAdmin: false,
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return baseContext
  }

  const { data: rawUserRow } = await supabase
    .from('profiles')
    .select('tenant_id, role, is_super_admin')
    .eq('id', user.id)
    .single()

  const userRow = (rawUserRow as UserTenantRow | null) ?? null
  const effectiveRole = resolveEffectiveRole({
    role: userRow?.role ?? null,
  })

  const resolvedTenantId = userRow?.tenant_id ?? null

  if (resolvedTenantId) {
    headers.set('x-tenant-id', resolvedTenantId)
  }

  if (effectiveRole) {
    headers.set('x-user-role', effectiveRole)
  }

  // Create tenant-aware Supabase wrapper
  const db = createTenantAwareSupabase(supabase, resolvedTenantId)

  // Set tenant context for RLS policies
  await db.setTenant()

  return {
    ...baseContext,
    userId: user.id,
    tenantId: resolvedTenantId,
    role: effectiveRole,
    patientId: null,
    isSuperAdmin: userRow?.is_super_admin ?? false,
    db,
  }
}
