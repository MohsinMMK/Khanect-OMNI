import { createApiTrpcProxyClient, type MobileAppRouter } from '@khanect/api-client'
import { getValidAccessToken } from '../auth/token'

function resolveTrpcBaseUrl(): string {
  const explicitTrpcUrl = process.env.EXPO_PUBLIC_TRPC_URL
  if (explicitTrpcUrl && explicitTrpcUrl.length > 0) {
    return explicitTrpcUrl
  }

  if (!__DEV__) {
    throw new Error('Missing required environment variable: EXPO_PUBLIC_TRPC_URL')
  }
  return 'http://localhost:3000'
}

export const mobilePatientTrpcClient = createApiTrpcProxyClient<MobileAppRouter>({
  baseUrl: resolveTrpcBaseUrl(),
  async getAuthToken() {
    try {
      return await getValidAccessToken()
    } catch {
      return null
    }
  },
})
