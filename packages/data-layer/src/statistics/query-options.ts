/**
 * TanStack Query option builders for the statistics domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import { queryOptions } from '@tanstack/react-query'
import { statisticsKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { DashboardStats } from '../contracts/statistics.js'

/**
 * Returns TanStack Query options for fetching dashboard statistics overview.
 *
 * Tenant scope is managed inside the runtime.
 */
export function statisticsOverviewQueryOptions(runtime: DataLayerRuntime) {
  return queryOptions<DashboardStats>({
    queryKey: statisticsKeys.overview(),
    queryFn: () => runtime.statistics.getOverview(),
    staleTime: 30_000,
  })
}
