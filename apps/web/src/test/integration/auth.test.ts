/**
 * Auth Integration Tests - Phase 22
 * 
 * Tests for auth flow integration including:
 * - Token refresh behavior
 * - Auth context propagation
 * - Session management
 * - Middleware integration
 * 
 * @module test/integration/auth
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { 
  parseJwtPayload, 
  isTokenExpiringSoon, 
  createAuthContext,
  createAuthHeaders,
  getTenantIdFromToken,
  getUserRoleFromToken,
  extractBearerToken,
  TOKEN_REFRESH_BUFFER_MS,
} from '@/lib/auth/jwt';
import { getClientTokenManager } from '@/lib/auth/token-manager';
import type { Session } from '@supabase/supabase-js';

// Mock session data
const mockUser = {
  id: 'user_123',
  email: 'test@example.com',
  role: 'admin',
  tenant_id: 'tenant_456',
};

// Create a mock JWT token (base64 encoded JSON)
function createMockToken(payload: Record<string, unknown>, exp?: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({ 
    ...payload, 
    exp: exp || Math.floor(Date.now() / 1000) + 3600,
    iat: Math.floor(Date.now() / 1000),
  }));
  const signature = btoa('mock-signature');
  return `${header}.${body}.${signature}`;
}

describe('Auth Integration', () => {
  describe('JWT Token Parsing', () => {
    it('should parse valid JWT payload', () => {
      const token = createMockToken({ sub: 'user_123', email: 'test@example.com' });
      const payload = parseJwtPayload(token);
      
      expect(payload).not.toBeNull();
      expect(payload?.sub).toBe('user_123');
      expect(payload?.email).toBe('test@example.com');
    });

    it('should return null for invalid token format', () => {
      expect(parseJwtPayload('invalid')).toBeNull();
      expect(parseJwtPayload('')).toBeNull();
      expect(parseJwtPayload('one.two')).toBeNull();
    });

    it('should extract tenant ID from app_metadata', () => {
      const token = createMockToken({ 
        sub: 'user_123',
        app_metadata: { tenant_id: 'tenant_456', role: 'admin' }
      });
      
      expect(getTenantIdFromToken(token)).toBe('tenant_456');
      expect(getUserRoleFromToken(token)).toBe('admin');
    });

    it('should extract tenant ID from top-level claim', () => {
      const token = createMockToken({ 
        sub: 'user_123',
        tenant_id: 'tenant_789'
      });
      
      expect(getTenantIdFromToken(token)).toBe('tenant_789');
    });
  });

  describe('Token Expiration', () => {
    it('should detect expired token', () => {
      const expiredToken = createMockToken({ sub: 'user_123' }, Math.floor(Date.now() / 1000) - 100);
      
      expect(isTokenExpiringSoon(expiredToken, 0)).toBe(true);
    });

    it('should detect token expiring soon', () => {
      // Token expiring in 3 minutes (within 5-minute buffer)
      const soonToExpire = createMockToken(
        { sub: 'user_123' }, 
        Math.floor(Date.now() / 1000) + 180
      );
      
      expect(isTokenExpiringSoon(soonToExpire, TOKEN_REFRESH_BUFFER_MS)).toBe(true);
    });

    it('should not flag valid token', () => {
      // Token expiring in 1 hour
      const validToken = createMockToken(
        { sub: 'user_123' }, 
        Math.floor(Date.now() / 1000) + 3600
      );
      
      expect(isTokenExpiringSoon(validToken, TOKEN_REFRESH_BUFFER_MS)).toBe(false);
    });
  });

  describe('Auth Context Creation', () => {
    it('should create auth context from valid session', () => {
      const token = createMockToken({
        sub: 'user_123',
        email: 'test@example.com',
        app_metadata: { tenant_id: 'tenant_456', role: 'admin' }
      });
      
      const mockSession = {
        access_token: token,
        refresh_token: 'refresh_123',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: 'user_123', email: 'test@example.com' },
      } as Session;

      const context = createAuthContext(mockSession);
      
      expect(context).not.toBeNull();
      expect(context?.userId).toBe('user_123');
      expect(context?.tenantId).toBe('tenant_456');
      expect(context?.role).toBe('admin');
      expect(context?.email).toBe('test@example.com');
      expect(context?.token).toBe(token);
    });

    it('should return null for invalid session', () => {
      expect(createAuthContext(null)).toBeNull();
      expect(createAuthContext({ access_token: '' } as Session)).toBeNull();
    });
  });

  describe('Auth Headers', () => {
    it('should create authorization header', () => {
      const headers = createAuthHeaders('my_token_123');
      
      expect(headers.Authorization).toBe('Bearer my_token_123');
    });

    it('should extract bearer token from header', () => {
      expect(extractBearerToken('Bearer my_token')).toBe('my_token');
      expect(extractBearerToken('bearer my_token')).toBe('my_token');
      expect(extractBearerToken('invalid')).toBeNull();
      expect(extractBearerToken(null)).toBeNull();
    });
  });

  describe('Token Manager', () => {
    beforeEach(() => {
      // Clear any existing token manager state
      getClientTokenManager().clearSession();
    });

    afterEach(() => {
      getClientTokenManager().clearSession();
    });

    it('should manage token lifecycle', () => {
      const tokenManager = getClientTokenManager();
      const token = createMockToken({ sub: 'user_123' });
      
      // Initial state
      expect(tokenManager.getAccessToken()).toBeNull();
      
      // Set session
      const mockSession = {
        access_token: token,
        refresh_token: 'refresh_123',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: 'user_123' },
      } as Session;
      
      tokenManager.setSession(mockSession);
      expect(tokenManager.getAccessToken()).toBe(token);
      
      // Clear session
      tokenManager.clearSession();
      expect(tokenManager.getAccessToken()).toBeNull();
    });

    it('should notify subscribers of token events', () => {
      const tokenManager = getClientTokenManager();
      const handler = vi.fn();
      
      const unsubscribe = tokenManager.subscribe(handler);
      
      const token = createMockToken({ sub: 'user_123' });
      const mockSession = {
        access_token: token,
        refresh_token: 'refresh_123',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: 'user_123' },
      } as Session;
      
      tokenManager.setSession(mockSession);
      
      expect(handler).toHaveBeenCalledWith(expect.objectContaining({
        type: 'token_refreshed',
      }));
      
      unsubscribe();
    });
  });
});

describe('Auth Error Scenarios', () => {
  it('should handle malformed JWT tokens gracefully', () => {
    const malformedTokens = [
      'not.a.token',
      'Bearer ',
      'header.only',
      'header.payload',
      'header.payload.signature.extra',
    ];
    
    malformedTokens.forEach(token => {
      expect(() => parseJwtPayload(token)).not.toThrow();
      expect(parseJwtPayload(token)).toBeNull();
    });
  });

  it('should handle tokens with special characters', () => {
    const token = createMockToken({ 
      sub: 'user_123',
      email: 'test+special@example.com',
      name: 'User with "quotes"'
    });
    
    const payload = parseJwtPayload(token);
    expect(payload?.email).toBe('test+special@example.com');
  });
});
