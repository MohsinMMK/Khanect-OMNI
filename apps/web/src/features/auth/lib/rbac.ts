export type AppPersona = 'admin' | 'provider' | 'fulfillment' | 'facilities'

interface PersonaRouteRule {
  persona: AppPersona
  prefixes: readonly string[]
  defaultPath: string
}

const SHARED_ROLES = new Set(['staff'])

const ROLE_ACCESS: Record<AppPersona, ReadonlySet<string>> = {
  admin: new Set(['admin', 'tenant_admin', 'super_admin', 'accounts', 'it', 'supervisor', 'manager', 'receptionist', 'front_desk', 'registration']),
  provider: new Set(['provider', 'doctor', 'medical', 'nursing', 'emergency', 'dietician', 'clinician']),
  fulfillment: new Set(['fulfillment', 'service', 'pharmacy', 'diagnostic', 'lab']),
  facilities: new Set(['facilities', 'housekeeping', 'maintenance', 'security', 'ambulance']),
}

const PERSONA_ROUTES: readonly PersonaRouteRule[] = [
  {
    persona: 'admin',
    prefixes: [
      '/dashboard',
      '/analytics',
      '/settings',
      '/documents',
      '/billing',
      '/patients',
      '/statistics',
      '/schedule',
    ],
    defaultPath: '/dashboard',
  },
  {
    persona: 'provider',
    prefixes: ['/provider'],
    defaultPath: '/provider',
  },
  {
    persona: 'fulfillment',
    prefixes: ['/fulfillment', '/queue', '/inventory', '/alerts'],
    defaultPath: '/fulfillment',
  },
  {
    persona: 'facilities',
    prefixes: ['/facilities'],
    defaultPath: '/facilities',
  },
]

function matchesPrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function normalizeRole(role: string | null | undefined): string | null {
  if (!role) {
    return null
  }

  return role.trim().toLowerCase().replace(/[\s-]+/g, '_')
}

export function getPersonaForPath(pathname: string): AppPersona | null {
  const route = PERSONA_ROUTES.find(({ prefixes }) => prefixes.some(prefix => matchesPrefix(pathname, prefix)))
  return route?.persona ?? null
}

export function getDefaultRouteForRole(
  role: string | null | undefined,
  isSuperAdmin: boolean
): string {
  if (isSuperAdmin) {
    return '/dashboard'
  }

  const normalizedRole = normalizeRole(role)

  if (!normalizedRole) {
    return '/dashboard'
  }

  const route = PERSONA_ROUTES.find(({ persona }) => ROLE_ACCESS[persona].has(normalizedRole))
  return route?.defaultPath ?? '/dashboard'
}

export function canAccessPath(
  pathname: string,
  role: string | null | undefined,
  isSuperAdmin: boolean
): boolean {
  if (isSuperAdmin) {
    return true
  }

  const persona = getPersonaForPath(pathname)

  if (!persona) {
    return true
  }

  const normalizedRole = normalizeRole(role)

  if (!normalizedRole) {
    return true
  }

  if (SHARED_ROLES.has(normalizedRole)) {
    return true
  }

  return ROLE_ACCESS[persona].has(normalizedRole)
}
