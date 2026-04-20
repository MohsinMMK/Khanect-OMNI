/**
 * Token Lifecycle Integration Tests
 * 
 * Tests covering token management throughout their lifecycle:
 * - Token creation and expiration
 * - Token refresh scenarios
 * - Concurrent request handling during refresh
 * - Token rotation
 * 
 * @module tests/integration/token-lifecycle
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vite-plus/test';
import {
  createMockSession,
  createExpiredSession,
  createExpiringSoonSession,
  createMockSupabaseClient,
  wait,
  isValidJWTFormat,
} from '../fixtures/auth';
import { TokenManager, createAuthenticatedFetch, getClientTokenManager, clearClientTokenManager } from '@/lib/auth';

// ============================================================================
// Test Setup
// ============================================================================

describe('Token Lifecycle Integration', () => {
  let tokenManager: TokenManager;
  let mockSupabase: ReturnType<typeof createMockSupabaseClient>;

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    mockSupabase = createMockSupabaseClient();
    tokenManager = new TokenManager();
  });

  afterEach(() => {
    vi.useRealTimers();
    tokenManager.destroy();
    clearClientTokenManager();
    vi.clearAllMocks();
  });

  // ============================================================================
  // Token Creation & Initialization
  // ============================================================================

  describe('Token Creation & Initialization', () => {
    it('should create valid tokens with proper JWT format', () => {
      const session = createMockSession();
      
      expect(isValidJWTFormat(session.access_token)).toBe(true);
      expect(session.refresh_token).toBeTruthy();
      expect(session.expires_in).toBeGreaterThan(0);
      expect(session.expires_at).toBeGreaterThan(Math.floor(Date.now() / 1000));
    });

    it('should initialize token manager with session', () => {
      const session = createMockSession();
      const manager = new TokenManager(session);

      expect(manager.getSession()).toEqual(session);
      expect(manager.getAccessToken()).toBe(session.access_token);
      expect(manager.getRefreshToken()).toBe(session.refresh_token);

      manager.destroy();
    });

    it('should emit token_refreshed event on session initialization', () => {
      const listener = vi.fn();
      const manager = new TokenManager();
      manager.subscribe(listener);

      const session = createMockSession();
      manager.setSession(session);

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'token_refreshed',
          session,
        })
      );

      manager.destroy();
    });
  });

  // ============================================================================
  // Token Expiration Detection
  // ============================================================================

  describe('Token Expiration Detection', () => {
    it('should detect valid tokens as not expiring', () => {
      const session = createMockSession(); // Expires in 1 hour
      tokenManager.setSession(session);

      expect(tokenManager.isTokenExpiringSoon()).toBe(false);
    });

    it('should detect tokens expiring within 5 minutes', () => {
      const session = createExpiringSoonSession(); // Expires in 4 minutes
      tokenManager.setSession(session);

      expect(tokenManager.isTokenExpiringSoon()).toBe(true);
    });

    it('should detect expired tokens', () => {
      const session = createExpiredSession();
      tokenManager.setSession(session);

      expect(tokenManager.isTokenExpiringSoon()).toBe(true);
    });

    it('should use custom buffer for expiration check', () => {
      // Token expires in 15 minutes
      const now = Math.floor(Date.now() / 1000);
      const session = createMockSession({
        expires_at: now + 15 * 60,
        expires_in: 15 * 60,
      });
      tokenManager.setSession(session);

      // 10 minute buffer - should not be expiring
      expect(tokenManager.isTokenExpiringSoon(10 * 60 * 1000)).toBe(false);

      // 20 minute buffer - should be expiring
      expect(tokenManager.isTokenExpiringSoon(20 * 60 * 1000)).toBe(true);
    });

    it('should emit token_expired event when token expires', () => {
      const listener = vi.fn();
      tokenManager.subscribe(listener);

      // Create session expiring in 10 minutes
      const now = Math.floor(Date.now() / 1000);
      const session = createMockSession({
        expires_at: now + 10 * 60,
        expires_in: 10 * 60,
      });
      tokenManager.setSession(session);

      // Advance time by 5 minutes + buffer
      vi.advanceTimersByTime(5 * 60 * 1000 + 100);

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'token_expired',
        })
      );
    });
  });

  // ============================================================================
  // Token Refresh
  // ============================================================================

  describe('Token Refresh', () => {
    it('should refresh token successfully', async () => {
      const oldSession = createMockSession();
      mockSupabase._setSession(oldSession);
      tokenManager.setSession(oldSession);

      const oldAccessToken = oldSession.access_token;
      const oldRefreshToken = oldSession.refresh_token;

      // Perform refresh
      const { data: { session: newSession } } = await mockSupabase.auth.refreshSession();

      expect(newSession).not.toBeNull();
      expect(newSession!.access_token).not.toBe(oldAccessToken);
      expect(newSession!.refresh_token).not.toBe(oldRefreshToken);
      expect(isValidJWTFormat(newSession!.access_token)).toBe(true);
    });

    it('should update token manager after refresh', async () => {
      const oldSession = createMockSession();
      mockSupabase._setSession(oldSession);
      tokenManager.setSession(oldSession);

      const { data: { session: newSession } } = await mockSupabase.auth.refreshSession();

      // Update manager with new session
      tokenManager.setSession(newSession);

      expect(tokenManager.getAccessToken()).toBe(newSession!.access_token);
      expect(tokenManager.getRefreshToken()).toBe(newSession!.refresh_token);
    });

    it('should handle refresh failure', async () => {
      const expiredSession = createExpiredSession();
      mockSupabase._setSession(expiredSession);
      tokenManager.setSession(expiredSession);

      // Mock refresh to fail
      mockSupabase.auth.refreshSession.mockResolvedValueOnce({
        data: { session: null },
        error: { message: 'Session expired', status: 401 },
      });

      const { data: { session }, error } = await mockSupabase.auth.refreshSession();

      expect(error).not.toBeNull();
      expect(session).toBeNull();
    });

    it('should emit refresh_failed event on refresh failure', () => {
      const listener = vi.fn();
      tokenManager.subscribe(listener);

      const session = createMockSession();
      tokenManager.setSession(session);

      const error = new Error('Refresh failed');
      tokenManager.beginRefresh();
      tokenManager.failRefresh(error, true);

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'refresh_failed',
          error,
        })
      );
    });

    it('should clear session after max refresh retries', () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      // Simulate 3 failed refresh attempts
      for (let i = 0; i < 3; i++) {
        tokenManager.beginRefresh();
        tokenManager.failRefresh(new Error(`Attempt ${i + 1} failed`), false);
      }

      // 4th failure should clear session
      tokenManager.beginRefresh();
      tokenManager.failRefresh(new Error('Attempt 4 failed'), false);

      expect(tokenManager.getSession()).toBeNull();
    });
  });

  // ============================================================================
  // Concurrent Request Handling
  // ============================================================================

  describe('Concurrent Request Handling', () => {
    it('should queue requests during token refresh', async () => {
      const session = createExpiringSoonSession();
      tokenManager.setSession(session);

      // Start refresh
      tokenManager.beginRefresh();
      expect(tokenManager.isRefreshing()).toBe(true);

      // Queue multiple requests
      const promises = [
        tokenManager.getValidToken(),
        tokenManager.getValidToken(),
        tokenManager.getValidToken(),
      ];

      // Complete refresh with new session
      const newSession = createMockSession();
      tokenManager.completeRefresh(newSession);

      // All queued requests should resolve with new token
      const tokens = await Promise.all(promises);
      tokens.forEach(token => {
        expect(token).toBe(newSession.access_token);
      });
    });

    it('should reject queued requests on refresh failure', async () => {
      const session = createExpiringSoonSession();
      tokenManager.setSession(session);

      // Start refresh
      tokenManager.beginRefresh();

      // Queue requests
      const promise = tokenManager.getValidToken();

      // Fail refresh
      const error = new Error('Refresh failed');
      tokenManager.failRefresh(error, false);

      // Should reject with error
      await expect(promise).rejects.toThrow('Refresh failed');
    });

    it('should handle concurrent refresh attempts gracefully', async () => {
      const session = createExpiringSoonSession();
      mockSupabase._setSession(session);
      tokenManager.setSession(session);

      const { performRefresh } = createAuthenticatedFetch(
        mockSupabase as unknown as Parameters<typeof createAuthenticatedFetch>[0],
        tokenManager
      );

      // Multiple concurrent refresh calls should return same promise
      const refresh1 = performRefresh();
      const refresh2 = performRefresh();
      const refresh3 = performRefresh();

      // All should resolve to the same session
      const results = await Promise.all([refresh1, refresh2, refresh3]);
      expect(new Set(results.map(r => r?.access_token)).size).toBe(1);
    });
  });

  // ============================================================================
  // Token Rotation
  // ============================================================================

  describe('Token Rotation', () => {
    it('should rotate refresh token on each refresh', async () => {
      const session1 = createMockSession();
      mockSupabase._setSession(session1);

      const { data: { session: session2 } } = await mockSupabase.auth.refreshSession();
      
      mockSupabase._setSession(session2);
      const { data: { session: session3 } } = await mockSupabase.auth.refreshSession();

      // Each refresh should produce new tokens
      expect(session1.access_token).not.toBe(session2!.access_token);
      expect(session2!.access_token).not.toBe(session3!.access_token);
      
      expect(session1.refresh_token).not.toBe(session2!.refresh_token);
      expect(session2!.refresh_token).not.toBe(session3!.refresh_token);
    });

    it('should invalidate old tokens after rotation', async () => {
      const oldSession = createMockSession();
      mockSupabase._setSession(oldSession);
      tokenManager.setSession(oldSession);

      const oldToken = oldSession.access_token;

      // Refresh
      const { data: { session: newSession } } = await mockSupabase.auth.refreshSession();
      tokenManager.setSession(newSession);

      // Old token should not be valid anymore
      expect(tokenManager.getAccessToken()).not.toBe(oldToken);
    });

    it('should update tokens without losing user data', () => {
      const session = createMockSession({
        user: {
          ...createMockSession().user!,
          id: 'user-123',
          email: 'test@example.com',
        },
      });
      tokenManager.setSession(session);

      const newAccessToken = 'new-access-token';
      const newRefreshToken = 'new-refresh-token';
      const newExpiresAt = Math.floor(Date.now() / 1000) + 3600;

      tokenManager.updateTokens(newAccessToken, newRefreshToken, newExpiresAt);

      const updatedSession = tokenManager.getSession();
      expect(updatedSession?.access_token).toBe(newAccessToken);
      expect(updatedSession?.refresh_token).toBe(newRefreshToken);
      expect(updatedSession?.user?.id).toBe('user-123'); // User data preserved
      expect(updatedSession?.user?.email).toBe('test@example.com');
    });
  });

  // ============================================================================
  // Automatic Refresh Scheduling
  // ============================================================================

  describe('Automatic Refresh Scheduling', () => {
    it('should schedule refresh before token expiration', () => {
      const listener = vi.fn();
      tokenManager.subscribe(listener);

      // Create session expiring in 10 minutes
      const now = Math.floor(Date.now() / 1000);
      const session = createMockSession({
        expires_at: now + 10 * 60,
        expires_in: 10 * 60,
      });
      tokenManager.setSession(session);

      // Advance time by 5 minutes (refresh should trigger)
      vi.advanceTimersByTime(5 * 60 * 1000 + 100);

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'token_expired',
        })
      );
    });

    it('should clear previous timer when setting new session', () => {
      const listener = vi.fn();
      tokenManager.subscribe(listener);

      // First session expires in 10 minutes
      const now = Math.floor(Date.now() / 1000);
      const session1 = createMockSession({
        expires_at: now + 10 * 60,
        expires_in: 10 * 60,
      });
      tokenManager.setSession(session1);

      // Second session expires in 20 minutes
      const session2 = createMockSession({
        expires_at: now + 20 * 60,
        expires_in: 20 * 60,
      });
      tokenManager.setSession(session2);

      // Advance to 5 minutes (would trigger first session but shouldn't)
      vi.advanceTimersByTime(5 * 60 * 1000 + 100);

      // Should not have emitted token_expired for first session
      const expiredCalls = listener.mock.calls.filter(
        call => call[0].type === 'token_expired'
      );
      expect(expiredCalls).toHaveLength(0);

      // Advance to 15 minutes (triggers second session)
      vi.advanceTimersByTime(10 * 60 * 1000);

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'token_expired',
        })
      );
    });
  });

  // ============================================================================
  // Auth Fetch Integration
  // ============================================================================

  describe('Auth Fetch Integration', () => {
    it('should use valid token for API calls', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      const { fetch: authFetch } = createAuthenticatedFetch(
        mockSupabase as unknown as Parameters<typeof createAuthenticatedFetch>[0],
        tokenManager
      );

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true }),
        headers: new Headers(),
      });

      await authFetch('/api/test');

      const call = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0];
      const headers = call[1]?.headers as Headers;
      expect(headers.get('Authorization')).toBe(`Bearer ${session.access_token}`);
    });

    it('should refresh token before API call if expiring', async () => {
      const expiringSession = createExpiringSoonSession();
      mockSupabase._setSession(expiringSession);
      tokenManager.setSession(expiringSession);

      const { fetch: authFetch, getValidToken } = createAuthenticatedFetch(
        mockSupabase as unknown as Parameters<typeof createAuthenticatedFetch>[0],
        tokenManager
      );

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true }),
        headers: new Headers(),
      });

      // Token should be refreshed before use
      const token = await getValidToken();
      expect(token).not.toBe(expiringSession.access_token);
    });

    it('should retry failed requests after token refresh', async () => {
      const session = createExpiringSoonSession();
      mockSupabase._setSession(session);
      tokenManager.setSession(session);

      const { fetch: authFetch } = createAuthenticatedFetch(
        mockSupabase as unknown as Parameters<typeof createAuthenticatedFetch>[0],
        tokenManager
      );

      // First call returns 401, second succeeds
      global.fetch = vi.fn()
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ message: 'Unauthorized' }),
          headers: new Headers({ 'content-type': 'application/json' }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ success: true }),
          headers: new Headers({ 'content-type': 'application/json' }),
        });

      const result = await authFetch('/api/test');

      // Should have retried and succeeded
      expect(result.ok).toBe(true);
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });

  // ============================================================================
  // Singleton Pattern
  // ============================================================================

  describe('Singleton Pattern', () => {
    it('should return same instance on client side', () => {
      // Simulate client-side
      const originalWindow = global.window;
      global.window = {} as Window & typeof globalThis;

      clearClientTokenManager();

      const manager1 = getClientTokenManager();
      const manager2 = getClientTokenManager();

      expect(manager1).toBe(manager2);

      global.window = originalWindow;
      clearClientTokenManager();
    });

    it('should return new instance on server side', () => {
      // Simulate server-side (no window)
      const originalWindow = global.window;
      // @ts-expect-error - simulating server-side
      global.window = undefined;

      const manager1 = getClientTokenManager();
      const manager2 = getClientTokenManager();

      expect(manager1).not.toBe(manager2);

      global.window = originalWindow;
    });
  });
});
