'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { fetchTenantContext } from '@/features/auth/services/clientTenantService'
import type { Profile, Tenant } from '@/features/auth/types/auth'

interface TenantContextValue {
  tenant: Tenant | null
  profile: Profile | null
  isLoading: boolean
  error: Error | null
  isSuperAdmin: boolean
  reload: () => Promise<void>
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

  const loadTenantData = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const data = await fetchTenantContext()
      setProfile(data?.profile ?? null)
      setTenant(data?.tenant ?? null)
    } catch (loadError) {
      setProfile(null)
      setTenant(null)
      setError(loadError instanceof Error ? loadError : new Error('Failed to load tenant'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTenantData()
  }, [loadTenantData])

  const value = useMemo<TenantContextValue>(
    () => ({
      tenant,
      profile,
      isLoading,
      error,
      isSuperAdmin: profile?.is_super_admin ?? false,
      reload: loadTenantData,
    }),
    [tenant, profile, isLoading, error, loadTenantData]
  )

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
}

export function useTenant() {
  const context = useContext(TenantContext)

  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider')
  }

  return context
}
