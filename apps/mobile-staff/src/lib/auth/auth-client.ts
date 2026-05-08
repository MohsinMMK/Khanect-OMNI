/**
 * Authenticated API Client
 * 
 * Provides an authenticated fetch wrapper with automatic token injection,
 * refresh logic, and request queuing during token refresh.
 */

import { supabase } from '../supabase';
import {
  storeTokens,
  getAccessToken,
  getRefreshToken,
  clearTokens,
  shouldRefreshToken,
  getStoredTokens,
  type StoredTokens,
  TokenStorageError,
} from './token-storage';

// API Configuration
function requireEnv(name: string, value: string | undefined): string {
  if (value) return value;
  if (!__DEV__) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return 'http://localhost:3000/api/v1/mobile';
}

const API_BASE = requireEnv("EXPO_PUBLIC_API_URL", process.env.EXPO_PUBLIC_API_URL);

// Error types
export class AuthError extends Error {
  constructor(
    message: string,
    public readonly code: 'TOKEN_EXPIRED' | 'REFRESH_FAILED' | 'UNAUTHORIZED' | 'NETWORK_ERROR' | 'UNKNOWN',
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

// Request queue for pending requests during token refresh
interface QueuedRequest {
  resolve: (value: Response) => void;
  reject: (reason: Error) => void;
  url: string;
  options: RequestInit;
}

class AuthClient {
  private isRefreshing = false;
  private requestQueue: QueuedRequest[] = [];
  private refreshPromise: Promise<string | null> | null = null;

  /**
   * Initialize tokens from Supabase session
   */
  async initializeFromSession(): Promise<void> {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.access_token && session?.refresh_token) {
      // Calculate expiry from expires_in or default to 1 hour
      const expiresIn = (session as { expires_in?: number }).expires_in ?? 3600;
      const issuedAt = Math.floor(Date.now() / 1000);
      
      await storeTokens({
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
        issuedAt,
        expiresAt: issuedAt + expiresIn,
        tenantId: '',
      });
    }
  }

  /**
   * Get valid access token, refreshing if necessary
   */
  async getValidAccessToken(): Promise<string> {
    // Check if we need to refresh
    const needsRefresh = await shouldRefreshToken();
    
    if (needsRefresh) {
      const newToken = await this.refreshAccessToken();
      if (!newToken) {
        throw new AuthError('Session expired. Please sign in again.', 'REFRESH_FAILED', 401);
      }
      return newToken;
    }

    const token = await getAccessToken();
    if (!token) {
      throw new AuthError('Not authenticated', 'UNAUTHORIZED', 401);
    }
    return token;
  }

  /**
   * Refresh the access token
   */
  async refreshAccessToken(): Promise<string | null> {
    // If already refreshing, return the existing promise
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = this.performTokenRefresh();

    try {
      const token = await this.refreshPromise;
      return token;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  private async performTokenRefresh(): Promise<string | null> {
    try {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) {
        await this.handleUnrecoverableError();
        return null;
      }

      // Use Supabase to refresh the session
      const { data, error } = await supabase.auth.refreshSession();

      if (error || !data.session) {
        if (__DEV__) console.error('Token refresh failed:', error);
        await this.handleUnrecoverableError();
        return null;
      }

      // Store new tokens
      const expiresIn = (data.session as { expires_in?: number }).expires_in ?? 3600;
      const issuedAt = Math.floor(Date.now() / 1000);

      await storeTokens({
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token!,
        issuedAt,
        expiresAt: issuedAt + expiresIn,
        tenantId: '',
      });

      // Process queued requests
      this.processQueue(data.session.access_token);

      return data.session.access_token;
    } catch (error) {
      if (__DEV__) console.error('Token refresh error:', error);
      await this.handleUnrecoverableError();
      return null;
    }
  }

  /**
   * Make an authenticated API request
   */
  async request(path: string, options: RequestInit = {}): Promise<Response> {
    try {
      const accessToken = await this.getValidAccessToken();
      return this.executeRequest(path, options, accessToken);
    } catch (error) {
      if (error instanceof AuthError) {
        throw error;
      }
      throw new AuthError('Request failed', 'UNKNOWN');
    }
  }

  private async executeRequest(
    path: string,
    options: RequestInit,
    accessToken: string,
    isRetry = false
  ): Promise<Response> {
    const url = `${API_BASE}${path}`;
    const headers = new Headers(options.headers);
    
    headers.set('Authorization', `Bearer ${accessToken}`);
    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle 401 - token might be expired
      if (response.status === 401 && !isRetry) {
        // Queue this request and trigger refresh
        return this.handleUnauthorizedRequest(path, options);
      }

      // Handle 403 - forbidden
      if (response.status === 403) {
        throw new AuthError('Access denied', 'UNAUTHORIZED', 403);
      }

      return response;
    } catch (error) {
      if (error instanceof AuthError) {
        throw error;
      }
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new AuthError('Network error. Please check your connection.', 'NETWORK_ERROR');
      }

      throw new AuthError('Request failed', 'UNKNOWN');
    }
  }

  private async handleUnauthorizedRequest(path: string, options: RequestInit): Promise<Response> {
    return new Promise((resolve, reject) => {
      // Queue the request
      this.requestQueue.push({
        resolve,
        reject,
        url: path,
        options,
      });

      // Trigger token refresh if not already in progress
      if (!this.isRefreshing) {
        this.refreshAccessToken().then((newToken) => {
          if (!newToken) {
            // Refresh failed - reject all queued requests
            this.rejectQueue(new AuthError('Session expired', 'REFRESH_FAILED', 401));
          }
          // If successful, processQueue will be called in refreshAccessToken
        }).catch((error) => {
          this.rejectQueue(error instanceof Error ? error : new Error('Refresh failed'));
        });
      }
    });
  }

  private processQueue(newToken: string): void {
    while (this.requestQueue.length > 0) {
      const req = this.requestQueue.shift()!;
      this.executeRequest(req.url, req.options, newToken, true)
        .then(req.resolve)
        .catch(req.reject);
    }
  }

  private rejectQueue(error: Error): void {
    while (this.requestQueue.length > 0) {
      const req = this.requestQueue.shift()!;
      req.reject(error);
    }
  }

  /**
   * Handle unrecoverable auth errors by clearing tokens
   */
  private async handleUnrecoverableError(): Promise<void> {
    await clearTokens();
    this.rejectQueue(new AuthError('Session expired. Please sign in again.', 'REFRESH_FAILED', 401));
  }

  /**
   * Sign out and clear all tokens
   */
  async signOut(): Promise<void> {
    // Reject any pending requests
    this.rejectQueue(new AuthError('Signed out', 'UNAUTHORIZED', 401));
    
    // Clear stored tokens
    await clearTokens();
    
    // Sign out from Supabase
    await supabase.auth.signOut();
  }

  /**
   * Validate session on app foreground
   */
  async validateSessionOnForeground(): Promise<boolean> {
    try {
      const tokens = await getStoredTokens();
      if (!tokens) return false;

      const now = Math.floor(Date.now() / 1000);
      
      // If token is expired, try to refresh
      if (tokens.expiresAt <= now) {
        const newToken = await this.refreshAccessToken();
        return newToken !== null;
      }

      // Token is valid
      return true;
    } catch (error) {
      if (error instanceof TokenStorageError) {
        if (__DEV__) console.error('Token storage error during validation:', error);
      }
      return false;
    }
  }
}

// Export singleton instance
export const authClient = new AuthClient();

// Convenience functions
export async function authRequest(path: string, options?: RequestInit): Promise<Response> {
  return authClient.request(path, options);
}

export async function authGet(path: string): Promise<unknown> {
  const response = await authClient.request(path, { method: 'GET' });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
}

export async function authPost(path: string, body: unknown): Promise<unknown> {
  const response = await authClient.request(path, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
}

export async function authPatch(path: string, body: unknown): Promise<unknown> {
  const response = await authClient.request(path, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
}

export async function authDelete(path: string): Promise<unknown> {
  const response = await authClient.request(path, { method: 'DELETE' });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
}
