'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Tenant {
  id: string
  name: string
  slug: string
  brand_color: string
  logo_url: string | null
  features_enabled: Record<string, boolean>
  subscription_status: string
}

interface Profile {
  id: string
  tenant_id: string
  full_name: string | null
  role: string
  is_super_admin: boolean
}

interface TenantContextValue {
  tenant: Tenant | null
  profile: Profile | null
  isLoading: boolean
  error: Error | null
  isSuperAdmin: boolean
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined)

interface TenantProviderProps {
  children: ReactNode
}

export function TenantProvider({ children }: TenantProviderProps) {
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    async function loadTenantData() {
      const supabase = createClient()

      try {
        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        
        if (userError) throw userError
        if (!user) {
          setIsLoading(false)
          return
        }

        // Get profile with tenant
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select(`
            *,
            tenant:tenants(*)
          `)
          .eq('id', user.id)
          .single()

        if (profileError) throw profileError

        if (profileData) {
          setProfile({
            id: profileData.id,
            tenant_id: profileData.tenant_id,
            full_name: profileData.full_name,
            role: profileData.role,
            is_super_admin: profileData.is_super_admin
          })
          setTenant(profileData.tenant as Tenant)
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load tenant'))
      } finally {
        setIsLoading(false)
      }
    }

    loadTenantData()
  }, [])

  const value: TenantContextValue = {
    tenant,
    profile,
    isLoading,
    error,
    isSuperAdmin: profile?.is_super_admin ?? false
  }

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  )
}

export function useTenant() {
  const context = useContext(TenantContext)
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider')
  }
  return context
}
