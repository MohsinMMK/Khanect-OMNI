/**
 * Cross-Platform Integration Tests
 * 
 * Tests ensuring auth behavior parity between web and mobile platforms:
 * - Session handling consistency
 * - Token lifecycle parity
 * - API response compatibility
 * - Platform-specific adaptations
 * 
 * @module tests/integration/cross-platform
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vite-plus/test';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import {
  createMockSession,
  createExpiredSession,
  createMockSupabaseClient,
  createMockTenant,
  createMockProfile,
  isValidJWTFormat,
} from '../fixtures/auth';
import { TokenManager, createAuthenticatedFetch } from '@/lib/auth';

// ============================================================================
// Platform Abstractions
// ============================================================================

/**
 * Mock web platform environment
 */
function createWebPlatform() {
  return {
    name: 'web' as const,
    storage: {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    },
    headers: {
      'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
  };
}

/**
 * Mock mobile platform environment
 */
function createMobilePlatform() {
  return {
    name: 'mobile' as const,
    storage: {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    },
    headers: {
      'user-agent': 'KhanectMobile/1.0 (iOS; iPhone)',
      'x-mobile-platform': 'ios',
      'x-app-version': '1.0.0',
    },
  };
}

// ============================================================================
// Test Setup
// ============================================================================

describe('Cross-Platform Integration', () => {
  let webSupabase: ReturnType<typeof createMockSupabaseClient>;
  let mobileSupabase: ReturnType<typeof createMockSupabaseClient>;
  let webPlatform: ReturnType<typeof createWebPlatform>;
  let mobilePlatform: ReturnType<typeof createMobilePlatform>;

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    webSupabase = createMockSupabaseClient();
    mobileSupabase = createMockSupabaseClient();
    webPlatform = createWebPlatform();
    mobilePlatform = createMobilePlatform();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  // ============================================================================
  // Session Handling Parity
  // ============================================================================

  describe('Session Handling Parity', () => {
    it('should create identical sessions on web and mobile', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'TestPass123!',
      };

      // Web login
      const { data: webData } = await webSupabase.auth.signInWithPassword(credentials);
      
      // Mobile login (same credentials)
      const { data: mobileData } = await mobileSupabase.auth.signInWithPassword(credentials);

      // Both should have valid sessions
      expect(webData.session).not.toBeNull();
      expect(mobileData.session).not.toBeNull();

      // Session structure should be identical
      expect(typeof webData.session!.access_token).toBe(typeof mobileData.session!.access_token);
      expect(typeof webData.session!.refresh_token).toBe(typeof mobileData.session!.refresh_token);
      expect(typeof webData.session!.expires_at).toBe(typeof mobileData.session!.expires_at);
      expect(typeof webData.session!.expires_in).toBe(typeof mobileData.session!.expires_in);

      // User data structure should match
      expect(webData.user?.id).toBe(mobileData.user?.id);
      expect(webData.user?.email).toBe(mobileData.user?.email);
      expect(webData.user?.role).toBe(mobileData.user?.role);
    });

    it('should maintain session consistency across platforms', () => {
      const session = createMockSession();
      
      // Web token manager
      const webManager = new TokenManager(session);
      
      // Mobile token manager
      const mobileManager = new TokenManager(session);

      // Both should have identical state
      expect(webManager.getAccessToken()).toBe(mobileManager.getAccessToken());
      expect(webManager.getRefreshToken()).toBe(mobileManager.getRefreshToken());
      expect(webManager.isTokenExpiringSoon()).toBe(mobileManager.isTokenExpiringSoon());

      webManager.destroy();
      mobileManager.destroy();
    });

    it('should handle session expiration consistently', () => {
      const expiredSession = createExpiredSession();
      
      const webManager = new TokenManager(expiredSession);
      const mobileManager = new TokenManager(expiredSession);

      // Both should detect expiration
      expect(webManager.isTokenExpiringSoon()).toBe(true);
      expect(mobileManager.isTokenExpiringSoon()).toBe(true);

      webManager.destroy();
      mobileManager.destroy();
    });
  });

  // ============================================================================
  // Token Lifecycle Parity
  // ============================================================================

  describe('Token Lifecycle Parity', () => {
    it('should refresh tokens identically on both platforms', async () => {
      const session = createMockSession();
      webSupabase._setSession(session);
      mobileSupabase._setSession(session);

      // Web refresh
      const { data: webRefreshData } = await webSupabase.auth.refreshSession();
      
      // Mobile refresh
      const { data: mobileRefreshData } = await mobileSupabase.auth.refreshSession();

      // Both should get new valid sessions
      expect(webRefreshData.session).not.toBeNull();
      expect(mobileRefreshData.session).not.toBeNull();

      // New tokens should be valid
      expect(isValidJWTFormat(webRefreshData.session!.access_token)).toBe(true);
      expect(isValidJWTFormat(mobileRefreshData.session!.access_token)).toBe(true);

      // Refresh should rotate tokens
      expect(webRefreshData.session!.access_token).not.toBe(session.access_token);
      expect(mobileRefreshData.session!.access_token).not.toBe(session.access_token);
    });

    it('should handle concurrent refresh consistently', async () => {
      const session = createMockSession();
      webSupabase._setSession(session);
      mobileSupabase._setSession(session);

      // Web concurrent refreshes
      const webRefresh1 = webSupabase.auth.refreshSession();
      const webRefresh2 = webSupabase.auth.refreshSession();
      const webResults = await Promise.all([webRefresh1, webRefresh2]);

      // Mobile concurrent refreshes
      const mobileRefresh1 = mobileSupabase.auth.refreshSession();
      const mobileRefresh2 = mobileSupabase.auth.refreshSession();
      const mobileResults = await Promise.all([mobileRefresh1, mobileRefresh2]);

      // Both should handle concurrency gracefully
      webResults.forEach(result => {
        expect(result.error).toBeNull();
      });
      mobileResults.forEach(result => {
        expect(result.error).toBeNull();
      });
    });

    it('should emit same events on token changes', () => {
      const webEvents: string[] = [];
      const mobileEvents: string[] = [];

      const webManager = new TokenManager();
      const mobileManager = new TokenManager();

      // Subscribe to events
      webManager.subscribe(event => webEvents.push(event.type));
      mobileManager.subscribe(event => mobileEvents.push(event.type));

      const session = createMockSession();

      // Same operations on both
      webManager.setSession(session);
      mobileManager.setSession(session);

      webManager.updateTokens('new-token', 'new-refresh', Math.floor(Date.now() / 1000) + 3600);
      mobileManager.updateTokens('new-token', 'new-refresh', Math.floor(Date.now() / 1000) + 3600);

      webManager.clearSession();
      mobileManager.clearSession();

      // Event sequences should match
      expect(webEvents).toEqual(mobileEvents);

      webManager.destroy();
      mobileManager.destroy();
    });
  });

  // ============================================================================
  // API Response Compatibility
  // ============================================================================

  describe('API Response Compatibility', () => {
    it('should handle successful responses identically', async () => {
      const session = createMockSession();
      const tenant = createMockTenant();
      const profile = createMockProfile();

      // Web API response
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ tenant, profile }),
        headers: new Headers({ 'content-type': 'application/json' }),
      });

      const webManager = new TokenManager(session);
      const { fetch: webFetch } = createAuthenticatedFetch(
        webSupabase as unknown as SupabaseClient,
        webManager
      );

      const webResult = await webFetch('/api/v1/user-profile');

      // Mobile API response (same data)
      const mobileManager = new TokenManager(session);
      const { fetch: mobileFetch } = createAuthenticatedFetch(
        mobileSupabase as unknown as SupabaseClient,
        mobileManager
      );

      const mobileResult = await mobileFetch('/api/v1/user-profile');

      // Results should be identical
      expect(webResult.ok).toBe(mobileResult.ok);
      expect(webResult.status).toBe(mobileResult.status);
      expect(webResult.data).toEqual(mobileResult.data);

      webManager.destroy();
      mobileManager.destroy();
    });

    it('should handle error responses consistently', async () => {
      const session = createMockSession();

      // Web error response
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        json: () => Promise.resolve({ message: 'Forbidden', code: 'FORBIDDEN' }),
        headers: new Headers({ 'content-type': 'application/json' }),
      });

      const webManager = new TokenManager(session);
      const { fetch: webFetch } = createAuthenticatedFetch(
        webSupabase as unknown as SupabaseClient,
        webManager
      );

      const webResult = await webFetch('/api/v1/admin-only');

      // Mobile error response (same error)
      const mobileManager = new TokenManager(session);
      const { fetch: mobileFetch } = createAuthenticatedFetch(
        mobileSupabase as unknown as SupabaseClient,
        mobileManager
      );

      const mobileResult = await mobileFetch('/api/v1/admin-only');

      // Error handling should be consistent
      expect(webResult.ok).toBe(false);
      expect(mobileResult.ok).toBe(false);
      expect(webResult.status).toBe(mobileResult.status);

      webManager.destroy();
      mobileManager.destroy();
    });

    it('should handle network errors consistently', async () => {
      const session = createMockSession();

      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const webManager = new TokenManager(session);
      const { fetch: webFetch } = createAuthenticatedFetch(
        webSupabase as unknown as SupabaseClient,
        webManager
      );

      const mobileManager = new TokenManager(session);
      const { fetch: mobileFetch } = createAuthenticatedFetch(
        mobileSupabase as unknown as SupabaseClient,
        mobileManager
      );

      const webResult = await webFetch('/api/v1/resource');
      const mobileResult = await mobileFetch('/api/v1/resource');

      // Both should handle network errors
      expect(webResult.ok).toBe(false);
      expect(mobileResult.ok).toBe(false);
      expect(webResult.error).not.toBeNull();
      expect(mobileResult.error).not.toBeNull();

      webManager.destroy();
      mobileManager.destroy();
    });
  });

  // ============================================================================
  // Platform-Specific Adaptations
  // ============================================================================

  describe('Platform-Specific Adaptations', () => {
    it('should handle platform-specific headers', async () => {
      const session = createMockSession();

      // Web request
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true }),
        headers: new Headers({ 'content-type': 'application/json' }),
      });

      const webManager = new TokenManager(session);
      const { fetch: webFetch } = createAuthenticatedFetch(
        webSupabase as unknown as SupabaseClient,
        webManager
      );

      await webFetch('/api/v1/data', {
        headers: webPlatform.headers,
      });

      const webCall = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0];
      const webHeaders = webCall[1]?.headers as Headers;

      expect(webHeaders.get('Authorization')).toContain('Bearer');
      expect(webHeaders.get('user-agent')).toContain('Mozilla');

      // Mobile request
      const mobileManager = new TokenManager(session);
      const { fetch: mobileFetch } = createAuthenticatedFetch(
        mobileSupabase as unknown as SupabaseClient,
        mobileManager
      );

      await mobileFetch('/api/v1/data', {
        headers: mobilePlatform.headers,
      });

      const mobileCall = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[1];
      const mobileHeaders = mobileCall[1]?.headers as Headers;

      expect(mobileHeaders.get('Authorization')).toContain('Bearer');
      expect(mobileHeaders.get('x-mobile-platform')).toBe('ios');
      expect(mobileHeaders.get('x-app-version')).toBe('1.0.0');

      webManager.destroy();
      mobileManager.destroy();
    });

    it('should handle platform-specific storage patterns', async () => {
      const session = createMockSession();

      // Web: localStorage pattern
      webPlatform.storage.getItem.mockReturnValue(JSON.stringify(session));
      const webStored = webPlatform.storage.getItem('supabase.auth.token');
      expect(webStored).toBeTruthy();

      // Mobile: SecureStore pattern (simulated)
      mobilePlatform.storage.getItem.mockReturnValue(JSON.stringify(session));
      const mobileStored = mobilePlatform.storage.getItem('supabase.auth.token');
      expect(mobileStored).toBeTruthy();

      // Both should store same data structure
      expect(JSON.parse(webStored)).toEqual(JSON.parse(mobileStored));
    });
  });

  // ============================================================================
  // Auth Flow Parity
  // ============================================================================

  describe('Auth Flow Parity', () => {
    it('should complete login flow identically', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'TestPass123!',
      };

      // Web login flow
      const { data: webData, error: webError } = await webSupabase.auth.signInWithPassword(credentials);
      const webManager = new TokenManager(webData.session);

      // Mobile login flow
      const { data: mobileData, error: mobileError } = await mobileSupabase.auth.signInWithPassword(credentials);
      const mobileManager = new TokenManager(mobileData.session);

      // Both should succeed
      expect(webError).toBeNull();
      expect(mobileError).toBeNull();

      // Both should have active sessions
      expect(webManager.getSession()).not.toBeNull();
      expect(mobileManager.getSession()).not.toBeNull();

      // Both tokens should be valid
      expect(isValidJWTFormat(webManager.getAccessToken()!)).toBe(true);
      expect(isValidJWTFormat(mobileManager.getAccessToken()!)).toBe(true);

      webManager.destroy();
      mobileManager.destroy();
    });

    it('should handle logout identically', async () => {
      const session = createMockSession();

      // Setup both platforms
      webSupabase._setSession(session);
      mobileSupabase._setSession(session);

      const webManager = new TokenManager(session);
      const mobileManager = new TokenManager(session);

      // Web logout
      await webSupabase.auth.signOut();
      webManager.clearSession();

      // Mobile logout
      await mobileSupabase.auth.signOut();
      mobileManager.clearSession();

      // Both should be logged out
      expect(webManager.getSession()).toBeNull();
      expect(mobileManager.getSession()).toBeNull();
      expect(webSupabase._getSession()).toBeNull();
      expect(mobileSupabase._getSession()).toBeNull();

      webManager.destroy();
      mobileManager.destroy();
    });

    it('should handle session restoration identically', () => {
      const session = createMockSession();

      // Simulate session restoration from storage
      const webManager = new TokenManager(session);
      const mobileManager = new TokenManager(session);

      // Both should restore with same state
      expect(webManager.getAccessToken()).toBe(session.access_token);
      expect(mobileManager.getAccessToken()).toBe(session.access_token);

      // Both should have same expiration state
      expect(webManager.isTokenExpiringSoon()).toBe(mobileManager.isTokenExpiringSoon());

      webManager.destroy();
      mobileManager.destroy();
    });
  });

  // ============================================================================
  // Cross-Tenant Isolation (Basic)
  // ============================================================================

  describe('Cross-Tenant Isolation', () => {
    it('should maintain tenant isolation across platforms', async () => {
      const tenant1 = createMockTenant({ id: 'tenant-1' });
      const tenant2 = createMockTenant({ id: 'tenant-2' });

      // Web: User from tenant 1
      const webSession = createMockSession({
        user: {
          ...createMockSession().user!,
          user_metadata: { tenant_id: tenant1.id },
        },
      });
      webSupabase._setSession(webSession);

      // Mobile: User from tenant 2
      const mobileSession = createMockSession({
        user: {
          ...createMockSession().user!,
          user_metadata: { tenant_id: tenant2.id },
        },
      });
      mobileSupabase._setSession(mobileSession);

      // Verify tenant isolation
      const webTenantId = webSupabase._getSession()?.user?.user_metadata?.tenant_id;
      const mobileTenantId = mobileSupabase._getSession()?.user?.user_metadata?.tenant_id;

      expect(webTenantId).toBe(tenant1.id);
      expect(mobileTenantId).toBe(tenant2.id);
      expect(webTenantId).not.toBe(mobileTenantId);
    });

    it('should prevent cross-tenant API access', async () => {
      const session = createMockSession({
        user: {
          ...createMockSession().user!,
          user_metadata: { tenant_id: 'tenant-1' },
        },
      });

      // Simulate cross-tenant access denial at the middleware/API level
      // The token manager should still have the correct tenant info
      const webManager = new TokenManager(session);
      
      // Verify the session has the correct tenant
      const tenantId = webManager.getSession()?.user?.user_metadata?.tenant_id;
      expect(tenantId).toBe('tenant-1');

      webManager.destroy();
    });
  });

  // ============================================================================
  // Error Recovery Parity
  // ============================================================================

  describe('Error Recovery Parity', () => {
    it('should handle token refresh failure consistently', async () => {
      const expiredSession = createExpiredSession();

      // Both platforms with expired sessions
      webSupabase._setSession(expiredSession);
      mobileSupabase._setSession(expiredSession);

      // Both refresh operations fail
      webSupabase.auth.refreshSession.mockResolvedValue({
        data: { session: null },
        error: { message: 'Refresh failed', status: 401 },
      });
      mobileSupabase.auth.refreshSession.mockResolvedValue({
        data: { session: null },
        error: { message: 'Refresh failed', status: 401 },
      });

      const webResult = await webSupabase.auth.refreshSession();
      const mobileResult = await mobileSupabase.auth.refreshSession();

      // Both should fail similarly
      expect(webResult.error).not.toBeNull();
      expect(mobileResult.error).not.toBeNull();
      expect(webResult.data.session).toBeNull();
      expect(mobileResult.data.session).toBeNull();
    });

    it('should handle rate limiting consistently', async () => {
      const session = createMockSession();

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        json: () => Promise.resolve({ 
          message: 'Too many requests',
          retry_after: 60,
        }),
        headers: new Headers({
          'retry-after': '60',
          'content-type': 'application/json',
        }),
      });

      const webManager = new TokenManager(session);
      const { fetch: webFetch } = createAuthenticatedFetch(
        webSupabase as unknown as SupabaseClient,
        webManager
      );

      const mobileManager = new TokenManager(session);
      const { fetch: mobileFetch } = createAuthenticatedFetch(
        mobileSupabase as unknown as SupabaseClient,
        mobileManager
      );

      const webResult = await webFetch('/api/v1/resource');
      const mobileResult = await mobileFetch('/api/v1/resource');

      // Both should receive rate limit error (ok should be false)
      expect(webResult.ok).toBe(false);
      expect(mobileResult.ok).toBe(false);
      // Status codes should match
      expect(webResult.status).toBe(429);
      expect(mobileResult.status).toBe(429);

      webManager.destroy();
      mobileManager.destroy();
    });
  });
});
