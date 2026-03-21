/**
 * Next.js Middleware - Phase 22 Auth Integration
 * 
 * Handles authentication and authorization at the edge:
 * - Validates JWT tokens from Supabase sessions
 * - Protects routes based on authentication status
 * - Enforces role-based access control
 * - Injects auth context headers for backend API
 * - Handles token expiration gracefully
 * 
 * Integration with Phase 11 Backend:
 * - Passes tenant ID via X-Tenant-ID header
 * - Passes user ID via X-User-ID header
 * - Passes correlation ID via X-Correlation-ID header
 * - Handles X-Token-Expired header from backend
 * 
 * @module middleware
 */

import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ============================================================================
// Configuration
// ============================================================================

/**
 * Routes that don't require authentication
 */
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/auth/callback',
  '/auth/confirm',
  '/about',
  '/contact',
  '/pricing',
  '/features',
  '/health',
  '/api/webhook',
  '/api/health',
];

/**
 * Static asset paths that bypass middleware
 */
const STATIC_PATHS = [
  '/_next',
  '/favicon',
  '/images',
  '/fonts',
  '/assets',
];

/**
 * File extensions that bypass middleware
 */
const STATIC_EXTENSIONS = [
  '.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp',
  '.ico', '.css', '.js', '.json', '.woff', '.woff2',
  '.ttf', '.eot', '.otf',
];

/**
 * Role-protected routes configuration
 * Maps route prefixes to allowed roles
 */
const ROLE_PROTECTED_ROUTES: Record<string, string[]> = {
  '/dashboard': ['admin', 'provider', 'staff'],
  '/admin': ['admin'],
  '/provider': ['provider', 'admin'],
  '/fulfillment': ['staff', 'admin', 'provider'],
  '/facilities': ['staff', 'admin'],
  '/analytics': ['admin', 'provider'],
  '/billing': ['admin', 'staff'],
  '/settings': ['admin', 'provider', 'staff'],
  '/platform': ['super_admin'],
};

/**
 * API routes that require authentication
 */
const PROTECTED_API_ROUTES = [
  '/api/trpc',
  '/api/protected',
];

// ============================================================================
// JWT Utilities
// ============================================================================

/**
 * Parse JWT payload without verification (middleware context)
 * WARNING: This does not verify the token. Verification happens at backend.
 */
function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const base64Payload = token.split('.')[1];
    if (!base64Payload) return null;
    
    // Add padding if needed
    const padding = 4 - (base64Payload.length % 4);
    const paddedPayload = padding !== 4 
      ? base64Payload + '='.repeat(padding) 
      : base64Payload;
    
    const payload = Buffer.from(paddedPayload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf-8');
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

/**
 * Extract user role from token.
 * Super admins get role 'super_admin' if app_metadata.is_super_admin is true,
 * regardless of the role field — so /platform access works correctly.
 */
function getRoleFromToken(token: string): string | null {
  const payload = parseJwtPayload(token);
  if (!payload) return null;

  const appMetadata = payload.app_metadata as Record<string, unknown> | undefined;
  if (appMetadata?.is_super_admin === true) return 'super_admin';
  return (appMetadata?.role as string) || (payload.role as string) || null;
}

/**
 * Extract tenant ID from token
 */
function getTenantIdFromToken(token: string): string | null {
  const payload = parseJwtPayload(token);
  if (!payload) return null;
  
  const appMetadata = payload.app_metadata as Record<string, string> | undefined;
  return appMetadata?.tenant_id || (payload.tenant_id as string) || null;
}

/**
 * Extract user ID from token
 */
function getUserIdFromToken(token: string): string | null {
  const payload = parseJwtPayload(token);
  return payload?.sub as string | null;
}

/**
 * Extract email from token
 */
function getEmailFromToken(token: string): string | null {
  const payload = parseJwtPayload(token);
  return payload?.email as string | null;
}

/**
 * Check if token is expired based on exp claim
 */
function isTokenExpired(token: string): boolean {
  const payload = parseJwtPayload(token);
  if (!payload?.exp) return true;
  
  const expMs = (payload.exp as number) * 1000;
  // Add 5 second buffer for clock skew
  return Date.now() >= (expMs - 5000);
}

// ============================================================================
// Route Helpers
// ============================================================================

/**
 * Check if path is a public route
 */
function isPublicRoute(pathname: string): boolean {
  // Check exact matches
  if (PUBLIC_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`))) {
    return true;
  }
  
  // Check static paths
  if (STATIC_PATHS.some(path => pathname.startsWith(path))) {
    return true;
  }
  
  // Check file extensions
  if (STATIC_EXTENSIONS.some(ext => pathname.toLowerCase().endsWith(ext))) {
    return true;
  }
  
  return false;
}

/**
 * Check if path is an API route
 */
function isApiRoute(pathname: string): boolean {
  return pathname.startsWith('/api/');
}

/**
 * Check if API route requires authentication
 */
function isProtectedApiRoute(pathname: string): boolean {
  return PROTECTED_API_ROUTES.some(route => pathname.startsWith(route));
}

/**
 * Get required roles for a route
 */
function getRequiredRoles(pathname: string): string[] | null {
  for (const [prefix, roles] of Object.entries(ROLE_PROTECTED_ROUTES)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return roles;
    }
  }
  return null;
}

// ============================================================================
// Response Helpers
// ============================================================================

/**
 * Create redirect to login with return URL
 */
function redirectToLogin(request: NextRequest, pathname: string): NextResponse {
  const redirectUrl = new URL('/login', request.url);
  redirectUrl.searchParams.set('redirect', pathname);
  return NextResponse.redirect(redirectUrl);
}

/**
 * Create redirect to unauthorized page
 */
function redirectToUnauthorized(request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL('/unauthorized', request.url));
}

/**
 * Create JSON error response for API routes
 */
function createApiErrorResponse(
  status: number,
  code: string,
  message: string,
  correlationId: string
): NextResponse {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        correlation_id: correlationId,
      },
    },
    { 
      status,
      headers: {
        'Content-Type': 'application/json',
        'X-Correlation-ID': correlationId,
      },
    }
  );
}

// ============================================================================
// Main Middleware
// ============================================================================

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  
  // Generate correlation ID for request tracing
  const correlationId = request.headers.get('X-Correlation-ID') || 
    `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 11)}`;

  // Allow public routes without authentication
  if (isPublicRoute(pathname)) {
    const response = NextResponse.next();
    response.headers.set('X-Correlation-ID', correlationId);
    return response;
  }

  // Create Supabase middleware client using @supabase/ssr
  const response = NextResponse.next();
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Get session
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  // Handle session error
  if (sessionError) {
    console.error('Session error:', sessionError);
    
    // For API routes, return JSON error
    if (isApiRoute(pathname)) {
      return createApiErrorResponse(
        401,
        'SESSION_ERROR',
        'Failed to validate session',
        correlationId
      );
    }
    
    return redirectToLogin(request, pathname);
  }

  // No session - authentication required
  if (!session) {
    // For API routes
    if (isApiRoute(pathname)) {
      // Check if it's a protected API route
      if (isProtectedApiRoute(pathname)) {
        return createApiErrorResponse(
          401,
          'UNAUTHORIZED',
          'Authentication required',
          correlationId
        );
      }
      // Allow unprotected API routes
      response.headers.set('X-Correlation-ID', correlationId);
      return response;
    }
    
    // For page routes, redirect to login
    return redirectToLogin(request, pathname);
  }

  // Check token expiration
  if (isTokenExpired(session.access_token)) {
    // Try to refresh session
    try {
      const { data: { session: refreshedSession }, error: refreshError } = 
        await supabase.auth.refreshSession();
      
      if (refreshError || !refreshedSession) {
        throw refreshError || new Error('Failed to refresh session');
      }
      
      // Update session for subsequent checks
      // Note: The refreshed session will be automatically persisted by Supabase
    } catch (refreshError) {
      console.error('Token refresh failed:', refreshError);
      
      // For API routes
      if (isApiRoute(pathname)) {
        return createApiErrorResponse(
          401,
          'TOKEN_EXPIRED',
          'Session expired. Please sign in again.',
          correlationId
        );
      }
      
      return redirectToLogin(request, pathname);
    }
  }

  // Extract user info from token
  const userId = getUserIdFromToken(session.access_token);
  const tenantId = getTenantIdFromToken(session.access_token);
  const userRole = getRoleFromToken(session.access_token);
  const email = getEmailFromToken(session.access_token);

  // Check role-based access for protected routes
  const requiredRoles = getRequiredRoles(pathname);
  if (requiredRoles) {
    if (!userRole || !requiredRoles.includes(userRole)) {
      // For API routes
      if (isApiRoute(pathname)) {
        return createApiErrorResponse(
          403,
          'FORBIDDEN',
          'Insufficient permissions to access this resource',
          correlationId
        );
      }
      
      return redirectToUnauthorized(request);
    }
  }

  // Redirect super_admin from hospital dashboard to platform dashboard
  if (userRole === 'super_admin' && (pathname === '/dashboard' || pathname.startsWith('/dashboard/'))) {
    return NextResponse.redirect(new URL('/platform', request.url));
  }

  // Inject auth context headers for backend API consumption
  // These headers are used by Phase 11 backend auth middleware
  response.headers.set('X-Correlation-ID', correlationId);
  
  if (tenantId) {
    response.headers.set('X-Tenant-ID', tenantId);
  }
  
  if (userId) {
    response.headers.set('X-User-ID', userId);
  }
  
  if (userRole) {
    response.headers.set('X-User-Role', userRole);
  }

  // Set auth info cookie for client-side access (non-sensitive only)
  // This allows the client to know basic auth status without parsing JWT
  const authInfo = {
    isAuthenticated: true,
    userId: userId || '',
    tenantId: tenantId || '',
    role: userRole || '',
    email: email || '',
  };
  
  response.cookies.set('khanect_auth_info', JSON.stringify(authInfo), {
    httpOnly: false, // Allow client-side access
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });

  return response;
}

// ============================================================================
// Middleware Configuration
// ============================================================================

/**
 * Configure middleware matcher
 * 
 * Match all request paths except:
 * - _next/static (static files)
 * - _next/image (image optimization)
 * - favicon.ico (favicon)
 * - public folder assets
 */
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|json|woff|woff2|ttf|eot|otf)$).*)',
  ],
};

// ============================================================================
// Edge Runtime Exports
// ============================================================================

/**
 * Helper to check auth in edge functions
 * Can be imported and used in API routes
 */
export async function checkAuth(request: NextRequest): Promise<{
  authenticated: boolean;
  userId?: string;
  tenantId?: string;
  role?: string;
  error?: string;
}> {
  const authHeader = request.headers.get('Authorization');
  
  if (!authHeader) {
    return { authenticated: false, error: 'Missing authorization header' };
  }

  const [scheme, token] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return { authenticated: false, error: 'Invalid authorization format' };
  }

  if (isTokenExpired(token)) {
    return { authenticated: false, error: 'Token expired' };
  }

  return {
    authenticated: true,
    userId: getUserIdFromToken(token) || undefined,
    tenantId: getTenantIdFromToken(token) || undefined,
    role: getRoleFromToken(token) || undefined,
  };
}

/**
 * Get auth context from request headers
 */
export function getAuthContextFromRequest(request: NextRequest): {
  userId: string | null;
  tenantId: string | null;
  role: string | null;
  correlationId: string | null;
} {
  return {
    userId: request.headers.get('X-User-ID'),
    tenantId: request.headers.get('X-Tenant-ID'),
    role: request.headers.get('X-User-Role'),
    correlationId: request.headers.get('X-Correlation-ID'),
  };
}

// Default export
export default middleware;
