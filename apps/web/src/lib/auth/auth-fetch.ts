/**
 * Authenticated Fetch - HTTP Client with JWT Token Management
 * 
 * Provides a fetch wrapper that:
 * - Automatically injects JWT tokens into requests
 * - Handles token refresh on 401 responses
 * - Retries failed requests after successful refresh
 * - Queues concurrent requests during token refresh
 * 
 * @module lib/auth/auth-fetch
 */

import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { TokenManager, getClientTokenManager, type TokenEvent } from './token-manager';

// Configuration
const DEFAULT_RETRY_COUNT = 1;
const RETRY_DELAY_MS = 1000;

export interface AuthFetchOptions extends RequestInit {
  /** Skip authentication for this request */
  skipAuth?: boolean;
  /** Number of retries on failure (default: 1) */
  retries?: number;
  /** Delay between retries in ms (default: 1000) */
  retryDelay?: number;
  /** Custom error handler */
  onError?: (error: Error, response?: Response) => void;
}

export interface AuthFetchResult<T = unknown> {
  data: T | null;
  error: Error | null;
  status: number;
  ok: boolean;
  headers: Headers;
}

export class AuthFetchError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response?: Response,
    public readonly cause?: Error
  ) {
    super(message);
    this.name = 'AuthFetchError';
  }
}

/**
 * Create an authenticated fetch function bound to a Supabase client
 * 
 * @param supabase - Supabase client instance
 * @param tokenManager - Optional token manager instance
 * @returns Authenticated fetch function
 */
export function createAuthenticatedFetch(
  supabase: SupabaseClient,
  tokenManager?: TokenManager
) {
  const manager = tokenManager || getClientTokenManager();
  let isRefreshing = false;
  let refreshPromise: Promise<Session | null> | null = null;

  /**
   * Perform token refresh
   */
  async function performRefresh(): Promise<Session | null> {
    if (isRefreshing && refreshPromise) {
      return refreshPromise;
    }

    isRefreshing = true;
    manager.beginRefresh();

    refreshPromise = supabase.auth.refreshSession()
      .then(({ data: { session }, error }) => {
        if (error || !session) {
          throw error || new Error('Failed to refresh session');
        }
        manager.completeRefresh(session);
        return session;
      })
      .catch((error) => {
        const shouldClear = true; // Clear session on refresh failure
        manager.failRefresh(error instanceof Error ? error : new Error(String(error)), shouldClear);
        return null;
      })
      .finally(() => {
        isRefreshing = false;
        refreshPromise = null;
      });

    return refreshPromise;
  }

  /**
   * Get valid access token, refreshing if necessary
   */
  async function getValidToken(): Promise<string | null> {
    const token = manager.getAccessToken();
    
    if (token && !manager.isTokenExpiringSoon()) {
      return token;
    }

    // Token is expired or expiring, refresh it
    const session = await performRefresh();
    return session?.access_token ?? null;
  }

  /**
   * Execute authenticated fetch request
   */
  async function authFetch<T = unknown>(
    url: string,
    options: AuthFetchOptions = {}
  ): Promise<AuthFetchResult<T>> {
    const {
      skipAuth = false,
      retries = DEFAULT_RETRY_COUNT,
      retryDelay = RETRY_DELAY_MS,
      onError,
      ...fetchOptions
    } = options;

    let lastError: Error | null = null;
    let attemptCount = 0;

    while (attemptCount <= retries) {
      try {
        // Prepare headers with auth token
        const headers = new Headers(fetchOptions.headers);
        
        if (!skipAuth) {
          const token = await getValidToken();
          
          if (token) {
            headers.set('Authorization', `Bearer ${token}`);
          } else if (!skipAuth) {
            throw new AuthFetchError(
              'No valid authentication token available',
              401,
              undefined,
              new Error('Token unavailable')
            );
          }
        }

        // Set default content type for JSON requests
        if (!headers.has('Content-Type') && fetchOptions.body) {
          headers.set('Content-Type', 'application/json');
        }

        // Execute request
        const response = await fetch(url, {
          ...fetchOptions,
          headers,
        });

        // Handle 401 - attempt token refresh and retry
        if (response.status === 401 && !skipAuth && attemptCount < retries) {
          attemptCount++;
          const refreshed = await performRefresh();
          
          if (!refreshed) {
            throw new AuthFetchError(
              'Session expired. Please sign in again.',
              401,
              response,
              new Error('Token refresh failed')
            );
          }
          
          // Retry immediately with new token
          continue;
        }

        // Parse response body
        let data: T | null = null;
        const contentType = response.headers.get('content-type');
        
        if (contentType?.includes('application/json')) {
          data = await response.json() as T;
        } else if (response.status !== 204) {
          const text = await response.text();
          try {
            data = JSON.parse(text) as T;
          } catch {
            data = text as unknown as T;
          }
        }

        // Handle non-OK responses
        if (!response.ok) {
          const errorMessage = (data && typeof data === 'object' && 'message' in data)
            ? String((data as { message: unknown }).message)
            : response.statusText;
          
          throw new AuthFetchError(
            errorMessage,
            response.status,
            response
          );
        }

        return {
          data,
          error: null,
          status: response.status,
          ok: true,
          headers: response.headers,
        };

      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        if (onError) {
          onError(lastError);
        }

        // Don't retry on certain errors
        if (error instanceof AuthFetchError) {
          if (error.status === 401 || error.status === 403) {
            break;
          }
        }

        attemptCount++;
        
        if (attemptCount <= retries) {
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
      }
    }

    return {
      data: null,
      error: lastError,
      status: lastError instanceof AuthFetchError ? lastError.status : 0,
      ok: false,
      headers: new Headers(),
    };
  }

  return {
    fetch: authFetch,
    getValidToken,
    performRefresh,
    tokenManager: manager,
  };
}

/**
 * Server-side authenticated fetch using Supabase session
 * 
 * @param session - Supabase session object
 * @returns Fetch result
 */
export async function serverAuthFetch<T = unknown>(
  url: string,
  session: Session | null,
  options: AuthFetchOptions = {}
): Promise<AuthFetchResult<T>> {
  const headers = new Headers(options.headers);
  
  if (session?.access_token) {
    headers.set('Authorization', `Bearer ${session.access_token}`);
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    let data: T | null = null;
    const contentType = response.headers.get('content-type');
    
    if (contentType?.includes('application/json')) {
      data = await response.json() as T;
    } else if (response.status !== 204) {
      const text = await response.text();
      try {
        data = JSON.parse(text) as T;
      } catch {
        data = text as unknown as T;
      }
    }

    if (!response.ok) {
      const errorMessage = (data && typeof data === 'object' && 'message' in data)
        ? String((data as { message: unknown }).message)
        : response.statusText;
      
      return {
        data: null,
        error: new AuthFetchError(errorMessage, response.status, response),
        status: response.status,
        ok: false,
        headers: response.headers,
      };
    }

    return {
      data,
      error: null,
      status: response.status,
      ok: true,
      headers: response.headers,
    };

  } catch (error) {
    const fetchError = error instanceof Error ? error : new Error(String(error));
    return {
      data: null,
      error: fetchError,
      status: 0,
      ok: false,
      headers: new Headers(),
    };
  }
}

// Default export for convenience
export default createAuthenticatedFetch;
