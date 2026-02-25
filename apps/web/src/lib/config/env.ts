const isProductionBuild = process.env.NEXT_PHASE === 'phase-production-build'
const isTestEnv = process.env.NODE_ENV === 'test'
const allowBuildTimeFallback = isProductionBuild || isTestEnv

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  (allowBuildTimeFallback ? 'http://127.0.0.1:54321' : undefined)
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  (allowBuildTimeFallback ? 'placeholder-anon-key' : undefined)

if (!supabaseUrl) {
  throw new Error('Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL')
}

if (!supabaseAnonKey) {
  throw new Error('Missing required environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY')
}

export const env = {
  supabaseUrl,
  supabaseAnonKey,
}
