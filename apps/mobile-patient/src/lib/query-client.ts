/**
 * Module-level queryClient singleton for the patient mobile app.
 *
 * Lifted out of QueryProvider so sync workers and non-React code
 * can call queryClient.invalidateQueries() after offline sync flush.
 *
 * Usage in React:
 *   import { queryClient } from '../lib/query-client'
 *   // QueryProvider wraps this singleton — no separate creation needed
 *
 * Usage in sync workers (Plan 32-03+):
 *   import { queryClient } from '../../lib/query-client'
 *   await queryClient.invalidateQueries({ queryKey: billingKeys.all })
 */
import {
  useQuery,
  type UseQueryOptions,
  type QueryKey,
} from '@tanstack/react-query'
import { useNetInfo } from '@react-native-community/netinfo'
import { createDataLayerQueryClient } from '@khanect/data-layer'

export const queryClient = createDataLayerQueryClient()

/**
 * Build a tenant-scoped query key.
 */
export function getTenantQueryKey(tenantId: string, key: readonly unknown[]): unknown[] {
  return ['tenant', tenantId, ...key]
}

/**
 * React hook that scopes a query to a tenant and adapts behaviour when offline.
 *
 * - Prefixes `queryKey` with `['tenant', tenantId, ...queryKey]` when tenantId is present.
 * - When the device is offline, forces `staleTime: Infinity` and `networkMode: 'offlineFirst'`
 *   so cached data is served immediately and no network requests are attempted.
 */
export function useTenantQuery<
  TQueryFnData = unknown,
  TError = Error,
  TData = TQueryFnData,
>(
  tenantId: string | null,
  queryKey: QueryKey,
  options?: Omit<UseQueryOptions<TQueryFnData, TError, TData, QueryKey>, 'queryKey'>
) {
  const { isConnected } = useNetInfo()
  const isOffline = isConnected === false

  const finalQueryKey: QueryKey =
    tenantId != null ? getTenantQueryKey(tenantId, queryKey) : queryKey

  return useQuery<TQueryFnData, TError, TData, QueryKey>({
    ...options,
    queryKey: finalQueryKey,
    ...(isOffline
      ? { staleTime: Infinity, networkMode: 'offlineFirst' as const }
      : {}),
  })
}

/**
 * Invalidate every query scoped to the given tenant.
 */
export function clearTenantQueries(tenantId: string): void {
  queryClient.invalidateQueries({ queryKey: ['tenant', tenantId] })
}
