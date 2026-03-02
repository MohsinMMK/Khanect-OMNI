/**
 * API Client Configuration
 * 
 * Configured axios/fetch client with authentication interceptors,
 * error handling, and offline support. Aligned with Auth Gateway for
 * Phase 11 (Auth Integration And JWT Gateway).
 */

import type { NetInfoState } from '@react-native-community/netinfo';
import {
  TokenError,
  getValidAccessToken,
  refreshAccessToken,
  getTenantId,
  isAuthError,
  handleUnauthorizedError,
} from '../auth/token';

// API Configuration
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1/mobile';
const CLIENT_PLATFORM = resolveClientPlatform();

// Request timeout in milliseconds
const REQUEST_TIMEOUT = 30000;

// Types
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, unknown>;
}

export interface ApiResponse<T> {
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    hasMore?: boolean;
  };
}

export interface RequestConfig {
  headers?: Record<string, string>;
  timeout?: number;
  retries?: number;
  skipAuth?: boolean;
}

// Network state
let isOnline = true;

function resolveClientPlatform(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const reactNative = require('react-native') as { Platform?: { OS?: string } };
    if (typeof reactNative?.Platform?.OS === 'string' && reactNative.Platform.OS.length > 0) {
      return reactNative.Platform.OS;
    }
  } catch {
    // Fall through to generic runtime detection.
  }

  if (typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string') {
    return 'web';
  }

  return 'node';
}

// Dynamically import NetInfo to avoid issues if not installed
let NetInfo: typeof import('@react-native-community/netinfo') | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  NetInfo = require('@react-native-community/netinfo');
  // Subscribe to network state changes
  NetInfo?.addEventListener((state: NetInfoState) => {
    isOnline = state.isConnected ?? true;
  });
} catch {
  // NetInfo not available, continue without it
  console.warn('@react-native-community/netinfo not available, network detection disabled');
}

/**
 * Build request URL
 */
function buildUrl(path: string): string {
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Build request headers with auth gateway alignment
 * Includes Authorization header and X-Tenant-ID
 */
async function buildHeaders(config?: RequestConfig): Promise<HeadersInit> {
  const headers: Record<string, string> = {
    'Accept': 'application/json',
    'X-Client-Platform': CLIENT_PLATFORM,
    'X-Client-Version': process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
    ...config?.headers,
  };

  // Add auth header unless skipped
  if (!config?.skipAuth) {
    try {
      const authHeaders = await buildAuthHeadersFromToken();
      Object.assign(headers, authHeaders);
    } catch (error) {
      // Auth error will be handled by the request
      console.warn('Failed to get auth headers:', error);
    }
  }

  // Set content type if not form data
  if (!config?.headers?.['Content-Type'] && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  return headers;
}

/**
 * Build auth headers using token module
 */
async function buildAuthHeadersFromToken(): Promise<Record<string, string>> {
  const accessToken = await getValidAccessToken();
  const tenantId = await getTenantId();
  
  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
  };

  if (tenantId) {
    headers['X-Tenant-ID'] = tenantId;
  }

  return headers;
}

/**
 * Create AbortController with timeout
 */
function createTimeoutController(timeoutMs: number): { controller: AbortController; clear: () => void } {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  return {
    controller,
    clear: () => clearTimeout(timeoutId),
  };
}

/**
 * Parse API error response
 */
async function parseError(response: Response): Promise<ApiError> {
  try {
    const data = await response.json();
    return {
      message: data.error?.message || data.message || `Request failed with status ${response.status}`,
      code: data.error?.code || data.code,
      status: response.status,
      details: data.error?.details || data.details,
    };
  } catch {
    return {
      message: `Request failed with status ${response.status}`,
      status: response.status,
    };
  }
}

/**
 * Handle auth errors consistently
 */
function handleAuthError(error: unknown): TokenError {
  if (error instanceof TokenError) {
    return error;
  }
  
  if (error instanceof Error) {
    if (error.message.includes('Network')) {
      return new TokenError('Network error. Please check your connection.', 'NETWORK_ERROR');
    }
    return new TokenError(error.message, 'UNKNOWN');
  }
  
  return new TokenError('An unexpected error occurred', 'UNKNOWN');
}

/**
 * Check network connectivity
 */
async function checkNetworkConnectivity(): Promise<boolean> {
  if (NetInfo) {
    const state = await NetInfo.fetch();
    return state.isConnected ?? true;
  }
  // Fallback: assume online if NetInfo not available
  return navigator?.onLine ?? true;
}

/**
 * Make authenticated API request
 * Handles 401 responses by refreshing token and retrying
 */
export async function apiRequest<T>(
  method: string,
  path: string,
  body?: unknown,
  config?: RequestConfig
): Promise<ApiResponse<T>> {
  // Check network connectivity
  const isConnected = await checkNetworkConnectivity();
  if (!isConnected) {
    throw new TokenError('No internet connection. Please check your network.', 'NETWORK_ERROR');
  }

  const url = buildUrl(path);
  const headers = await buildHeaders(config);
  const { controller, clear } = createTimeoutController(config?.timeout || REQUEST_TIMEOUT);

  try {
    const options: RequestInit = {
      method,
      headers,
      signal: controller.signal,
    };

    if (body && method !== 'GET') {
      options.body = body instanceof FormData ? body : JSON.stringify(body);
      // Don't set Content-Type for FormData, let browser set it with boundary
      if (body instanceof FormData) {
        delete (headers as Record<string, string>)['Content-Type'];
      }
    }

    let response = await fetch(url, options);
    clear();

    // Handle 401 - attempt token refresh and retry
    if (response.status === 401 && !config?.skipAuth) {
      const refreshed = await handleUnauthorizedError();
      if (refreshed) {
        // Retry with new token
        const newHeaders = await buildHeaders(config);
        const retryOptions: RequestInit = {
          method,
          headers: newHeaders,
        };
        if (body && method !== 'GET') {
          retryOptions.body = body instanceof FormData ? body : JSON.stringify(body);
          if (body instanceof FormData) {
            delete (newHeaders as Record<string, string>)['Content-Type'];
          }
        }
        response = await fetch(url, retryOptions);
      } else {
        throw new TokenError('Session expired. Please sign in again.', 'TOKEN_EXPIRED', 401);
      }
    }

    // Handle other auth errors
    if (response.status === 403) {
      const error = await parseError(response);
      throw new TokenError(error.message || 'Access denied', 'UNAUTHORIZED', 403);
    }

    // Handle other errors
    if (!response.ok) {
      const error = await parseError(response);
      throw new TokenError(error.message || 'Request failed', 'UNKNOWN', error.status);
    }

    // Parse response
    const data = await response.json();
    return { data };
  } catch (error) {
    clear();

    if (error instanceof TokenError) {
      throw error;
    }

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new TokenError('Request timed out. Please try again.', 'NETWORK_ERROR');
      }
      throw handleAuthError(error);
    }

    throw new TokenError('An unexpected error occurred', 'UNKNOWN');
  }
}

/**
 * HTTP method wrappers
 */
export const api = {
  get: <T>(path: string, config?: RequestConfig) => 
    apiRequest<T>('GET', path, undefined, config),
  
  post: <T>(path: string, body?: unknown, config?: RequestConfig) => 
    apiRequest<T>('POST', path, body, config),
  
  patch: <T>(path: string, body?: unknown, config?: RequestConfig) => 
    apiRequest<T>('PATCH', path, body, config),
  
  put: <T>(path: string, body?: unknown, config?: RequestConfig) => 
    apiRequest<T>('PUT', path, body, config),
  
  delete: <T>(path: string, config?: RequestConfig) => 
    apiRequest<T>('DELETE', path, undefined, config),
};

/**
 * Check API health/availability
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Get current API base URL
 */
export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

/**
 * Check if device is online
 */
export function getIsOnline(): boolean {
  return isOnline;
}

/**
 * Check if error requires authentication re-check
 */
export function requiresReAuthentication(error: unknown): boolean {
  return isAuthError(error);
}

// Re-export token functions for convenience
export {
  TokenError,
  getValidAccessToken,
  refreshAccessToken,
  getTenantId,
  isAuthError,
  handleUnauthorizedError,
} from '../auth/token';
