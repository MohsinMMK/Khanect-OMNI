import type { RuntimeConfig } from './runtime-shared'

const AUTH_ROUTE_PREFIXES = ['/login', '/signup', '/unauthorized', '/consent/']

export function canRenderWithoutRuntimeConfig(pathname: string): boolean {
  return AUTH_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

export function hasRequiredRuntimeConfig(
  runtimeConfig?: RuntimeConfig,
): boolean {
  return Boolean(
    runtimeConfig?.supabase.url && runtimeConfig?.supabase.anonKey,
  )
}
