import { TRPCError } from '@trpc/server'
import type { TRPC_ERROR_CODE_KEY } from '@trpc/server/rpc'
import { dispatchLegacyApiRequest, type LegacyRouteKey } from '@/server/legacy-api/dispatch'

type QueryPrimitive = string | number | boolean
type QueryValue = QueryPrimitive | QueryPrimitive[] | null | undefined

export interface ForwardToLegacyApiOptions {
  route: LegacyRouteKey
  method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  headers: Headers
  params?: Record<string, string>
  query?: Record<string, QueryValue>
  body?: unknown
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') {
    return fallback
  }

  const maybeError = (payload as { error?: unknown }).error
  if (!maybeError || typeof maybeError !== 'object') {
    return fallback
  }

  const message = (maybeError as { message?: unknown }).message
  return typeof message === 'string' && message.length > 0 ? message : fallback
}

function createForwardHeaders(source: Headers, hasJsonBody: boolean): Headers {
  const target = new Headers()
  const forwardedKeys = ['authorization', 'cookie', 'x-tenant-id', 'x-user-role'] as const

  for (const key of forwardedKeys) {
    const value = source.get(key)
    if (value) {
      target.set(key, value)
    }
  }

  if (hasJsonBody) {
    target.set('content-type', 'application/json')
  }

  return target
}

export function mapHttpStatusToTrpcCode(status: number): TRPC_ERROR_CODE_KEY {
  switch (status) {
    case 400:
      return 'BAD_REQUEST'
    case 401:
      return 'UNAUTHORIZED'
    case 403:
      return 'FORBIDDEN'
    case 404:
      return 'NOT_FOUND'
    case 409:
      return 'CONFLICT'
    case 429:
      return 'TOO_MANY_REQUESTS'
    case 408:
      return 'TIMEOUT'
    default:
      return 'INTERNAL_SERVER_ERROR'
  }
}

export async function forwardToLegacyApi<TOutput = unknown>({
  route,
  method,
  headers,
  params,
  query,
  body,
}: ForwardToLegacyApiOptions): Promise<TOutput> {
  const { status, payload } = await dispatchLegacyApiRequest({
    route,
    method,
    headers: createForwardHeaders(headers, body !== undefined),
    params,
    query,
    body,
  })

  if (status < 200 || status >= 300) {
    throw new TRPCError({
      code: mapHttpStatusToTrpcCode(status),
      message: extractErrorMessage(payload, `Legacy API request failed with status ${status}`),
      cause: {
        status,
        payload,
      },
    })
  }

  return payload as TOutput
}
