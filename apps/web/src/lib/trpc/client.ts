import { createTRPCProxyClient, httpBatchLink } from '@trpc/client'
import type { AppRouter } from '@/server/trpc/router'

function resolveBaseUrl(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin
  }

  return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
}

let trpcClient: ReturnType<typeof createTRPCProxyClient<AppRouter>> | null = null

export function getWebTrpcClient() {
  if (!trpcClient) {
    trpcClient = createTRPCProxyClient<AppRouter>({
      links: [
        httpBatchLink({
          url: `${resolveBaseUrl()}/api/trpc`,
        }),
      ],
    })
  }

  return trpcClient
}
