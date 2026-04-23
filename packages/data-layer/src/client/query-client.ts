import { QueryClient } from '@tanstack/react-query'

export function createDataLayerQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        notifyOnChangeProps: ["data", "error", "isLoading"],
      },
    },
  })
}
