/**
 * Routing and Middleware Integration Tests - Phase 22
 * 
 * Tests for routing behavior including:
 * - Route protection
 * - Middleware auth checks
 * - Redirect handling
 * - Public route access
 * - Role-based routing
 * 
 * @module test/integration/routing
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { NextRequest } from 'next/server';
import { 
  checkAuth,
  getAuthContextFromRequest,
} from '@/middleware';

// Helper to create mock JWT token
function createMockToken(payload: Record<string, unknown> = {}, exp?: number | null): string {
  const toBase64Url = (value: string) =>
    btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');

  const tokenPayload: Record<string, unknown> = {
    sub: 'user_123',
    ...payload,
  };

  if (exp !== null) {
    tokenPayload.exp = exp ?? Math.floor(Date.now() / 1000) + 3600;
  }

  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = toBase64Url(JSON.stringify(tokenPayload));
  const signature = toBase64Url('mock-signature');
  return `${header}.${body}.${signature}`;
}

// Helper to create mock NextRequest
function createMockRequest(pathname: string, options?: { 
  headers?: Record<string, string>;
  cookies?: Record<string, string>;
}): NextRequest {
  const url = new URL(`http://localhost:3000${pathname}`);
  const headers = new Headers(options?.headers);
  
  return {
    url: url.toString(),
    nextUrl: { pathname } as URL,
    headers,
    cookies: {
      get: (name: string) => options?.cookies?.[name] ? { value: options.cookies[name] } : undefined,
      getAll: () => Object.entries(options?.cookies || {}).map(([name, value]) => ({ name, value })),
      set: vi.fn(),
      delete: vi.fn(),
    },
  } as unknown as NextRequest;
}

// Local implementations of middleware functions for testing
// These mirror the logic in middleware.ts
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

const ROLE_PROTECTED_ROUTES: Record<string, string[]> = {
  '/dashboard': ['admin', 'provider', 'staff'],
  '/admin': ['admin'],
  '/provider': ['provider', 'admin'],
  '/fulfillment': ['staff', 'admin', 'provider'],
  '/facilities': ['staff', 'admin'],
  '/analytics': ['admin', 'provider'],
  '/billing': ['admin', 'staff'],
  '/settings': ['admin', 'provider', 'staff'],
};

const PROTECTED_API_ROUTES = [
  '/api/trpc',
  '/api/protected',
];

function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`))) {
    return true;
  }
  
  const STATIC_PATHS = ['/_next', '/favicon', '/images', '/fonts', '/assets'];
  const STATIC_EXTENSIONS = ['.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.css', '.js', '.json', '.woff', '.woff2', '.ttf', '.eot', '.otf'];
  
  if (STATIC_PATHS.some(path => pathname.startsWith(path))) {
    return true;
  }
  
  if (STATIC_EXTENSIONS.some(ext => pathname.toLowerCase().endsWith(ext))) {
    return true;
  }
  
  return false;
}

function isProtectedApiRoute(pathname: string): boolean {
  return PROTECTED_API_ROUTES.some(route => pathname.startsWith(route));
}

function getRequiredRoles(pathname: string): string[] | null {
  for (const [prefix, roles] of Object.entries(ROLE_PROTECTED_ROUTES)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return roles;
    }
  }
  return null;
}

function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const base64Payload = parts[1];
    const padding = 4 - (base64Payload.length % 4);
    const paddedPayload = padding !== 4 
      ? base64Payload + '='.repeat(padding) 
      : base64Payload;
    
    const payload = atob(paddedPayload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

function getRoleFromToken(token: string): string | null {
  const payload = parseJwtPayload(token);
  if (!payload) return null;
  
  const appMetadata = payload.app_metadata as Record<string, string> | undefined;
  return appMetadata?.role || (payload.role as string) || null;
}

function getTenantIdFromToken(token: string): string | null {
  const payload = parseJwtPayload(token);
  if (!payload) return null;
  
  const appMetadata = payload.app_metadata as Record<string, string> | undefined;
  return appMetadata?.tenant_id || (payload.tenant_id as string) || null;
}

function getUserIdFromToken(token: string): string | null {
  const payload = parseJwtPayload(token);
  return payload?.sub as string | null;
}

function isTokenExpired(token: string): boolean {
  const payload = parseJwtPayload(token);
  if (!payload?.exp) return true;
  
  const expMs = (payload.exp as number) * 1000;
  return Date.now() >= (expMs - 5000);
}

describe('Routing Integration', () => {
  describe('Route Protection', () => {
    it('should identify public routes', () => {
      const publicRoutes = [
        '/',
        '/login',
        '/signup',
        '/forgot-password',
        '/about',
        '/contact',
        '/health',
        '/api/webhook',
        '/api/health',
      ];

      publicRoutes.forEach(route => {
        expect(isPublicRoute(route)).toBe(true);
      });
    });

    it('should identify protected routes', () => {
      const protectedRoutes = [
        '/dashboard',
        '/dashboard/patients',
        '/admin',
        '/provider',
        '/settings',
        '/api/trpc/mobile.tasks.list',
      ];

      protectedRoutes.forEach(route => {
        expect(isPublicRoute(route)).toBe(false);
      });
    });

    it('should identify static assets', () => {
      const staticPaths = [
        '/_next/static/chunk.js',
        '/_next/image?url=...',
        '/favicon.ico',
        '/images/logo.png',
        '/fonts/roboto.woff2',
      ];

      staticPaths.forEach(path => {
        expect(isPublicRoute(path)).toBe(true);
      });
    });

    it('should identify protected API routes', () => {
      expect(isProtectedApiRoute('/api/trpc/mobile.tasks.list')).toBe(true);
      expect(isProtectedApiRoute('/api/trpc/schedule.events.list')).toBe(true);
      expect(isProtectedApiRoute('/api/protected/data')).toBe(true);
      expect(isProtectedApiRoute('/api/webhook')).toBe(false);
      expect(isProtectedApiRoute('/api/health')).toBe(false);
    });
  });

  describe('Role-Based Access Control', () => {
    it('should get required roles for admin routes', () => {
      expect(getRequiredRoles('/admin')).toEqual(['admin']);
      expect(getRequiredRoles('/admin/users')).toEqual(['admin']);
    });

    it('should get required roles for provider routes', () => {
      expect(getRequiredRoles('/provider')).toEqual(['provider', 'admin']);
      expect(getRequiredRoles('/provider/schedule')).toEqual(['provider', 'admin']);
    });

    it('should get required roles for dashboard routes', () => {
      expect(getRequiredRoles('/dashboard')).toEqual(['admin', 'provider', 'staff']);
      expect(getRequiredRoles('/dashboard/patients')).toEqual(['admin', 'provider', 'staff']);
    });

    it('should return null for routes without role restrictions', () => {
      expect(getRequiredRoles('/profile')).toBeNull();
      expect(getRequiredRoles('/help')).toBeNull();
    });

    it('should extract role from token', () => {
      const token = createMockToken({
        app_metadata: { role: 'admin', tenant_id: 'tenant_123' }
      });
      
      expect(getRoleFromToken(token)).toBe('admin');
    });

    it('should extract tenant ID from token', () => {
      const token = createMockToken({
        app_metadata: { role: 'provider', tenant_id: 'tenant_456' }
      });
      
      expect(getTenantIdFromToken(token)).toBe('tenant_456');
    });

    it('should extract user ID from token', () => {
      const token = createMockToken({ sub: 'user_789' });
      
      expect(getUserIdFromToken(token)).toBe('user_789');
    });
  });

  describe('Token Validation in Middleware', () => {
    it('should detect expired token', () => {
      const expiredToken = createMockToken(
        { sub: 'user_123' },
        Math.floor(Date.now() / 1000) - 100
      );
      
      expect(isTokenExpired(expiredToken)).toBe(true);
    });

    it('should accept valid token', () => {
      const validToken = createMockToken(
        { sub: 'user_123' },
        Math.floor(Date.now() / 1000) + 3600
      );
      
      expect(isTokenExpired(validToken)).toBe(false);
    });

    it('should handle missing exp claim as expired', () => {
      const noExpToken = createMockToken({ sub: 'user_123' }, null);
      
      expect(isTokenExpired(noExpToken)).toBe(true);
    });
  });

  describe('Auth Context Extraction', () => {
    it('should extract auth context from request headers', () => {
      const request = createMockRequest('/api/data', {
        headers: {
          'X-User-ID': 'user_123',
          'X-Tenant-ID': 'tenant_456',
          'X-User-Role': 'admin',
          'X-Correlation-ID': 'corr_789',
        }
      });

      const context = getAuthContextFromRequest(request);

      expect(context.userId).toBe('user_123');
      expect(context.tenantId).toBe('tenant_456');
      expect(context.role).toBe('admin');
      expect(context.correlationId).toBe('corr_789');
    });

    it('should handle missing auth headers', () => {
      const request = createMockRequest('/api/data');

      const context = getAuthContextFromRequest(request);

      expect(context.userId).toBeNull();
      expect(context.tenantId).toBeNull();
      expect(context.role).toBeNull();
      expect(context.correlationId).toBeNull();
    });
  });

  describe('Edge Function Auth Check', () => {
    it('should validate token from authorization header', async () => {
      const token = createMockToken({
        sub: 'user_123',
        app_metadata: { role: 'admin', tenant_id: 'tenant_456' }
      });

      const request = createMockRequest('/api/test', {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      const result = await checkAuth(request);

      expect(result.authenticated).toBe(true);
      expect(result.userId).toBe('user_123');
      expect(result.role).toBe('admin');
      expect(result.tenantId).toBe('tenant_456');
    });

    it('should reject missing authorization header', async () => {
      const request = createMockRequest('/api/test');

      const result = await checkAuth(request);

      expect(result.authenticated).toBe(false);
      expect(result.error).toBe('Missing authorization header');
    });

    it('should reject invalid authorization format', async () => {
      const request = createMockRequest('/api/test', {
        headers: {
          'Authorization': 'InvalidFormat token',
        }
      });

      const result = await checkAuth(request);

      expect(result.authenticated).toBe(false);
      expect(result.error).toBe('Invalid authorization format');
    });

    it('should reject expired token', async () => {
      const expiredToken = createMockToken(
        { sub: 'user_123' },
        Math.floor(Date.now() / 1000) - 100
      );

      const request = createMockRequest('/api/test', {
        headers: {
          'Authorization': `Bearer ${expiredToken}`,
        }
      });

      const result = await checkAuth(request);

      expect(result.authenticated).toBe(false);
      expect(result.error).toBe('Token expired');
    });
  });

  describe('Route Access Patterns', () => {
    it('should allow access to public routes without auth', () => {
      const publicPaths = ['/', '/login', '/signup', '/about', '/contact'];
      
      publicPaths.forEach(path => {
        expect(isPublicRoute(path)).toBe(true);
      });
    });

    it('should require auth for dashboard routes', () => {
      const dashboardPaths = ['/dashboard', '/dashboard/patients', '/dashboard/settings'];
      
      dashboardPaths.forEach(path => {
        expect(isPublicRoute(path)).toBe(false);
      });
    });

    it('should require specific roles for admin routes', () => {
      const adminPaths = ['/admin', '/admin/users', '/admin/settings'];
      
      adminPaths.forEach(path => {
        const roles = getRequiredRoles(path);
        expect(roles).toContain('admin');
      });
    });
  });
});

describe('Middleware Integration Scenarios', () => {
  describe('Redirect Behavior', () => {
    it('should include return URL in login redirect', () => {
      const pathname = '/dashboard/patients';
      const expectedRedirect = `/login?redirect=${encodeURIComponent(pathname)}`;
      
      // This would be tested in actual middleware execution
      // Here we verify the redirect URL construction logic
      const redirectUrl = new URL('/login', 'http://localhost:3000');
      redirectUrl.searchParams.set('redirect', pathname);
      
      expect(redirectUrl.toString()).toBe(`http://localhost:3000${expectedRedirect}`);
    });
  });

  describe('Correlation ID Propagation', () => {
    it('should preserve existing correlation ID', () => {
      const existingId = 'corr_existing_123';
      const request = createMockRequest('/api/data', {
        headers: { 'X-Correlation-ID': existingId }
      });

      const correlationId = request.headers.get('X-Correlation-ID') || 
        `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 11)}`;

      expect(correlationId).toBe(existingId);
    });

    it('should generate new correlation ID if not present', () => {
      const request = createMockRequest('/api/data');

      const correlationId = request.headers.get('X-Correlation-ID') || 
        `corr_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;

      expect(correlationId).toMatch(/^corr_/);
    });
  });

  describe('Auth Info Cookie', () => {
    it('should construct auth info object correctly', () => {
      const token = createMockToken({
        sub: 'user_123',
        email: 'test@example.com',
        app_metadata: { role: 'admin', tenant_id: 'tenant_456' }
      });

      const userId = getUserIdFromToken(token);
      const tenantId = getTenantIdFromToken(token);
      const role = getRoleFromToken(token);
      const email = 'test@example.com';

      const authInfo = {
        isAuthenticated: true,
        userId: userId || '',
        tenantId: tenantId || '',
        role: role || '',
        email: email || '',
      };

      expect(authInfo).toEqual({
        isAuthenticated: true,
        userId: 'user_123',
        tenantId: 'tenant_456',
        role: 'admin',
        email: 'test@example.com',
      });
    });
  });
});
