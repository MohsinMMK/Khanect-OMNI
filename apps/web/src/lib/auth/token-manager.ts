/**
 * Token Manager - JWT Token Lifecycle Management
 * 
 * Handles token storage, refresh scheduling, expiration tracking,
 * and secure token rotation for the Khanect Omni Health platform.
 * 
 * Features:
 * - In-memory secure token storage (no localStorage for sensitive tokens)
 * - Automatic token refresh before expiry (5-minute buffer)
 * - Request queueing during refresh to prevent race conditions
 * - Refresh token rotation support
 * - Event notifications for token state changes
 * - Background refresh for proactive token management
 * 
 * Security Notes:
 * - Access tokens are stored only in memory (never localStorage/sessionStorage)
 * - Refresh tokens are managed by Supabase Auth (httpOnly cookies)
 * - No sensitive data persisted to disk
 * 
 * @module lib/auth/token-manager
 */

import type { Session } from '@supabase/supabase-js';

// Token refresh configuration
const TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000; // 5 minutes before expiry
const TOKEN_REFRESH_RETRY_DELAY_MS = 1000;
const MAX_REFRESH_RETRIES = 3;

// Token event types
export type TokenEventType = 
  | 'token_refreshed' 
  | 'token_expired' 
  | 'refresh_failed' 
  | 'session_cleared'
  | 'refresh_started';

export interface TokenEvent {
  type: TokenEventType;
  timestamp: number;
  session?: Session | null;
  error?: Error;
}

export type TokenEventListener = (event: TokenEvent) => void;

export interface TokenState {
  session: Session | null;
  isRefreshing: boolean;
  lastRefreshAttempt: number | null;
  refreshAttempts: number;
}

/**
 * Token storage interface for potential custom implementations
 * Default implementation uses in-memory storage only
 */
export interface TokenStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * In-memory token storage implementation
 * Never persists tokens to localStorage/sessionStorage for security
 */
class InMemoryTokenStorage implements TokenStorage {
  private store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.get(key) || null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

/**
 * TokenManager handles the lifecycle of JWT tokens including:
 * - In-memory secure storage (never localStorage for tokens)
 * - Automatic refresh before expiration (5-minute buffer)
 * - Refresh token rotation
 * - Request queueing during refresh
 * - Event notifications
 * - Background refresh for proactive token management
 * 
 * @example
 * ```typescript
 * const tokenManager = new TokenManager(session);
 * 
 * // Subscribe to token events
 * const unsubscribe = tokenManager.subscribe((event) => {
 *   if (event.type === 'token_expired') {
 *     console.log('Token expired, will refresh automatically');
 *   }
 * });
 * 
 * // Get valid token (waits for refresh if needed)
 * const token = await tokenManager.getValidToken();
 * 
 * // Cleanup
 * tokenManager.destroy();
 * ```
 */
export class TokenManager {
  private state: TokenState = {
    session: null,
    isRefreshing: false,
    lastRefreshAttempt: null,
    refreshAttempts: 0,
  };

  private storage: TokenStorage;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners: Set<TokenEventListener> = new Set();
  private requestQueue: Array<{
    resolve: (token: string | null) => void;
    reject: (error: Error) => void;
  }> = [];

  /**
   * Initialize the token manager with a session
   * 
   * @param initialSession - Initial Supabase session
   * @param storage - Optional custom token storage (default: in-memory)
   */
  constructor(
    initialSession: Session | null = null,
    storage?: TokenStorage
  ) {
    this.storage = storage || new InMemoryTokenStorage();
    
    if (initialSession) {
      this.setSession(initialSession);
    }
  }

  /**
   * Get the current session
   * 
   * @returns Current session or null
   */
  getSession(): Session | null {
    return this.state.session;
  }

  /**
   * Get the current access token
   * 
   * @returns Access token or null
   */
  getAccessToken(): string | null {
    return this.state.session?.access_token ?? null;
  }

  /**
   * Get the current refresh token
   * Note: Refresh tokens are typically managed by Supabase Auth
   * 
   * @returns Refresh token or null
   */
  getRefreshToken(): string | null {
    return this.state.session?.refresh_token ?? null;
  }

  /**
   * Get token expiration timestamp in milliseconds
   * 
   * @returns Expiration timestamp or null
   */
  getTokenExpirationMs(): number | null {
    if (!this.state.session?.expires_at) {
      return null;
    }
    return this.state.session.expires_at * 1000;
  }

  /**
   * Get time until token expiry in milliseconds
   * 
   * @returns Time until expiry (0 if expired, null if no token)
   */
  getTimeUntilExpiry(): number | null {
    const expiresAt = this.getTokenExpirationMs();
    if (!expiresAt) {
      return null;
    }
    return Math.max(0, expiresAt - Date.now());
  }

  /**
   * Check if the token is expired or about to expire
   * 
   * @param bufferMs - Buffer time before expiry (default: 5 minutes)
   * @returns True if token needs refresh
   */
  isTokenExpiringSoon(bufferMs: number = TOKEN_REFRESH_BUFFER_MS): boolean {
    if (!this.state.session?.expires_at) {
      return true;
    }

    const expiresAt = this.state.session.expires_at * 1000; // Convert to ms
    return Date.now() >= expiresAt - bufferMs;
  }

  /**
   * Check if token is currently being refreshed
   * 
   * @returns True if refresh is in progress
   */
  isRefreshing(): boolean {
    return this.state.isRefreshing;
  }

  /**
   * Check if we have a valid session
   * 
   * @returns True if session exists
   */
  hasValidSession(): boolean {
    return !!this.state.session?.access_token;
  }

  /**
   * Set a new session and schedule refresh
   * 
   * @param session - Supabase session or null to clear
   */
  setSession(session: Session | null): void {
    this.clearRefreshTimer();
    this.state.session = session;
    this.state.refreshAttempts = 0;

    if (session) {
      this.scheduleRefresh(session);
      this.emitEvent({ type: 'token_refreshed', timestamp: Date.now(), session });
    } else {
      this.emitEvent({ type: 'session_cleared', timestamp: Date.now(), session: null });
    }
  }

  /**
   * Update session tokens after refresh (preserves other session data)
   * 
   * @param accessToken - New access token
   * @param refreshToken - New refresh token
   * @param expiresAt - New expiration timestamp (in seconds)
   * @throws Error if no active session
   */
  updateTokens(accessToken: string, refreshToken: string, expiresAt: number): void {
    if (!this.state.session) {
      throw new Error('Cannot update tokens: no active session');
    }

    this.state.session = {
      ...this.state.session,
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_at: expiresAt,
    };

    this.state.refreshAttempts = 0;
    this.scheduleRefresh(this.state.session);
    this.emitEvent({ 
      type: 'token_refreshed', 
      timestamp: Date.now(), 
      session: this.state.session 
    });
  }

  /**
   * Get a valid token, waiting for refresh if necessary
   * 
   * If token is valid and not expiring soon, returns immediately.
   * If refresh is in progress, queues the request.
   * If token needs refresh, returns null (caller should trigger refresh).
   * 
   * @returns Access token or null if refresh needed
   */
  async getValidToken(): Promise<string | null> {
    // If refresh is in progress, queue this request to avoid stale-token races.
    if (this.state.isRefreshing) {
      return new Promise((resolve, reject) => {
        this.requestQueue.push({ resolve, reject });
      });
    }

    // If we have a valid token, return it immediately
    if (this.state.session?.access_token && !this.isTokenExpiringSoon()) {
      return this.state.session.access_token;
    }

    // Token is expired or expiring, need to refresh
    return null;
  }

  /**
   * Begin token refresh process
   * Call this before starting a token refresh operation
   */
  async beginRefresh(): Promise<void> {
    if (this.state.isRefreshing) {
      return;
    }

    this.state.isRefreshing = true;
    this.state.lastRefreshAttempt = Date.now();
    this.state.refreshAttempts++;

    this.emitEvent({
      type: 'refresh_started',
      timestamp: Date.now(),
      session: this.state.session,
    });
  }

  /**
   * Complete token refresh successfully
   * Call this after successful token refresh
   * 
   * @param session - New session with refreshed tokens
   */
  completeRefresh(session: Session): void {
    this.state.isRefreshing = false;
    this.setSession(session);

    // Resolve all queued requests
    while (this.requestQueue.length > 0) {
      const request = this.requestQueue.shift();
      request?.resolve(session.access_token);
    }
  }

  /**
   * Fail token refresh
   * Call this when token refresh fails
   * 
   * @param error - Error that caused the failure
   * @param clearSession - Whether to clear the session (default: false)
   */
  failRefresh(error: Error, clearSession: boolean = false): void {
    this.state.isRefreshing = false;

    // Reject all queued requests
    while (this.requestQueue.length > 0) {
      const request = this.requestQueue.shift();
      request?.reject(error);
    }

    if (clearSession || this.state.refreshAttempts >= MAX_REFRESH_RETRIES) {
      this.setSession(null);
      this.emitEvent({ 
        type: 'refresh_failed', 
        timestamp: Date.now(), 
        error 
      });
    }
  }

  /**
   * Clear the current session and cancel any pending refresh
   */
  clearSession(): void {
    this.setSession(null);
  }

  /**
   * Subscribe to token events
   * 
   * @param listener - Event listener function
   * @returns Unsubscribe function
   */
  subscribe(listener: TokenEventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Schedule automatic token refresh before expiration
   * 
   * @param session - Session to schedule refresh for
   */
  private scheduleRefresh(session: Session): void {
    if (!session.expires_at) {
      return;
    }

    const expiresAt = session.expires_at * 1000;
    const refreshAt = expiresAt - TOKEN_REFRESH_BUFFER_MS;
    const delay = Math.max(0, refreshAt - Date.now());

    this.refreshTimer = setTimeout(() => {
      this.emitEvent({ 
        type: 'token_expired', 
        timestamp: Date.now(), 
        session: this.state.session 
      });
    }, delay);
  }

  /**
   * Clear the refresh timer
   */
  private clearRefreshTimer(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  /**
   * Emit an event to all listeners
   * 
   * @param event - Token event to emit
   */
  private emitEvent(event: TokenEvent): void {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch (error) {
        console.error('Token event listener failed:', error);
      }
    }
  }

  /**
   * Clean up resources and clear sensitive data
   * Call this when the token manager is no longer needed
   */
  destroy(): void {
    this.clearRefreshTimer();
    this.listeners.clear();
    this.requestQueue = [];
    this.state.session = null;
    
    if (this.storage instanceof InMemoryTokenStorage) {
      (this.storage as InMemoryTokenStorage).clear();
    }
  }
}

// Singleton instance for client-side usage
let clientTokenManager: TokenManager | null = null;

/**
 * Get or create the client-side token manager singleton
 * 
 * On client: Returns singleton instance
 * On server: Creates new instance each time
 * 
 * @param session - Optional initial session
 * @returns Token manager instance
 */
export function getClientTokenManager(session?: Session | null): TokenManager {
  if (typeof window === 'undefined') {
    // Server-side: create new instance (no singleton)
    return new TokenManager(session);
  }

  // Client-side: use singleton
  if (!clientTokenManager) {
    clientTokenManager = new TokenManager(session);
  } else if (session) {
    clientTokenManager.setSession(session);
  }

  return clientTokenManager;
}

/**
 * Clear the client token manager singleton
 * Useful for testing or sign-out scenarios
 */
export function clearClientTokenManager(): void {
  clientTokenManager?.destroy();
  clientTokenManager = null;
}

// Re-export storage implementation
export { InMemoryTokenStorage };
