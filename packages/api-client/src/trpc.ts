import { createTRPCProxyClient, httpBatchLink, loggerLink } from '@trpc/client'
import type { AnyRouter } from '@trpc/server'

export const TRPC_ENDPOINT_PATH = '/api/trpc'

export interface CreateApiTrpcClientOptions {
  baseUrl: string
  getAuthToken?: (() => Promise<string | null> | string | null) | undefined
  headers?: Record<string, string> | undefined
  enableLoggerLink?: boolean | undefined
}

export function buildTrpcUrl(baseUrl: string, endpoint: string = TRPC_ENDPOINT_PATH): string {
  return new URL(endpoint, baseUrl).toString()
}

export function createApiTrpcProxyClient<TRouter extends AnyRouter>({
  baseUrl,
  getAuthToken,
  headers,
  enableLoggerLink = false,
}: CreateApiTrpcClientOptions) {
  const links = []

  if (enableLoggerLink) {
    links.push(loggerLink())
  }

  links.push(
    httpBatchLink({
      url: buildTrpcUrl(baseUrl),
      async headers() {
        const resolvedHeaders: Record<string, string> = { ...(headers ?? {}) }
        const token = await getAuthToken?.()
        if (token) {
          resolvedHeaders.authorization = `Bearer ${token}`
        }
        return resolvedHeaders
      },
    })
  )

  return createTRPCProxyClient<TRouter>({ links })
}
