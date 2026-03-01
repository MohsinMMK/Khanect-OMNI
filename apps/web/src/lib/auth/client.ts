/**
 * Auth-Aware API Client - Phase 22 Integration
 * 
 * Provides a typed HTTP client that:
 * - Automatically injects JWT tokens from Supabase session
 * - Handles token refresh on 401 responses with automatic retry
 * - Queues concurrent requests during token refresh
 * - Integrates with Phase 11 backend auth middleware
 * - Provides typed request/response handling
 * 
 * Security Features:
 * - In-memory token storage (never localStorage)
 * - Automatic token refresh before expiry
 * - Secure header injection
 * - CSRF protection for state-changing requests
 * 
 * @module lib/auth/client
 */

import type { Session, SupabaseClient } from '@supabase/supabase-js';
import {
  createAuthHeaders,
  createFullAuthHeaders,
  createAuthContext,
  isTokenExpiringSoon,
  shouldRefreshToken,
  TOKEN_REFRESH_BUFFER_MS,
  type AuthContext,
  type JWTClaims,
} from './jwt';
import { getClientTokenManager, TokenManager, type TokenEvent } from './token-manager';

// ============================================================================
// Types
// ============================================================================

/**
 * API client configuration
 */
export interface ApiClientConfig {
  baseUrl: string;
  supabase: SupabaseClient;
  tokenManager?: TokenManager;
  defaultHeaders?: Record<string, string>;
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
}

/**
 * Request options extending fetch RequestInit
 */
export interface ApiRequestOptions extends Omit<RequestInit, 'headers'> {
  /** Skip authentication for this request */
  skipAuth?: boolean;
  /** Custom headers */
  headers?: Record<string, string>;
  /** Request timeout in ms */
  timeoutMs?: number;
  /** Number of retries on failure */
  retries?: number;
  /** Delay between retries in ms */
  retryDelayMs?: number;
  /** Retry condition function */
  shouldRetry?: (error: Error, attempt: number) => boolean;
  /** Transform request before sending */
  transformRequest?: (body: unknown) => unknown;
}

/**
 * API response wrapper
 */
export interface ApiResponse<T = unknown> {
  data: T | null;
  error: ApiError | null;
  status: number;
  ok: boolean;
  headers: Headers;
  requestId?: string;
}

/**
 * API error structure
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  correlationId?: string;
  requiresRefresh?: boolean;
}

/**
 * API client instance
 */
export interface ApiClient {
  get<T>(path: string, options?: ApiRequestOptions): Promise<ApiResponse<T>>;
  post<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<ApiResponse<T>>;
  put<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<ApiResponse<T>>;
  patch<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<ApiResponse<T>>;
  delete<T>(path: string, options?: ApiRequestOptions): Promise<ApiResponse<T>>;
  request<T>(method: string, path: string, options?: ApiRequestOptions): Promise<ApiResponse<T>>;
  getAuthContext(): AuthContext | null;
  refreshToken(): Promise<boolean>;
  clearAuth(): void;
}

// ============================================================================
// Error Classes
// ============================================================================

/**
 * API client error
 */
export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly correlationId?: string,
    public readonly response?: Response
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

/**
 * Auth error - indicates token refresh needed
 */
export class AuthRequiredError extends ApiClientError {
  constructor(
    message: string = 'Authentication required',
    correlationId?: string
  ) {
    super(message, 401, 'AUTH_REQUIRED', correlationId);
    this.name = 'AuthRequiredError';
  }
}

/**
 * Token refresh error
 */
export class TokenRefreshError extends ApiClientError {
  constructor(
    message: string = 'Token refresh failed',
    correlationId?: string
  ) {
    super(message, 401, 'TOKEN_REFRESH_FAILED', correlationId);
    this.name = 'TokenRefreshError';
  }
}

/**
 * Network error
 */
export class NetworkError extends ApiClientError {
  constructor(message: string = 'Network error') {
    super(message, 0, 'NETWORK_ERROR');
    this.name = 'NetworkError';
  }
}

/**
 * Timeout error
 */
export class TimeoutError extends ApiClientError {
  constructor(message: string = 'Request timeout') {
    super(message, 0, 'TIMEOUT');
    this.name = 'TimeoutError';
  }
}

// ============================================================================
// Request ID Generation
// ============================================================================

/**
 * Generate correlation ID for request tracing
 */
function generateCorrelationId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 11)}`;
}

// ============================================================================
// API Client Implementation
// ============================================================================

class ApiClientImpl implements ApiClient {
  private config: Required<ApiClientConfig>;
  private tokenManager: TokenManager;
  private refreshPromise: Promise<Session | null> | null = null;
  private authContext: AuthContext | null = null;

  constructor(config: ApiClientConfig) {
    this.config = {
      baseUrl: config.baseUrl.replace(/\/$/, ''), // Remove trailing slash
      supabase: config.supabase,
      tokenManager: config.tokenManager || getClientTokenManager(),
      defaultHeaders: config.defaultHeaders || {},
      timeoutMs: config.timeoutMs || 30000,
      retries: config.retries || 1,
      retryDelayMs: config.retryDelayMs || 1000,
    };

    this.tokenManager = this.config.tokenManager;

    // Subscribe to token events
    this.tokenManager.subscribe((event: TokenEvent) => {
      if (event.type === 'token_refreshed' && event.session) {
        this.authContext = createAuthContext(event.session);
      } else if (event.type === 'session_cleared' || event.type === 'refresh_failed') {
        this.authContext = null;
      }
    });

    // Initialize auth context
    this.initializeAuth();
  }

  /**
   * Initialize auth context from current session
   */
  private async initializeAuth(): Promise<void> {
    const session = this.tokenManager.getSession();
    if (session) {
      this.authContext = createAuthContext(session);
    }
  }

  /**
   * Get current auth context
   */
  getAuthContext(): AuthContext | null {
    return this.authContext;
  }

  /**
   * Perform token refresh
   */
  async refreshToken(): Promise<boolean> {
    // If refresh already in progress, wait for it
    if (this.refreshPromise) {
      const session = await this.refreshPromise;
      return !!session;
    }

    this.tokenManager.beginRefresh();

    this.refreshPromise = this.config.supabase.auth.refreshSession()
      .then(({ data: { session }, error }) => {
        if (error || !session) {
          throw error || new Error('Failed to refresh session');
        }
        this.tokenManager.completeRefresh(session);
        this.authContext = createAuthContext(session);
        return session;
      })
      .catch((error) => {
        this.tokenManager.failRefresh(error instanceof Error ? error : new Error(String(error)), true);
        this.authContext = null;
        return null;
      })
      .finally(() => {
        this.refreshPromise = null;
      });

    const session = await this.refreshPromise;
    return !!session;
  }

  /**
   * Clear authentication state
   */
  clearAuth(): void {
    this.tokenManager.clearSession();
    this.authContext = null;
  }

  /**
   * Get valid access token, refreshing if necessary
   */
  private async getValidToken(): Promise<string | null> {
    const session = this.tokenManager.getSession();
    
    if (!session?.access_token) {
      return null;
    }

    // Check if token needs refresh
    if (isTokenExpiringSoon(session.access_token, TOKEN_REFRESH_BUFFER_MS)) {
      const refreshed = await this.refreshToken();
      if (!refreshed) {
        return null;
      }
      return this.tokenManager.getAccessToken();
    }

    return session.access_token;
  }

  /**
   * Build full URL from path
   */
  private buildUrl(path: string): string {
    if (path.startsWith('http')) {
      return path;
    }
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${this.config.baseUrl}${normalizedPath}`;
  }

  /**
   * Build request headers
   */
  private async buildHeaders(
    options: ApiRequestOptions,
    correlationId: string
  ): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Correlation-ID': correlationId,
      ...this.config.defaultHeaders,
      ...options.headers,
    };

    // Add auth header unless skipped
    if (!options.skipAuth) {
      const token = await this.getValidToken();
      if (token) {
        Object.assign(headers, createAuthHeaders(token));
      }
    }

    return headers;
  }

  /**
   * Execute HTTP request with retries and token refresh
   */
  private async executeRequest<T>(
    method: string,
    url: string,
    options: ApiRequestOptions,
    correlationId: string,
    attempt: number = 0
  ): Promise<ApiResponse<T>> {
    const timeoutMs = options.timeoutMs ?? this.config.timeoutMs;
    const maxRetries = options.retries ?? this.config.retries;
    const retryDelayMs = options.retryDelayMs ?? this.config.retryDelayMs;

    try {
      // Build headers with fresh token
      const headers = await this.buildHeaders(options, correlationId);

      // Prepare request body
      let body: BodyInit | undefined;
      if (options.body) {
        if (options.transformRequest) {
          body = JSON.stringify(options.transformRequest(options.body));
        } else {
          body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
        }
      }

      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      // Execute request
      const response = await fetch(url, {
        method,
        headers,
        body,
        signal: controller.signal,
        ...options,
      });

      clearTimeout(timeoutId);

      // Handle 401 - attempt token refresh and retry
      if (response.status === 401 && !options.skipAuth && attempt < maxRetries) {
        const shouldAttemptRefresh = shouldRefreshToken(response);
        
        if (shouldAttemptRefresh) {
          const refreshed = await this.refreshToken();
          
          if (refreshed) {
            // Retry with new token
            return this.executeRequest(method, url, options, correlationId, attempt + 1);
          }
        }

        // Refresh failed or not attempted
        return this.createErrorResponse<T>(
          response,
          'Authentication failed',
          'AUTH_REQUIRED',
          correlationId,
          true
        );
      }

      // Parse response
      return await this.parseResponse<T>(response, correlationId);

    } catch (error) {
      // Handle timeout
      if (error instanceof DOMException && error.name === 'AbortError') {
        return this.createErrorResponse<T>(
          null,
          'Request timeout',
          'TIMEOUT',
          correlationId
        );
      }

      // Handle network errors with retry
      const shouldRetry = options.shouldRetry 
        ? options.shouldRetry(error instanceof Error ? error : new Error(String(error)), attempt)
        : attempt < maxRetries;

      if (shouldRetry && attempt < maxRetries) {
        await this.delay(retryDelayMs * Math.pow(2, attempt)); // Exponential backoff
        return this.executeRequest(method, url, options, correlationId, attempt + 1);
      }

      return this.createErrorResponse<T>(
        null,
        error instanceof Error ? error.message : 'Network error',
        'NETWORK_ERROR',
        correlationId
      );
    }
  }

  /**
   * Parse HTTP response
   */
  private async parseResponse<T>(response: Response, correlationId: string): Promise<ApiResponse<T>> {
    const contentType = response.headers.get('content-type') || '';
    let data: T | null = null;

    if (response.status !== 204) {
      try {
        if (contentType.includes('application/json')) {
          data = await response.json() as T;
        } else {
          const text = await response.text();
          try {
            data = JSON.parse(text) as T;
          } catch {
            data = text as unknown as T;
          }
        }
      } catch {
        // Failed to parse body
      }
    }

    if (!response.ok) {
      const error = this.extractError(data, response, correlationId);
      return {
        data: null,
        error,
        status: response.status,
        ok: false,
        headers: response.headers,
        requestId: correlationId,
      };
    }

    return {
      data,
      error: null,
      status: response.status,
      ok: true,
      headers: response.headers,
      requestId: correlationId,
    };
  }

  /**
   * Extract error from response data
   */
  private extractError(
    data: unknown,
    response: Response,
    correlationId: string
  ): ApiError {
    // Check for backend error format
    if (data && typeof data === 'object') {
      const errorData = data as Record<string, unknown>;
      
      // Phase 11 backend error format: { error: { code, message } }
      if (errorData.error && typeof errorData.error === 'object') {
        const err = errorData.error as Record<string, unknown>;
        return {
          code: String(err.code || 'UNKNOWN_ERROR'),
          message: String(err.message || response.statusText),
          details: err.details as Record<string, unknown> | undefined,
          correlationId: String(err.correlation_id || correlationId),
          requiresRefresh: response.status === 401 || response.headers.get('X-Token-Expired') === 'true',
        };
      }

      // Simple error format: { message, code }
      if (errorData.message) {
        return {
          code: String(errorData.code || `HTTP_${response.status}`),
          message: String(errorData.message),
          correlationId,
          requiresRefresh: response.status === 401,
        };
      }
    }

    // Default error
    return {
      code: `HTTP_${response.status}`,
      message: response.statusText || 'Unknown error',
      correlationId,
      requiresRefresh: response.status === 401,
    };
  }

  /**
   * Create error response
   */
  private createErrorResponse<T>(
    response: Response | null,
    message: string,
    code: string,
    correlationId: string,
    requiresRefresh?: boolean
  ): ApiResponse<T> {
    return {
      data: null,
      error: {
        code,
        message,
        correlationId,
        requiresRefresh,
      },
      status: response?.status || 0,
      ok: false,
      headers: response?.headers || new Headers(),
      requestId: correlationId,
    };
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ============================================================================
  // Public HTTP Methods
  // ============================================================================

  async get<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    const correlationId = generateCorrelationId();
    const url = this.buildUrl(path);
    return this.executeRequest('GET', url, { ...options, body: undefined }, correlationId);
  }

  async post<T>(path: string, body?: unknown, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    const correlationId = generateCorrelationId();
    const url = this.buildUrl(path);
    return this.executeRequest('POST', url, { ...options, body: body as BodyInit | undefined }, correlationId);
  }

  async put<T>(path: string, body?: unknown, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    const correlationId = generateCorrelationId();
    const url = this.buildUrl(path);
    return this.executeRequest('PUT', url, { ...options, body: body as BodyInit | undefined }, correlationId);
  }

  async patch<T>(path: string, body?: unknown, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    const correlationId = generateCorrelationId();
    const url = this.buildUrl(path);
    return this.executeRequest('PATCH', url, { ...options, body: body as BodyInit | undefined }, correlationId);
  }

  async delete<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    const correlationId = generateCorrelationId();
    const url = this.buildUrl(path);
    return this.executeRequest('DELETE', url, { ...options, body: undefined }, correlationId);
  }

  async request<T>(method: string, path: string, options: ApiRequestOptions = {}): Promise<ApiResponse<T>> {
    const correlationId = generateCorrelationId();
    const url = this.buildUrl(path);
    return this.executeRequest(method.toUpperCase(), url, options, correlationId);
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create an API client instance
 * 
 * @param config - API client configuration
 * @returns Typed API client
 * 
 * @example
 * ```typescript
 * const api = createApiClient({
 *   baseUrl: process.env.NEXT_PUBLIC_API_URL,
 *   supabase,
 * });
 * 
 * const { data, error } = await api.get<User>('/api/users/me');
 * ```
 */
export function createApiClient(config: ApiClientConfig): ApiClient {
  return new ApiClientImpl(config);
}

/**
 * Create an API client from an existing Supabase client
 * Uses environment variable for base URL
 * 
 * @param supabase - Supabase client instance
 * @param baseUrl - Optional base URL (defaults to env var)
 * @returns Typed API client
 */
export function createApiClientFromSupabase(
  supabase: SupabaseClient,
  baseUrl?: string
): ApiClient {
  const apiBaseUrl = baseUrl || process.env.NEXT_PUBLIC_API_URL || '';
  
  if (!apiBaseUrl) {
    console.warn('API base URL not configured. Using relative URLs.');
  }

  return createApiClient({
    baseUrl: apiBaseUrl,
    supabase,
  });
}

// ============================================================================
// Server-Side API Client
// ============================================================================

/**
 * Create a server-side API client with a specific session
 * For use in Server Components and API routes
 * 
 * @param session - Supabase session
 * @param baseUrl - API base URL
 * @returns Server-side API client (no automatic refresh)
 */
export function createServerApiClient(
  session: Session | null,
  baseUrl: string
): Pick<ApiClient, 'get' | 'post' | 'put' | 'patch' | 'delete' | 'request'> {
  const normalizedBaseUrl = baseUrl.replace(/\/$/, '');

  async function executeServerRequest<T>(
    method: string,
    path: string,
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const correlationId = generateCorrelationId();
    const url = path.startsWith('http') ? path : `${normalizedBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Correlation-ID': correlationId,
      ...options.headers,
    };

    // Add auth header from session
    if (!options.skipAuth && session?.access_token) {
      Object.assign(headers, createAuthHeaders(session.access_token));
    }

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
        ...options,
      });

      const contentType = response.headers.get('content-type') || '';
      let data: T | null = null;

      if (response.status !== 204) {
        if (contentType.includes('application/json')) {
          data = await response.json() as T;
        } else {
          const text = await response.text();
          try {
            data = JSON.parse(text) as T;
          } catch {
            data = text as unknown as T;
          }
        }
      }

      if (!response.ok) {
        const errorData = data as Record<string, unknown> | null;
        const error: ApiError = {
          code: String(errorData?.code || `HTTP_${response.status}`),
          message: String(errorData?.message || response.statusText),
          correlationId,
        };

        return {
          data: null,
          error,
          status: response.status,
          ok: false,
          headers: response.headers,
          requestId: correlationId,
        };
      }

      return {
        data,
        error: null,
        status: response.status,
        ok: true,
        headers: response.headers,
        requestId: correlationId,
      };
    } catch (error) {
      return {
        data: null,
        error: {
          code: 'NETWORK_ERROR',
          message: error instanceof Error ? error.message : 'Network error',
          correlationId,
        },
        status: 0,
        ok: false,
        headers: new Headers(),
        requestId: correlationId,
      };
    }
  }

  return {
    get: <T>(path: string, options?: ApiRequestOptions) => 
      executeServerRequest<T>('GET', path, { ...options, body: undefined }),
    post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => 
      executeServerRequest<T>('POST', path, { ...options, body: body as BodyInit | undefined }),
    put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => 
      executeServerRequest<T>('PUT', path, { ...options, body: body as BodyInit | undefined }),
    patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => 
      executeServerRequest<T>('PATCH', path, { ...options, body: body as BodyInit | undefined }),
    delete: <T>(path: string, options?: ApiRequestOptions) => 
      executeServerRequest<T>('DELETE', path, { ...options, body: undefined }),
    request: <T>(method: string, path: string, options?: ApiRequestOptions) => 
      executeServerRequest<T>(method.toUpperCase(), path, options),
  };
}

// ============================================================================
// Re-exports
// ============================================================================

export type { AuthContext, JWTClaims };
export { createAuthHeaders, createFullAuthHeaders, createAuthContext };

// Default export
export default createApiClient;
