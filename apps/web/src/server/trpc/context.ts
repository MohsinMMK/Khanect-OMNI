import type { UserRole } from '@khanect/shared'
import type { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch'
import { createClient } from '@/lib/supabase/server'

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>
type AuthSource = 'bearer' | 'cookie' | 'none'

interface UserTenantRow {
  tenant_id: string | null
  role: UserRole | null
  patient_id: string | null
}

export interface TrpcContext {
  req: Request
  headers: Headers
  origin: string
  supabase: SupabaseServerClient
  authSource: AuthSource
  userId: string | null
  tenantId: string | null
  role: UserRole | null
  patientId: string | null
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
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return baseContext
  }

  const { data: rawUserRow } = await supabase
    .from('users')
    .select('tenant_id, role, patient_id')
    .eq('id', user.id)
    .single()

  const userRow = (rawUserRow as UserTenantRow | null) ?? null

  return {
    ...baseContext,
    userId: user.id,
    tenantId: userRow?.tenant_id ?? null,
    role: userRow?.role ?? null,
    patientId: userRow?.patient_id ?? null,
  }
}
