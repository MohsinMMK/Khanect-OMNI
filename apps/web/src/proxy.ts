import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import {
  canAccessPath,
  getDefaultRouteForRole,
  normalizeRole,
  type AppPersona,
} from '@/features/auth/lib/rbac'

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/login',
  '/signup',
  '/auth',
  '/_next',
  '/favicon.ico',
  '/api/webhooks',
]

// API routes that don't require auth (or handle auth differently)
const PUBLIC_API_ROUTES = ['/api/auth', '/api/webhooks']

// Role-based route prefixes for access control
const ROLE_ROUTE_PREFIXES: Record<AppPersona, string[]> = {
  admin: [
    '/dashboard',
    '/analytics',
    '/billing',
    '/documents',
    '/patients',
    '/settings',
    '/statistics',
    '/schedule',
  ],
  provider: ['/provider'],
  fulfillment: ['/fulfillment', '/queue', '/inventory', '/alerts'],
  facilities: ['/facilities'],
}

// Check if a path is public
function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`))) {
    return true
  }

  if (PUBLIC_API_ROUTES.some(route => pathname.startsWith(route))) {
    return true
  }

  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/static/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/fonts/') ||
    pathname.includes('.')
  ) {
    return true
  }

  return false
}

// Check if path requires authentication
function requiresAuth(pathname: string): boolean {
  return !isPublicRoute(pathname)
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  const supabaseResponse = NextResponse.next()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            supabaseResponse.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    if (requiresAuth(pathname)) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirectTo', pathname)
      return NextResponse.redirect(loginUrl)
    }
    return supabaseResponse
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, tenant_id, role, is_super_admin')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    if (requiresAuth(pathname)) {
      await supabase.auth.signOut()
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('error', 'profile_not_found')
      return NextResponse.redirect(loginUrl)
    }
    return supabaseResponse
  }

  if (!profile.tenant_id && !profile.is_super_admin) {
    if (pathname !== '/settings' && !pathname.startsWith('/settings/')) {
      const settingsUrl = new URL('/settings', request.url)
      settingsUrl.searchParams.set('error', 'no_tenant_assigned')
      return NextResponse.redirect(settingsUrl)
    }
  }

  const userRole = normalizeRole(profile.role)
  const isSuperAdmin = Boolean(profile.is_super_admin)

  if (!canAccessPath(pathname, userRole, isSuperAdmin)) {
    const defaultRoute = getDefaultRouteForRole(userRole, isSuperAdmin)
    const redirectUrl = new URL(defaultRoute, request.url)
    return NextResponse.redirect(redirectUrl)
  }

  const responseWithContext = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  if (profile.tenant_id) {
    responseWithContext.headers.set('x-tenant-id', profile.tenant_id)
  }
  responseWithContext.headers.set('x-user-id', user.id)
  responseWithContext.headers.set('x-user-role', profile.role || 'unknown')
  if (isSuperAdmin) {
    responseWithContext.headers.set('x-super-admin', 'true')
  }

  supabaseResponse.cookies.getAll().forEach(cookie => {
    responseWithContext.cookies.set(cookie.name, cookie.value, cookie)
  })

  return responseWithContext
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)',
  ],
}
