/**
 * TanStack Query option builders for the wards domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import { queryOptions } from '@tanstack/react-query'
import { wardsKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { WardsListInput, WardsListResponse } from '../contracts/wards.js'

/**
 * Returns TanStack Query options for listing wards with bed occupancy.
 *
 * Tenant scope is managed inside the runtime.
 */
export function wardsListQueryOptions(runtime: DataLayerRuntime, input?: WardsListInput) {
  return queryOptions<WardsListResponse>({
    queryKey: wardsKeys.list(input),
    queryFn: () => runtime.wards.list(input),
    staleTime: 30_000,
  })
}
