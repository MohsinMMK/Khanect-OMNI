/**
 * Runtime Configuration Loader
 * 
 * Fetches configuration from server at runtime.
 * This ensures env vars are not bundled at build time.
 */

import { queryOptions } from '@tanstack/react-query'

export interface RuntimeConfig {
  supabase: {
    url: string
    anonKey: string
  }
  api: {
    url: string | null
  }
  site: {
    url: string | null
  }
  livekit: {
    url: string | null
  }
  environment: 'development' | 'staging' | 'production'
}

let cachedConfig: RuntimeConfig | null = null
let configPromise: Promise<RuntimeConfig> | null = null

/**
 * Fetch runtime config from server
 */
async function fetchRuntimeConfig(): Promise<RuntimeConfig> {
  const response = await fetch('/api/config')
  
  if (!response.ok) {
    throw new Error(`Failed to load runtime config: ${response.status}`)
  }
  
  return response.json()
}

/**
 * Get runtime configuration (cached)
 * Call this once at app startup
 */
export async function getRuntimeConfig(): Promise<RuntimeConfig> {
  // Return cached if available
  if (cachedConfig) {
    return cachedConfig
  }
  
  // Return existing promise if in-flight
  if (configPromise) {
    return configPromise
  }
  
  // Fetch and cache
  configPromise = fetchRuntimeConfig().then(config => {
    cachedConfig = config
    return config
  })
  
  return configPromise
}

/**
 * Get cached config (throws if not loaded)
 * Use after getRuntimeConfig() has been called
 */
export function getCachedConfig(): RuntimeConfig {
  if (!cachedConfig) {
    throw new Error('Runtime config not loaded. Call getRuntimeConfig() first.')
  }
  return cachedConfig
}

/**
 * React Query options for runtime config
 */
export const runtimeConfigQueryOptions = queryOptions({
  queryKey: ['runtime-config'],
  queryFn: fetchRuntimeConfig,
  staleTime: Infinity, // Config doesn't change during session
  gcTime: Infinity,
})

/**
 * Check if running in production
 */
export function isProduction(): boolean {
  return getCachedConfig().environment === 'production'
}

/**
 * Check if running in staging
 */
export function isStaging(): boolean {
  return getCachedConfig().environment === 'staging'
}

/**
 * Get Supabase configuration
 */
export function getSupabaseConfig(): { url: string; anonKey: string } {
  return getCachedConfig().supabase
}

/**
 * Get API URL
 */
export function getApiUrl(): string | null {
  return getCachedConfig().api.url
}
