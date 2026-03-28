import { defineEventHandler } from 'h3'

/**
 * Runtime Configuration Endpoint
 * 
 * Serves public configuration to the browser at request time.
 * This ensures env vars are truly runtime-injected, not build-time bundled.
 * 
 * SECURITY: Only expose PUBLIC/SANITIZED config here.
 * Never expose secrets, API keys, or sensitive data.
 */

interface RuntimeConfig {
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

// Define which env vars are public (safe for browser)
const PUBLIC_ENV_VARS = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'API_URL',
  'SITE_URL',
  'LIVEKIT_URL',
  'NODE_ENV',
] as const

export default defineEventHandler((event): RuntimeConfig => {
  // Set cache headers - config may change per deployment
  event.node.res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate')
  event.node.res.setHeader('Pragma', 'no-cache')

  // Detect environment
  const nodeEnv = process.env.NODE_ENV || 'development'
  const environment: RuntimeConfig['environment'] = 
    nodeEnv === 'production' 
      ? (process.env.SITE_URL?.includes('staging') ? 'staging' : 'production')
      : 'development'

  const config: RuntimeConfig = {
    supabase: {
      url: process.env.SUPABASE_URL || '',
      anonKey: process.env.SUPABASE_ANON_KEY || '',
    },
    api: {
      url: process.env.API_URL || null,
    },
    site: {
      url: process.env.SITE_URL || null,
    },
    livekit: {
      url: process.env.LIVEKIT_URL || null,
    },
    environment,
  }

  return config
})
