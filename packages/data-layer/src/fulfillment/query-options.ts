/**
 * TanStack Query option builders for the fulfillment domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import { queryOptions } from '@tanstack/react-query'
import { fulfillmentKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'

/**
 * Returns TanStack Query options for fetching fulfillment board stats and recent items.
 */
export function fulfillmentBoardQueryOptions(runtime: DataLayerRuntime, tenantId: string) {
  return queryOptions({
    queryKey: fulfillmentKeys.board(tenantId),
    queryFn: () => runtime.fulfillment.getBoard(tenantId),
    staleTime: 30_000,
  })
}

/**
 * Returns TanStack Query options for fetching the fulfillment queue.
 */
export function fulfillmentQueueQueryOptions(runtime: DataLayerRuntime, tenantId: string) {
  return queryOptions({
    queryKey: fulfillmentKeys.queue(tenantId),
    queryFn: () => runtime.fulfillment.listQueue(tenantId),
    staleTime: 30_000,
  })
}

/**
 * Returns TanStack Query options for fetching inventory items.
 */
export function fulfillmentInventoryQueryOptions(runtime: DataLayerRuntime, tenantId: string) {
  return queryOptions({
    queryKey: fulfillmentKeys.inventory(tenantId),
    queryFn: () => runtime.fulfillment.listInventory(tenantId),
    staleTime: 60_000,
  })
}

/**
 * Returns TanStack Query options for fetching fulfillment alerts.
 */
export function fulfillmentAlertsQueryOptions(runtime: DataLayerRuntime, tenantId: string) {
  return queryOptions({
    queryKey: fulfillmentKeys.alerts(tenantId),
    queryFn: () => runtime.fulfillment.listAlerts(tenantId),
    staleTime: 30_000,
  })
}
