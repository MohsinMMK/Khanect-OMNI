/**
 * Runtime Configuration Loader
 *
 * Fetches configuration from server at runtime.
 * This ensures env vars are not bundled at build time.
 */

import {
  buildRuntimeConfigFromEnv,
  type RuntimeConfig,
} from './runtime-shared'

export type { RuntimeConfig } from './runtime-shared'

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

  // SSR has direct access to runtime env, so avoid a relative fetch that will
  // fail without a browser base URL.
  if (typeof window === 'undefined') {
    cachedConfig = buildRuntimeConfigFromEnv()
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
