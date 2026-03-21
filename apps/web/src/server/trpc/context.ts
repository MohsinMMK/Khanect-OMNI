import type { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch'
import { createClient } from '@/lib/supabase/server'
import { resolveEffectiveRole } from '@/lib/auth/role-capabilities'

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>
type AuthSource = 'bearer' | 'cookie' | 'none'

interface UserTenantRow {
  tenant_id: string | null
  role: string | null
  is_super_admin: boolean | null
}

export interface TrpcContext {
  req: Request
  headers: Headers
  origin: string
  supabase: SupabaseServerClient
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

  const baseContext: TrpcContext = {
    req,
    headers,
    origin,
    supabase,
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

  return {
    ...baseContext,
    userId: user.id,
    tenantId: resolvedTenantId,
    role: effectiveRole,
    patientId: null,
    isSuperAdmin: userRow?.is_super_admin ?? false,
  }
}
