/**
 * OpenFGA client singleton for web-vite.
 *
 * Follows TanStack Start server-only pattern:
 * - Client initialized once and reused
 * - Environment-based configuration
 * - Graceful degradation when not configured
 */

import { OpenFgaClient, CredentialsMethod } from '@openfga/sdk'

export type EnforcementMode = 'disabled' | 'shadow' | 'enforce'

interface OpenFgaConfig {
  apiUrl: string | null
  storeId: string | null
  authorizationModelId: string | null
  apiToken: string | null
  requestTimeoutMs: number
  mode: EnforcementMode
}

const DEFAULT_TIMEOUT_MS = 2500

function trimToUndefined(value: string | null | undefined): string | undefined {
  const normalized = value?.trim()
  return normalized ? normalized : undefined
}

function getConfig(): OpenFgaConfig {
  const mode = (process.env.OPENFGA_ENFORCEMENT_MODE ?? 'shadow').toLowerCase()
  const normalizedMode: EnforcementMode =
    mode === 'disabled' || mode === 'enforce' || mode === 'shadow' ? mode : 'shadow'

  return {
    apiUrl: trimToUndefined(process.env.OPENFGA_API_URL) ?? null,
    storeId: trimToUndefined(process.env.OPENFGA_STORE_ID) ?? null,
    authorizationModelId: trimToUndefined(process.env.OPENFGA_AUTHORIZATION_MODEL_ID) ?? null,
    apiToken: trimToUndefined(process.env.OPENFGA_API_TOKEN) ?? null,
    requestTimeoutMs: parseInt(
      process.env.OPENFGA_REQUEST_TIMEOUT_MS ?? String(DEFAULT_TIMEOUT_MS),
      10
    ) || DEFAULT_TIMEOUT_MS,
    mode: normalizedMode,
  }
}

export const openFgaConfig = getConfig()

export function isOpenFgaConfigured(): boolean {
  return Boolean(
    openFgaConfig.apiUrl &&
    openFgaConfig.storeId &&
    openFgaConfig.authorizationModelId
  )
}

/**
 * Singleton OpenFGA client instance.
 *
 * Note: This client is only used when:
 * 1. OPENFGA_ENFORCEMENT_MODE !== 'disabled'
 * 2. All required config (apiUrl, storeId, authorizationModelId) is present
 */
export const fgaClient = new OpenFgaClient({
  apiUrl: openFgaConfig.apiUrl ?? 'http://localhost:8080',
  storeId: openFgaConfig.storeId ?? '',
  authorizationModelId: openFgaConfig.authorizationModelId ?? undefined,
  credentials: openFgaConfig.apiToken
    ? {
        method: CredentialsMethod.ApiToken,
        config: { token: openFgaConfig.apiToken },
      }
    : undefined,
  retryParams: {
    maxRetry: 3,
    minWaitInMs: 250,
  },
})

/**
 * Get effective enforcement mode considering configuration state.
 */
export function getEffectiveMode(): EnforcementMode {
  if (openFgaConfig.mode === 'disabled') return 'disabled'
  if (!isOpenFgaConfigured()) return 'disabled'
  return openFgaConfig.mode
}
