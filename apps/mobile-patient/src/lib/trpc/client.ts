import { createTRPCProxyClient, httpBatchLink } from '@trpc/client'
import { getValidAccessToken } from '../auth/token'

function resolveTrpcBaseUrl(): string {
  const explicitTrpcUrl = process.env.EXPO_PUBLIC_TRPC_URL
  if (explicitTrpcUrl && explicitTrpcUrl.length > 0) {
    return explicitTrpcUrl
  }

  const legacyMobileApiUrl = process.env.EXPO_PUBLIC_API_URL
  if (legacyMobileApiUrl && legacyMobileApiUrl.length > 0) {
    return legacyMobileApiUrl.replace(/\/api\/v1\/mobile\/?$/, '')
  }

  return 'http://localhost:3000'
}

export const mobilePatientTrpcClient: any = createTRPCProxyClient<any>({
  links: [
    httpBatchLink({
      url: `${resolveTrpcBaseUrl()}/api/trpc`,
      async headers() {
        try {
          const token = await getValidAccessToken()
          if (!token) {
            return {}
          }

          return {
            authorization: `Bearer ${token}`,
          }
        } catch {
          return {}
        }
      },
    }),
  ],
})
