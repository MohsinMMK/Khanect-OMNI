/**
 * Token Manager Tests
 * 
 * Unit tests for the TokenManager class covering:
 * - Token lifecycle management
 * - Event notifications
 * - Request queueing during refresh
 * - Expiration detection
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TokenManager, getClientTokenManager, clearClientTokenManager } from '@/lib/auth/token-manager';
import type { Session } from '@supabase/supabase-js';

// Mock session factory
function createMockSession(overrides: Partial<Session> = {}): Session {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: 'test-access-token',
    refresh_token: 'test-refresh-token',
    expires_at: now + 3600, // 1 hour from now
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: 'test-user-id',
      email: 'test@example.com',
      app_metadata: {},
      user_metadata: {},
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    },
    ...overrides,
  } as Session;
}

describe('TokenManager', () => {
  let tokenManager: TokenManager;

  beforeEach(() => {
    tokenManager = new TokenManager();
    vi.useFakeTimers();
  });

  afterEach(() => {
    tokenManager.destroy();
    vi.useRealTimers();
  });

  describe('Initialization', () => {
    it('should initialize with null session', () => {
      expect(tokenManager.getSession()).toBeNull();
      expect(tokenManager.getAccessToken()).toBeNull();
      expect(tokenManager.getRefreshToken()).toBeNull();
    });

    it('should initialize with provided session', () => {
      const session = createMockSession();
      const manager = new TokenManager(session);
      
      expect(manager.getSession()).toEqual(session);
      expect(manager.getAccessToken()).toBe(session.access_token);
      expect(manager.getRefreshToken()).toBe(session.refresh_token);
      
      manager.destroy();
    });
  });

  describe('Session Management', () => {
    it('should set session and update tokens', () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      expect(tokenManager.getSession()).toEqual(session);
      expect(tokenManager.getAccessToken()).toBe(session.access_token);
      expect(tokenManager.getRefreshToken()).toBe(session.refresh_token);
    });

    it('should clear session', () => {
      const session = createMockSession();
      tokenManager.setSession(session);
      tokenManager.clearSession();

      expect(tokenManager.getSession()).toBeNull();
      expect(tokenManager.getAccessToken()).toBeNull();
    });

    it('should update tokens while preserving session data', () => {
      const session = createMockSession({ user: { id: 'user-1', email: 'user@example.com' } as Session['user'] });
      tokenManager.setSession(session);

      const newAccessToken = 'new-access-token';
      const newRefreshToken = 'new-refresh-token';
      const newExpiresAt = Math.floor(Date.now() / 1000) + 7200;

      tokenManager.updateTokens(newAccessToken, newRefreshToken, newExpiresAt);

      expect(tokenManager.getAccessToken()).toBe(newAccessToken);
      expect(tokenManager.getRefreshToken()).toBe(newRefreshToken);
      expect(tokenManager.getSession()?.expires_at).toBe(newExpiresAt);
      expect(tokenManager.getSession()?.user.id).toBe('user-1'); // User data preserved
    });

    it('should throw when updating tokens without session', () => {
      expect(() => {
        tokenManager.updateTokens('token', 'refresh', 1234567890);
      }).toThrow('Cannot update tokens: no active session');
    });
  });

  describe('Token Expiration', () => {
    it('should detect expiring token with default buffer', () => {
      // Token expiring in 4 minutes (within 5 minute buffer)
      const expiresAt = Math.floor(Date.now() / 1000) + 4 * 60;
      const session = createMockSession({ expires_at: expiresAt });
      tokenManager.setSession(session);

      expect(tokenManager.isTokenExpiringSoon()).toBe(true);
    });

    it('should not flag token as expiring when outside buffer', () => {
      // Token expiring in 10 minutes (outside 5 minute buffer)
      const expiresAt = Math.floor(Date.now() / 1000) + 10 * 60;
      const session = createMockSession({ expires_at: expiresAt });
      tokenManager.setSession(session);

      expect(tokenManager.isTokenExpiringSoon()).toBe(false);
    });

    it('should use custom buffer for expiration check', () => {
      // Token expiring in 15 minutes
      const expiresAt = Math.floor(Date.now() / 1000) + 15 * 60;
      const session = createMockSession({ expires_at: expiresAt });
      tokenManager.setSession(session);

      expect(tokenManager.isTokenExpiringSoon(10 * 60 * 1000)).toBe(false); // 10 min buffer
      expect(tokenManager.isTokenExpiringSoon(20 * 60 * 1000)).toBe(true);  // 20 min buffer
    });

    it('should treat missing expires_at as expired', () => {
      const session = createMockSession({ expires_at: undefined });
      tokenManager.setSession(session);

      expect(tokenManager.isTokenExpiringSoon()).toBe(true);
    });
  });

  describe('Event Notifications', () => {
    it('should emit token_refreshed event on session set', () => {
      const listener = vi.fn();
      tokenManager.subscribe(listener);

      const session = createMockSession();
      tokenManager.setSession(session);

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'token_refreshed',
          session,
        })
      );
    });

    it('should emit session_cleared event on clear', () => {
      const listener = vi.fn();
      tokenManager.setSession(createMockSession());
      tokenManager.subscribe(listener);

      tokenManager.clearSession();

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'session_cleared',
          session: null,
        })
      );
    });

    it('should emit refresh_failed event on refresh failure', () => {
      const listener = vi.fn();
      tokenManager.setSession(createMockSession());
      tokenManager.subscribe(listener);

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

    it('should support unsubscribing from events', () => {
      const listener = vi.fn();
      const unsubscribe = tokenManager.subscribe(listener);

      unsubscribe();

      tokenManager.setSession(createMockSession());
      expect(listener).not.toHaveBeenCalled();
    });

    it('should handle listener errors gracefully', () => {
      const errorListener = vi.fn(() => { throw new Error('Listener error'); });
      const goodListener = vi.fn();
      
      tokenManager.subscribe(errorListener);
      tokenManager.subscribe(goodListener);

      // Should not throw
      expect(() => {
        tokenManager.setSession(createMockSession());
      }).not.toThrow();

      expect(goodListener).toHaveBeenCalled();
    });
  });

  describe('Request Queueing', () => {
    it('should return valid token immediately when available', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      const token = await tokenManager.getValidToken();
      expect(token).toBe(session.access_token);
    });

    it('should return null when token needs refresh', async () => {
      const expiresAt = Math.floor(Date.now() / 1000) + 2 * 60; // Expiring soon
      const session = createMockSession({ expires_at: expiresAt });
      tokenManager.setSession(session);

      const token = await tokenManager.getValidToken();
      expect(token).toBeNull();
    });

    it('should track refresh state', () => {
      expect(tokenManager.isRefreshing()).toBe(false);
      
      tokenManager.beginRefresh();
      expect(tokenManager.isRefreshing()).toBe(true);

      tokenManager.completeRefresh(createMockSession());
      expect(tokenManager.isRefreshing()).toBe(false);
    });

    it('should resolve queued requests after successful refresh', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      // Start refresh
      tokenManager.beginRefresh();

      // Queue requests
      const promise1 = tokenManager.getValidToken();
      const promise2 = tokenManager.getValidToken();

      // Complete refresh
      const newSession = createMockSession({ access_token: 'new-token' });
      tokenManager.completeRefresh(newSession);

      const [token1, token2] = await Promise.all([promise1, promise2]);
      expect(token1).toBe('new-token');
      expect(token2).toBe('new-token');
    });

    it('should reject queued requests on refresh failure', async () => {
      const session = createMockSession();
      tokenManager.setSession(session);

      // Start refresh
      tokenManager.beginRefresh();

      // Queue request
      const promise = tokenManager.getValidToken();

      // Fail refresh
      const error = new Error('Refresh failed');
      tokenManager.failRefresh(error, false);

      await expect(promise).rejects.toThrow('Refresh failed');
    });
  });

  describe('Auto-refresh Scheduling', () => {
    it('should schedule refresh before token expires', () => {
      const listener = vi.fn();
      tokenManager.subscribe(listener);

      // Token expires in 10 minutes
      const expiresAt = Math.floor(Date.now() / 1000) + 10 * 60;
      const session = createMockSession({ expires_at: expiresAt });
      
      tokenManager.setSession(session);

      // Should emit token_expired after 5 minutes (10 min - 5 min buffer)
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
      const session1 = createMockSession({ 
        expires_at: Math.floor(Date.now() / 1000) + 10 * 60 
      });
      tokenManager.setSession(session1);

      // Second session expires in 20 minutes
      const session2 = createMockSession({ 
        expires_at: Math.floor(Date.now() / 1000) + 20 * 60 
      });
      tokenManager.setSession(session2);

      // Advance to 5 minutes (would trigger first session)
      vi.advanceTimersByTime(5 * 60 * 1000 + 100);

      // Should not emit (first timer cleared)
      expect(listener).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: 'token_expired' })
      );

      // Advance to 15 minutes (triggers second session)
      vi.advanceTimersByTime(10 * 60 * 1000);

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'token_expired' })
      );
    });
  });

  describe('Singleton Pattern', () => {
    it('should create singleton on client side', () => {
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

    it('should create new instance on server side', () => {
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
