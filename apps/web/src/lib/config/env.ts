/**
 * Environment Configuration
 * 
 * Centralized access to all environment variables with validation.
 * All env vars must be prefixed with NEXT_PUBLIC_ to be accessible in browser.
 */

const isProductionBuild = process.env.NEXT_PHASE === 'phase-production-build'
const isTestEnv = process.env.NODE_ENV === 'test'
const isDev = process.env.NODE_ENV === 'development'
const allowBuildTimeFallback = isProductionBuild || isTestEnv

// Required environment variables
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  (allowBuildTimeFallback ? 'http://127.0.0.1:54321' : undefined)
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  (allowBuildTimeFallback ? 'placeholder-anon-key' : undefined)

// Validate required vars
if (!supabaseUrl && !isTestEnv) {
  throw new Error('Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL')
}

if (!supabaseAnonKey && !isTestEnv) {
  throw new Error('Missing required environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY')
}

// Feature flags (all optional with defaults)
const featureFlags = {
  analytics: process.env.NEXT_PUBLIC_FEATURE_ANALYTICS === 'true',
  notifications: process.env.NEXT_PUBLIC_FEATURE_NOTIFICATIONS === 'true',
  realTime: process.env.NEXT_PUBLIC_FEATURE_REALTIME !== 'false', // Default true
  aiAssistant: process.env.NEXT_PUBLIC_FEATURE_AI === 'true',
}

// App metadata
const appMetadata = {
  version: process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0',
  environment: process.env.NEXT_PUBLIC_APP_ENV || (isDev ? 'development' : 'production'),
  buildTime: process.env.NEXT_PUBLIC_BUILD_TIME || new Date().toISOString(),
}

// API configuration
const apiConfig = {
  url: process.env.NEXT_PUBLIC_API_URL || '',
  wsUrl: process.env.NEXT_PUBLIC_WS_URL || '',
  webhookUrl: process.env.NEXT_PUBLIC_WEBHOOK_URL || '',
}

// Third-party services
const thirdParty = {
  sentryDsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY,
}

export const env = {
  // Core
  supabaseUrl: supabaseUrl!,
  supabaseAnonKey: supabaseAnonKey!,
  
  // App
  ...appMetadata,
  
  // Features
  ...featureFlags,
  
  // API
  apiUrl: apiConfig.url,
  wsUrl: apiConfig.wsUrl,
  webhookUrl: apiConfig.webhookUrl,
  
  // Services
  ...thirdParty,
  
  // Derived
  isDev,
  isTest: isTestEnv,
  isProduction: process.env.NODE_ENV === 'production',
} as const

export type Env = typeof env
