import { createClient } from '@/lib/supabase/client'
import type { ActiveTenant, Profile, Tenant, TenantContextRecord } from '@/features/auth/types/auth'

interface ProfileWithTenantRow extends Omit<Profile, 'is_super_admin'> {
  is_super_admin: boolean | null
  tenant: Tenant | null
}

export async function fetchActiveTenants(): Promise<ActiveTenant[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('tenants')
    .select('id, name, slug')
    .eq('subscription_status', 'active')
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
    .single<ProfileWithTenantRow>()

  if (error) {
    throw new Error(error.message)
  }

  if (!data?.tenant) {
    return null
  }

  return {
    profile: {
      id: data.id,
      tenant_id: data.tenant_id,
      full_name: data.full_name,
      role: data.role,
      is_super_admin: Boolean(data.is_super_admin),
    },
    tenant: data.tenant,
  }
}
