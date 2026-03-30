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

type RuntimeEnv = Record<string, string | undefined>

function readEnvValue(env: RuntimeEnv, names: readonly string[]): string | undefined {
  for (const name of names) {
    const value = env[name]
    if (value) {
      return value
    }
  }

  return undefined
}

export function getRuntimeEnvValue(
  env: RuntimeEnv,
  names: readonly string[],
): string | undefined {
  return readEnvValue(env, names)
}

export function getRuntimeEnvironment(
  env: RuntimeEnv,
): RuntimeConfig['environment'] {
  const nodeEnv = env.NODE_ENV || 'development'

  if (nodeEnv !== 'production') {
    return 'development'
  }

  const siteUrl = readEnvValue(env, ['SITE_URL', 'NEXT_PUBLIC_SITE_URL', 'VITE_SITE_URL'])
  return siteUrl?.includes('staging') ? 'staging' : 'production'
}

export function buildRuntimeConfigFromEnv(
  env: RuntimeEnv = process.env,
): RuntimeConfig {
  return {
    supabase: {
      url: readEnvValue(env, [
        'SUPABASE_URL',
        'NEXT_PUBLIC_SUPABASE_URL',
        'VITE_SUPABASE_URL',
      ]) || '',
      anonKey: readEnvValue(env, [
        'SUPABASE_ANON_KEY',
        'NEXT_PUBLIC_SUPABASE_ANON_KEY',
        'VITE_SUPABASE_ANON_KEY',
      ]) || '',
    },
    api: {
      url: readEnvValue(env, ['API_URL', 'NEXT_PUBLIC_API_URL', 'VITE_API_URL']) || null,
    },
    site: {
      url: readEnvValue(env, ['SITE_URL', 'NEXT_PUBLIC_SITE_URL', 'VITE_SITE_URL']) || null,
    },
    livekit: {
      url:
        readEnvValue(env, [
          'LIVEKIT_URL',
          'NEXT_PUBLIC_LIVEKIT_URL',
          'VITE_LIVEKIT_URL',
          'VITE_LIVEKIT_WS_URL',
        ]) || null,
    },
    environment: getRuntimeEnvironment(env),
  }
}
