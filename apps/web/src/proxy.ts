import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { canAccessPath, getDefaultRouteForRole } from '@/features/auth/lib/rbac'
import { env } from '@/lib/config/env'

interface AccessProfile {
  role: string | null
  is_super_admin: boolean | null
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        )
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl
  const publicRoutes = ['/', '/login', '/signup', '/auth/callback']
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith('/auth/'))

  let role: string | null = null
  let isSuperAdmin = false

  if (user) {
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('role, is_super_admin')
      .eq('id', user.id)
      .maybeSingle<AccessProfile>()

    if (profileError) {
      console.error('Profile lookup failed in auth proxy:', profileError.message)
    } else if (profileData) {
      role = profileData.role
      isSuperAdmin = Boolean(profileData.is_super_admin)
    }
  }

  if (!user && !isPublicRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user && (pathname === '/login' || pathname === '/signup')) {
    const url = request.nextUrl.clone()
    url.pathname = getDefaultRouteForRole(role, isSuperAdmin)
    return NextResponse.redirect(url)
  }

  if (user && !isPublicRoute && !canAccessPath(pathname, role, isSuperAdmin)) {
    const url = request.nextUrl.clone()
    url.pathname = getDefaultRouteForRole(role, isSuperAdmin)
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
