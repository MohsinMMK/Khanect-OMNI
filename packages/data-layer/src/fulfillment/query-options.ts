/**
 * TanStack Query option builders for the fulfillment domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import { queryOptions, mutationOptions } from '@tanstack/react-query'
import { fulfillmentKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  FulfillmentQueueListInput,
  FulfillmentInventoryListInput,
  FulfillmentAlertListInput,
} from '../contracts/fulfillment.js'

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
export function fulfillmentQueueQueryOptions(
  runtime: DataLayerRuntime,
  tenantId: string,
  input: FulfillmentQueueListInput = {},
) {
  return queryOptions({
    queryKey: fulfillmentKeys.queue(tenantId, input),
    queryFn: () => runtime.fulfillment.listQueue(tenantId, input),
    staleTime: 30_000,
  })
}

/**
 * Returns TanStack Query options for fetching inventory items.
 */
export function fulfillmentInventoryQueryOptions(
  runtime: DataLayerRuntime,
  tenantId: string,
  input: FulfillmentInventoryListInput = {},
) {
  return queryOptions({
    queryKey: fulfillmentKeys.inventory(tenantId, input),
    queryFn: () => runtime.fulfillment.listInventory(tenantId, input),
    staleTime: 60_000,
  })
}

/**
 * Returns TanStack Query options for fetching fulfillment alerts.
 */
export function fulfillmentAlertsQueryOptions(
  runtime: DataLayerRuntime,
  tenantId: string,
  input: FulfillmentAlertListInput = {},
) {
  return queryOptions({
    queryKey: fulfillmentKeys.alerts(tenantId, input),
    queryFn: () => runtime.fulfillment.listAlerts(tenantId, input),
    staleTime: 30_000,
  })
}

export function fulfillmentExpiringItemsQueryOptions(
  runtime: DataLayerRuntime,
  tenantId: string,
  input: FulfillmentInventoryListInput = {},
) {
  return queryOptions({
    queryKey: fulfillmentKeys.expiring(tenantId, input),
    queryFn: () => runtime.fulfillment.listExpiringItems(tenantId, input),
    staleTime: 30_000,
  })
}

export function adjustStockMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: import('../contracts/fulfillment.js').AdjustStockInput) => runtime.fulfillment.adjustStock(input),
  })
}

export function createQueueItemMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: import('../contracts/fulfillment.js').CreateQueueItemInput) => runtime.fulfillment.createQueueItem(input),
  })
}

export function updateQueueItemStatusMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: import('../contracts/fulfillment.js').UpdateQueueItemStatusInput) => runtime.fulfillment.updateQueueItemStatus(input),
  })
}

export function acknowledgeAlertMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: import('../contracts/fulfillment.js').AcknowledgeAlertInput) => runtime.fulfillment.acknowledgeAlert(input),
  })
}
