import { QueryClient } from '@tanstack/react-query'

/**
 * Query result properties that trigger a re-render when they change.
 *
 * Restricting this list avoids re-renders for unused fields, but every field a
 * screen reads must be listed — otherwise the screen never sees it change.
 * Pull-to-refresh spinners bind to `isRefetching` / `isFetching`, and loading
 * states to `isPending`; omitting them left spinners stuck after a refresh.
 */
export const DATA_LAYER_NOTIFY_ON_CHANGE_PROPS = [
  'data',
  'error',
  'isLoading',
  'isPending',
  'isFetching',
  'isRefetching',
] as const

export function createDataLayerQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        notifyOnChangeProps: [...DATA_LAYER_NOTIFY_ON_CHANGE_PROPS],
      },
    },
  })
}
