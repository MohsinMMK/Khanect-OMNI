export interface Tenant {
  id: string
  name: string
  slug: string
  brand_color: string
  logo_url: string | null
  features_enabled: Record<string, boolean>
  subscription_status: string
}

export interface ActiveTenant {
  id: string
  name: string
  slug: string
}

export interface Profile {
  id: string
  tenant_id: string
  full_name: string | null
  role: string
  is_super_admin: boolean
}

export interface TenantContextRecord {
  profile: Profile
  tenant: Tenant
}

export interface SignInPayload {
  email: string
  password: string
}

export interface SignUpPayload {
  email: string
  password: string
  fullName: string
  tenantId: string
  emailRedirectTo: string
}
