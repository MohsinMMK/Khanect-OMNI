import { createClient } from '@/lib/supabase/client'
import type { ActiveTenant, Profile, Tenant, TenantContextRecord } from '@/features/auth/types/auth'

interface UserWithTenantRow {
  id: string
  tenant_id: string | null
  first_name: string | null
  last_name: string | null
  role_override: string | null
  role: { name: string } | null
  tenant: Tenant | null
}

export async function fetchActiveTenants(): Promise<ActiveTenant[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('tenants')
    .select('id, name, slug')
    .eq('is_active', true)
    .order('name')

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
    throw new Error(userError.message)
  }

  if (!user) {
    return null
  }

  const { data, error } = await supabase
    .from('users')
    .select(
      `
      id,
      tenant_id,
      first_name,
      last_name,
      role_override,
      role:roles(name),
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

  const roleName = data.role_override ?? data.role?.name ?? 'staff'

  return {
    profile: {
      id: data.id,
      tenant_id: data.tenant_id ?? '',
      full_name: [data.first_name, data.last_name].filter(Boolean).join(' ') || null,
      role: roleName,
      is_super_admin: roleName === 'super_admin',
    },
    tenant: data.tenant,
  }
}
