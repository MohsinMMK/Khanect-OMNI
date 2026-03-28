/**
 * TanStack Query option builders for the mobile alerts domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 *
 * Note: uses the mobile alert severity vocabulary (low | medium | high | urgent),
 * not the facilities alert vocabulary.
 */

import { queryOptions } from '@tanstack/react-query'
import { alertsKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { AlertsListInput, AlertsListResponse } from '../contracts/alerts.js'

/**
 * Returns TanStack Query options for listing mobile alerts.
 *
 * Tenant scope is managed inside the runtime.
 */
export function alertsListQueryOptions(runtime: DataLayerRuntime, input?: AlertsListInput) {
  return queryOptions<AlertsListResponse>({
    queryKey: alertsKeys.list(input),
    queryFn: () => runtime.alerts.list(input),
    staleTime: 30_000,
  })
}
