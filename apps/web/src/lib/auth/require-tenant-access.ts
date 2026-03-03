import { createClient } from '@/lib/supabase/server'
import { hasAnyRole, resolveEffectiveRole } from '@/lib/auth/role-capabilities'

export interface TenantAccessContext {
  supabase: Awaited<ReturnType<typeof createClient>>
  userId: string
  tenantId: string
  role: string
  patientId: string | null
}

export interface TenantAccessError {
  status: number
  body: {
    error: {
      code: string
      message: string
    }
  }
}

interface TenantUserRow {
  tenant_id: string | null
  role: string | null
  role_override: string | null
  patient_id: string | null
}

export async function requireTenantAccess(
  allowedRoles: readonly string[]
): Promise<
  | { context: TenantAccessContext; error: null }
  | { context: null; error: TenantAccessError }
> {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return {
      context: null,
      error: {
        status: 401,
        body: { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
      },
    }
  }

  const { data: rawUserData, error: userError } = await supabase
    .from('users')
    .select('tenant_id, role, role_override, patient_id')
    .eq('id', user.id)
    .single()

  const userData = rawUserData as TenantUserRow | null

  if (userError || !userData) {
    return {
      context: null,
      error: {
        status: 404,
        body: { error: { code: 'USER_NOT_FOUND', message: 'User profile not found' } },
      },
    }
  }

  if (!userData.tenant_id) {
    return {
      context: null,
      error: {
        status: 403,
        body: { error: { code: 'TENANT_NOT_FOUND', message: 'Tenant not found' } },
      },
    }
  }

  const effectiveRole = resolveEffectiveRole({
    role: userData.role,
    role_override: userData.role_override,
  })

  if (!effectiveRole || !hasAnyRole(effectiveRole, allowedRoles)) {
    return {
      context: null,
      error: {
        status: 403,
        body: { error: { code: 'FORBIDDEN', message: 'Insufficient permissions' } },
      },
    }
  }

  return {
    context: {
      supabase,
      userId: user.id,
      tenantId: userData.tenant_id,
      role: effectiveRole,
      patientId: userData.patient_id ?? null,
    },
    error: null,
  }
}
