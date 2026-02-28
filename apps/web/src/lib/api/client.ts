/**
 * API Client Core
 * 
 * Base API client with automatic authentication, token refresh,
 * and error handling. Provides the foundation for domain-specific
 * API clients generated from OpenAPI contracts.
 * 
 * @module lib/api/client
 */

import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { TokenManager, getClientTokenManager } from '@/lib/auth/token-manager';
import type { ApiError, ApiResponse, ApiResponseMeta, PaginationParams } from './types';

// Re-export types for convenience
export type { ApiError, ApiResponse, ApiResponseMeta };

/** HTTP methods supported by the API */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** API request configuration options */
export interface ApiRequestConfig {
  /** Query parameters */
  params?: Record<string, string | number | boolean | undefined | null | string[]>;
  /** Request body */
  body?: unknown;
  /** Additional headers */
  headers?: HeadersInit;
  /** Skip authentication */
  skipAuth?: boolean;
  /** Number of retries on failure */
  retries?: number;
  /** Delay between retries in ms */
  retryDelay?: number;
}

/** API Client interface */
export interface ApiClient {
  /** Make a GET request */
  get<T>(path: string, config?: Omit<ApiRequestConfig, 'body'>): Promise<ApiResponse<T>>;
  /** Make a POST request */
  post<T>(path: string, body: unknown, config?: Omit<ApiRequestConfig, 'body'>): Promise<ApiResponse<T>>;
  /** Make a PUT request */
  put<T>(path: string, body: unknown, config?: Omit<ApiRequestConfig, 'body'>): Promise<ApiResponse<T>>;
  /** Make a PATCH request */
  patch<T>(path: string, body: unknown, config?: Omit<ApiRequestConfig, 'body'>): Promise<ApiResponse<T>>;
  /** Make a DELETE request */
  delete<T>(path: string, config?: ApiRequestConfig): Promise<ApiResponse<T>>;
  /** Make a request with any HTTP method */
  request<T>(method: HttpMethod, path: string, config?: ApiRequestConfig): Promise<ApiResponse<T>>;
  /** Get the current access token */
  getAccessToken(): string | null;
  /** Get the token manager instance */
  getTokenManager(): TokenManager;
  /** Refresh the access token */
  refreshToken(): Promise<string | null>;
}

/** Custom error class for API errors */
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

// Configuration
const DEFAULT_RETRY_COUNT = 0;
const RETRY_DELAY_MS = 1000;
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

/**
 * Build URL with query parameters
 */
function buildUrl(path: string, params?: Record<string, string | number | boolean | undefined | null | string[]>): string {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    const absoluteUrl = new URL(path);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach(v => absoluteUrl.searchParams.append(key, String(v)));
          } else {
            absoluteUrl.searchParams.set(key, String(value));
          }
        }
      });
    }

    return absoluteUrl.toString();
  }

  // Ensure path starts with /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const basePath = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
  const fullPath =
    normalizedPath === basePath || normalizedPath.startsWith(`${basePath}/`)
      ? normalizedPath
      : `${basePath}${normalizedPath}`;
  const windowOrigin = typeof window !== 'undefined' ? window.location?.origin : undefined;
  const baseOrigin =
    windowOrigin && windowOrigin !== 'null'
      ? windowOrigin
      : process.env.NEXT_PUBLIC_APP_URL || 'http://localhost';
  const url = new URL(fullPath, baseOrigin);
  
  // Add query parameters
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => url.searchParams.append(key, String(v)));
        } else {
          url.searchParams.set(key, String(value));
        }
      }
    });
  }
  
  // Return just the path and query for relative URLs
  return `${url.pathname}${url.search}`;
}

/**
 * Parse response body with graceful fallback for incomplete content-type headers.
 */
async function parseResponseData<T>(response: Response): Promise<T | null> {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type')?.toLowerCase();

  if (contentType?.includes('application/json')) {
    return await response.json() as T;
  }

  if (contentType?.includes('application/pdf') ||
      contentType?.includes('text/csv') ||
      contentType?.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
    return await response.blob() as unknown as T;
  }

  // Some APIs/tests omit content-type but still return JSON.
  if (!contentType && typeof response.json === 'function') {
    try {
      return await response.json() as T;
    } catch {
      // Fall through to text parsing.
    }
  }

  if (typeof response.text === 'function') {
    const text = await response.text();
    try {
      return JSON.parse(text) as T;
    } catch {
      return text as unknown as T;
    }
  }

  return null;
}

/**
 * Parse API error from response
 */
async function parseError(response: Response): Promise<ApiError> {
  try {
    const data = await response.json();
    return {
      code: data.code || getErrorCode(response.status),
      message: data.message || response.statusText,
      details: data.details,
    };
  } catch {
    return {
      code: getErrorCode(response.status),
      message: response.statusText || 'Unknown error',
    };
  }
}

/**
 * Get error code from HTTP status
 */
function getErrorCode(status: number): string {
  const codes: Record<number, string> = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    422: 'VALIDATION_ERROR',
    500: 'INTERNAL_ERROR',
  };
  return codes[status] || 'UNKNOWN_ERROR';
}

/**
 * Create a client-side API client with automatic authentication
 * 
 * @param supabase - Supabase client instance
 * @param tokenManager - Optional token manager instance
 * @returns API client instance
 * 
 * @example
 * ```typescript
 * const supabase = createClient();
 * const api = createApiClient(supabase);
 * 
 * const { data, error } = await api.get('/patients');
 * ```
 */
export function createApiClient(
  supabase: SupabaseClient,
  tokenManager: TokenManager = getClientTokenManager()
): ApiClient {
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
    tokenManager.beginRefresh();

    refreshPromise = supabase.auth.refreshSession()
      .then(({ data: { session }, error }) => {
        if (error || !session) {
          throw error || new Error('Failed to refresh session');
        }
        tokenManager.completeRefresh(session);
        return session;
      })
      .catch((error) => {
        const shouldClear = true;
        tokenManager.failRefresh(
          error instanceof Error ? error : new Error(String(error)),
          shouldClear
        );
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
    const token = tokenManager.getAccessToken();
    
    if (token && !tokenManager.isTokenExpiringSoon()) {
      return token;
    }

    const session = await performRefresh();
    return session?.access_token ?? null;
  }

  /**
   * Handle 401 response - redirect to login
   */
  function handleUnauthorized(): void {
    if (typeof window === 'undefined') return;
    
    // Don't redirect if already on login page
    if (window.location.pathname === '/login') return;
    
    // Store current path for post-login redirect
    const currentPath = window.location.pathname + window.location.search;
    sessionStorage.setItem('auth_redirect', currentPath);
    
    // Redirect to login
    window.location.href = '/login';
  }

  /**
   * Execute API request
   */
  async function executeRequest<T>(
    method: HttpMethod,
    path: string,
    config: ApiRequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const {
      params,
      body,
      headers: customHeaders,
      skipAuth = false,
      retries = DEFAULT_RETRY_COUNT,
      retryDelay = RETRY_DELAY_MS,
    } = config;

    const url = buildUrl(path, params);
    const headers = new Headers(customHeaders);

    // Add auth header if not skipped
    if (!skipAuth) {
      const token = await getValidToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    // Set content type for JSON body
    if (body && !(body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const requestInit: RequestInit = {
      method,
      headers,
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    };

    let lastError: Error | null = null;
    let attemptCount = 0;
    let refreshedOn401 = false;

    while (attemptCount <= retries) {
      try {
        const response = await fetch(url, requestInit);

        // Handle 401 - attempt one token refresh and retry
        if (response.status === 401 && !skipAuth && !refreshedOn401) {
          refreshedOn401 = true;
          const refreshed = await performRefresh();
          
          if (!refreshed) {
            handleUnauthorized();
            return {
              data: null,
              error: {
                code: 'UNAUTHORIZED',
                message: 'Session expired. Please sign in again.',
              },
              meta: { status: 401, timestamp: Date.now() },
            };
          }
          
          // Update authorization header with new token
          headers.set('Authorization', `Bearer ${refreshed.access_token}`);
          requestInit.headers = headers;
          continue;
        }

        // Handle 401 on final attempt
        if (response.status === 401) {
          handleUnauthorized();
        }

        // Parse response body
        const data = await parseResponseData<T>(response);

        // Build response meta
        const meta: ApiResponseMeta = {
          status: response.status,
          timestamp: Date.now(),
          requestId: response.headers.get('x-request-id') || undefined,
        };

        // Handle non-OK responses
        if (!response.ok) {
          const error = await parseError(response);
          return { data: null, error, meta };
        }

        return { data, error: null, meta };

      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (lastError instanceof AuthFetchError) {
          return {
            data: null,
            error: {
              code: getErrorCode(lastError.status),
              message: lastError.message || 'Authentication failed',
            },
            meta: { status: lastError.status, timestamp: Date.now() },
          };
        }

        attemptCount++;
        
        if (attemptCount <= retries) {
          if (retryDelay > 0) {
            await new Promise(resolve => setTimeout(resolve, retryDelay));
          } else {
            await Promise.resolve();
          }
        }
      }
    }

    // All retries exhausted
    return {
      data: null,
      error: {
        code: 'NETWORK_ERROR',
        message: lastError?.message || 'Network error occurred',
      },
      meta: { status: 0, timestamp: Date.now() },
    };
  }

  return {
    get<T>(path: string, config?: Omit<ApiRequestConfig, 'body'>) {
      return executeRequest<T>('GET', path, config);
    },

    post<T>(path: string, body: unknown, config?: Omit<ApiRequestConfig, 'body'>) {
      return executeRequest<T>('POST', path, { ...config, body });
    },

    put<T>(path: string, body: unknown, config?: Omit<ApiRequestConfig, 'body'>) {
      return executeRequest<T>('PUT', path, { ...config, body });
    },

    patch<T>(path: string, body: unknown, config?: Omit<ApiRequestConfig, 'body'>) {
      return executeRequest<T>('PATCH', path, { ...config, body });
    },

    delete<T>(path: string, config?: ApiRequestConfig) {
      return executeRequest<T>('DELETE', path, config);
    },

    request<T>(method: HttpMethod, path: string, config?: ApiRequestConfig) {
      return executeRequest<T>(method, path, config);
    },

    getAccessToken() {
      return tokenManager.getAccessToken();
    },

    getTokenManager() {
      return tokenManager;
    },

    async refreshToken() {
      const session = await performRefresh();
      return session?.access_token ?? null;
    },
  };
}

/**
 * Create a server-side API client using Supabase session
 * 
 * @param session - Supabase session object
 * @returns Server API client instance
 * 
 * @example
 * ```typescript
 * const session = await getSession();
 * const api = createServerApiClient(session);
 * 
 * const { data, error } = await api.get('/patients');
 * ```
 */
export function createServerApiClient(session: Session | null): ApiClient {
  const token = session?.access_token ?? null;

  async function executeRequest<T>(
    method: HttpMethod,
    path: string,
    config: ApiRequestConfig = {}
  ): Promise<ApiResponse<T>> {
    const { params, body, headers: customHeaders } = config;

    const url = buildUrl(path, params);
    const headers = new Headers(customHeaders);

    // Add auth header on server
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    // Set content type for JSON body
    if (body && !(body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
      });

      // Parse response body
      const data = await parseResponseData<T>(response);

      // Build response meta
      const meta: ApiResponseMeta = {
        status: response.status,
        timestamp: Date.now(),
        requestId: response.headers.get('x-request-id') || undefined,
      };

      // Handle non-OK responses
      if (!response.ok) {
        const error = await parseError(response);
        return { data: null, error, meta };
      }

      return { data, error: null, meta };

    } catch (error) {
      const message = error instanceof Error ? error.message : 'Network error occurred';
      return {
        data: null,
        error: { code: 'NETWORK_ERROR', message },
        meta: { status: 0, timestamp: Date.now() },
      };
    }
  }

  return {
    get<T>(path: string, config?: Omit<ApiRequestConfig, 'body'>) {
      return executeRequest<T>('GET', path, config);
    },

    post<T>(path: string, body: unknown, config?: Omit<ApiRequestConfig, 'body'>) {
      return executeRequest<T>('POST', path, { ...config, body });
    },

    put<T>(path: string, body: unknown, config?: Omit<ApiRequestConfig, 'body'>) {
      return executeRequest<T>('PUT', path, { ...config, body });
    },

    patch<T>(path: string, body: unknown, config?: Omit<ApiRequestConfig, 'body'>) {
      return executeRequest<T>('PATCH', path, { ...config, body });
    },

    delete<T>(path: string, config?: ApiRequestConfig) {
      return executeRequest<T>('DELETE', path, config);
    },

    request<T>(method: HttpMethod, path: string, config?: ApiRequestConfig) {
      return executeRequest<T>(method, path, config);
    },

    getAccessToken() {
      return token;
    },

    getTokenManager() {
      throw new Error('Token manager not available on server');
    },

    async refreshToken() {
      throw new Error('Token refresh not available on server');
    },
  };
}

// ============================================================================
// Legacy API Functions (for backward compatibility during migration)
// ============================================================================

/**
 * Legacy API error interface
 * @deprecated Use ApiError from types.ts instead
 */
export interface LegacyApiError extends Error {
  status: number;
  data: unknown;
}

/**
 * Check if error is an API error
 * @deprecated Use error handling from new client instead
 */
export function isApiError(error: unknown): error is LegacyApiError {
  return error instanceof Error && 'status' in error;
}

/**
 * Make an authenticated API request
 * @deprecated Use createApiClient instead
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, { ...options, headers });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const apiError = new Error(error.message || `API Error: ${response.status}`) as LegacyApiError;
    apiError.status = response.status;
    apiError.data = error;
    throw apiError;
  }

  const contentType = response.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    return null as T;
  }

  return response.json();
}

/**
 * GET request
 * @deprecated Use createApiClient().get() instead
 */
export function apiGet<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  return apiRequest<T>(endpoint, { ...options, method: 'GET' });
}

/**
 * POST request
 * @deprecated Use createApiClient().post() instead
 */
export function apiPost<T>(
  endpoint: string,
  data: unknown,
  options: RequestInit = {}
): Promise<T> {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * PUT request
 * @deprecated Use createApiClient().put() instead
 */
export function apiPut<T>(
  endpoint: string,
  data: unknown,
  options: RequestInit = {}
): Promise<T> {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

/**
 * PATCH request
 * @deprecated Use createApiClient().patch() instead
 */
export function apiPatch<T>(
  endpoint: string,
  data: unknown,
  options: RequestInit = {}
): Promise<T> {
  return apiRequest<T>(endpoint, {
    ...options,
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

/**
 * DELETE request
 * @deprecated Use createApiClient().delete() instead
 */
export function apiDelete<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  return apiRequest<T>(endpoint, { ...options, method: 'DELETE' });
}

/**
 * Legacy patients API
 * @deprecated Use createPatientsApi() instead
 */
export const patientsApi = {
  list: () => apiGet<unknown[]>('/patients'),
  get: (id: string) => apiGet<unknown>(`/patients/${id}`),
  create: (data: unknown) => apiPost<unknown>('/patients', data),
  update: (id: string, data: unknown) => apiPut<unknown>(`/patients/${id}`, data),
  delete: (id: string) => apiDelete<void>(`/patients/${id}`),
};

/**
 * Legacy appointments API
 * @deprecated Use createAppointmentsApi() instead
 */
export const appointmentsApi = {
  list: () => apiGet<unknown[]>('/appointments'),
  get: (id: string) => apiGet<unknown>(`/appointments/${id}`),
  create: (data: unknown) => apiPost<unknown>('/appointments', data),
  update: (id: string, data: unknown) => apiPatch<unknown>(`/appointments/${id}`, data),
  cancel: (id: string) => apiPatch<unknown>(`/appointments/${id}/cancel`, {}),
};

/**
 * Legacy billing API
 * @deprecated Use createBillingApi() instead
 */
export const billingApi = {
  listInvoices: () => apiGet<unknown[]>('/billing/invoices'),
  getInvoice: (id: string) => apiGet<unknown>(`/billing/invoices/${id}`),
  createInvoice: (data: unknown) => apiPost<unknown>('/billing/invoices', data),
};
