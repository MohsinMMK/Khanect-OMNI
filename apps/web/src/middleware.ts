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
  // Exact match for root public routes
  if (PUBLIC_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`))) {
    return true
  }

  // API routes check
  if (PUBLIC_API_ROUTES.some(route => pathname.startsWith(route))) {
    return true
  }

  // Static files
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

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public routes without authentication
  if (isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // Create Supabase client with cookie handling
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

  // Get session and user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  // Handle authentication
  if (userError || !user) {
    // Redirect to login if not authenticated and route requires auth
    if (requiresAuth(pathname)) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirectTo', pathname)
      return NextResponse.redirect(loginUrl)
    }
    return supabaseResponse
  }

  // User is authenticated - fetch profile for tenant and role info
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, tenant_id, role, is_super_admin')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    // Profile not found - sign out and redirect to login
    if (requiresAuth(pathname)) {
      await supabase.auth.signOut()
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('error', 'profile_not_found')
      return NextResponse.redirect(loginUrl)
    }
    return supabaseResponse
  }

  // Check if user has a tenant assigned
  if (!profile.tenant_id && !profile.is_super_admin) {
    // No tenant assigned - redirect to settings or show error
    if (pathname !== '/settings' && !pathname.startsWith('/settings/')) {
      const settingsUrl = new URL('/settings', request.url)
      settingsUrl.searchParams.set('error', 'no_tenant_assigned')
      return NextResponse.redirect(settingsUrl)
    }
  }

  // Role-based access control
  const userRole = normalizeRole(profile.role)
  const isSuperAdmin = Boolean(profile.is_super_admin)

  // Check if user can access the requested path
  if (!canAccessPath(pathname, userRole, isSuperAdmin)) {
    // Redirect to their default route based on role
    const defaultRoute = getDefaultRouteForRole(userRole, isSuperAdmin)
    const redirectUrl = new URL(defaultRoute, request.url)
    return NextResponse.redirect(redirectUrl)
  }

  // Inject tenant context into headers for downstream use
  // This allows API routes and server components to access tenant info
  const responseWithContext = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  // Add tenant and user context headers
  if (profile.tenant_id) {
    responseWithContext.headers.set('x-tenant-id', profile.tenant_id)
  }
  responseWithContext.headers.set('x-user-id', user.id)
  responseWithContext.headers.set('x-user-role', profile.role || 'unknown')
  if (isSuperAdmin) {
    responseWithContext.headers.set('x-super-admin', 'true')
  }

  // Copy cookies from supabase response
  supabaseResponse.cookies.getAll().forEach(cookie => {
    responseWithContext.cookies.set(cookie.name, cookie.value, cookie)
  })

  return responseWithContext
}

// Configure middleware matcher
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)',
  ],
}
