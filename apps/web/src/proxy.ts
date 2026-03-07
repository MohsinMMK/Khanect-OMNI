import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import {
  canAccessPath,
  getDefaultRouteForRole,
  normalizeRole,
} from '@/features/auth/lib/rbac'
import { env } from '@/lib/config/env'
import {
  applyRateLimitHeaders,
  checkMobileRateLimit,
  createRateLimitExceededPayload,
  resolveMobileRateLimitKey,
  type MobileRateLimitResult,
} from '@/lib/mobile/rate-limit'

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/auth',
  '/_next',
  '/favicon.ico',
  '/api/webhooks',
]

// API routes that don't require auth (or handle auth differently)
const PUBLIC_API_ROUTES = [
  '/api/auth',
  '/api/webhooks',
  '/api/health',
  '/api/ready',
  '/api/live',
]
const MOBILE_TRPC_PREFIX = '/api/trpc/mobile.'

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

function isApiRoute(pathname: string): boolean {
  return pathname.startsWith('/api/')
}

function attachMobileRateLimitHeaders(
  response: NextResponse,
  rateLimit: MobileRateLimitResult | null
) {
  if (rateLimit) {
    applyRateLimitHeaders(response.headers, rateLimit)
  }
  return response
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isMobileApiRoute = pathname.startsWith(MOBILE_TRPC_PREFIX)
  const mobileRateLimit = isMobileApiRoute
    ? await checkMobileRateLimit(resolveMobileRateLimitKey(request))
    : null

  if (mobileRateLimit && !mobileRateLimit.allowed) {
    const response = NextResponse.json(
      createRateLimitExceededPayload(mobileRateLimit.retryAfter),
      { status: 429 }
    )
    applyRateLimitHeaders(response.headers, mobileRateLimit)
    response.headers.set('Retry-After', String(mobileRateLimit.retryAfter))
    return response
  }

  if (isPublicRoute(pathname)) {
    return attachMobileRateLimitHeaders(NextResponse.next(), mobileRateLimit)
  }

  const supabaseResponse = attachMobileRateLimitHeaders(
    NextResponse.next(),
    mobileRateLimit
  )

  const supabase = createServerClient(
    env.supabaseUrl,
    env.supabaseAnonKey,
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
      if (isApiRoute(pathname)) {
        return attachMobileRateLimitHeaders(
          NextResponse.json(
            {
              error: {
                code: 'UNAUTHORIZED',
                message: 'Authentication required',
              },
            },
            { status: 401 }
          ),
          mobileRateLimit
        )
      }

      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirectTo', pathname)
      return attachMobileRateLimitHeaders(
        NextResponse.redirect(loginUrl),
        mobileRateLimit
      )
    }
    return attachMobileRateLimitHeaders(supabaseResponse, mobileRateLimit)
  }

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id, tenant_id, role_override, role_id')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    // If we can't load the profile, allow access but without role context
    // rather than blocking the user entirely
    if (requiresAuth(pathname)) {
      const fallbackResponse = NextResponse.next({ request: { headers: request.headers } })
      fallbackResponse.headers.set('x-user-id', user.id)
      fallbackResponse.headers.set('x-user-role', 'staff')
      supabaseResponse.cookies.getAll().forEach(cookie => {
        fallbackResponse.cookies.set(cookie.name, cookie.value, cookie)
      })
      return attachMobileRateLimitHeaders(fallbackResponse, mobileRateLimit)
    }
    return attachMobileRateLimitHeaders(supabaseResponse, mobileRateLimit)
  }

  // If role_override is set, use it directly. Otherwise look up from roles table.
  let roleName = profile.role_override ?? 'staff'
  if (!profile.role_override && profile.role_id) {
    const { data: roleData } = await supabase
      .from('roles')
      .select('name')
      .eq('id', profile.role_id)
      .single()
    if (roleData?.name) {
      roleName = roleData.name
    }
  }
  const isSuperAdmin = roleName === 'super_admin'

  if (!profile.tenant_id && !isSuperAdmin) {
    if (pathname !== '/settings' && !pathname.startsWith('/settings/')) {
      if (isApiRoute(pathname)) {
        return attachMobileRateLimitHeaders(
          NextResponse.json(
            {
              error: {
                code: 'TENANT_NOT_FOUND',
                message: 'No tenant assigned',
              },
            },
            { status: 403 }
          ),
          mobileRateLimit
        )
      }

      const settingsUrl = new URL('/settings', request.url)
      settingsUrl.searchParams.set('error', 'no_tenant_assigned')
      return attachMobileRateLimitHeaders(
        NextResponse.redirect(settingsUrl),
        mobileRateLimit
      )
    }
  }

  const userRole = normalizeRole(roleName)

  if (!canAccessPath(pathname, userRole, isSuperAdmin)) {
    if (isApiRoute(pathname)) {
      return attachMobileRateLimitHeaders(
        NextResponse.json(
          {
            error: {
              code: 'FORBIDDEN',
              message: 'Insufficient permissions',
            },
          },
          { status: 403 }
        ),
        mobileRateLimit
      )
    }

    const defaultRoute = getDefaultRouteForRole(userRole, isSuperAdmin)
    const redirectUrl = new URL(defaultRoute, request.url)
    return attachMobileRateLimitHeaders(
      NextResponse.redirect(redirectUrl),
      mobileRateLimit
    )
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
  responseWithContext.headers.set('x-user-role', roleName)
  if (isSuperAdmin) {
    responseWithContext.headers.set('x-super-admin', 'true')
  }

  supabaseResponse.cookies.getAll().forEach(cookie => {
    responseWithContext.cookies.set(cookie.name, cookie.value, cookie)
  })

  return attachMobileRateLimitHeaders(responseWithContext, mobileRateLimit)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)',
  ],
}
