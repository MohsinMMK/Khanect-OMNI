import { createClient } from '@/lib/supabase/client'
import type { ActiveTenant, Tenant, TenantContextRecord } from '@/features/auth/types/auth'

interface UserWithTenantRow {
  id: string
  tenant_id: string | null
  full_name: string | null
  role: string | null
  is_super_admin: boolean | null
  tenant: Tenant | null
}

function isSignedOutAuthError(error: { message?: string; status?: number } | null | undefined): boolean {
  return error?.status === 401 || error?.message === 'Unauthorized'
}

export async function fetchActiveTenants(): Promise<ActiveTenant[]> {
  const supabase = createClient()
  const { data, error } = await supabase.rpc('list_signup_tenants')

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as ActiveTenant[]
}

export async function fetchTenantContext(): Promise<TenantContextRecord | null> {
  const supabase = createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError) {
    if (isSignedOutAuthError(userError)) {
      return null
    }

    throw new Error(userError.message)
  }

  if (!user) {
    return null
  }

  const { data, error } = await supabase
    .from('profiles')
    .select(
      `
      id,
      tenant_id,
      full_name,
      role,
      is_super_admin,
      tenant:tenants(*)
    `
    )
    .eq('id', user.id)
    .single<UserWithTenantRow>()

  if (error) {
    throw new Error(error.message)
  }

  if (!data?.tenant) {
    return null
  }

  const roleName = data.role ?? 'staff'

  return {
    profile: {
      id: data.id,
      tenant_id: data.tenant_id ?? '',
      full_name: data.full_name,
      role: roleName,
      is_super_admin: data.is_super_admin === true || roleName === 'super_admin',
    },
    tenant: data.tenant,
  }
}
