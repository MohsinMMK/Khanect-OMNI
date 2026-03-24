import type { Session } from '@supabase/supabase-js';
import { createAuthHeaders } from './jwt';
import type { ApiClient, ApiRequestOptions, ApiResponse, ApiError } from './client';
import { generateCorrelationId } from './client';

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
