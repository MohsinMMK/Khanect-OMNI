/**
 * Shared TanStack Query hooks for the fulfillment domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
  type UseSuspenseQueryResult,
} from '@tanstack/react-query'
import { fulfillmentKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  FulfillmentBoardResult,
  FulfillmentQueueResult,
  FulfillmentInventoryResult,
  FulfillmentAlertsResult,
} from '../contracts/fulfillment.js'
import type {
  FulfillmentQueueListInput,
  FulfillmentInventoryListInput,
  FulfillmentAlertListInput,
} from '../contracts/fulfillment.js'
import {
  fulfillmentBoardQueryOptions,
  fulfillmentQueueQueryOptions,
  fulfillmentInventoryQueryOptions,
  fulfillmentAlertsQueryOptions,
  fulfillmentExpiringItemsQueryOptions,
  adjustStockMutationOptions,
  createQueueItemMutationOptions,
  updateQueueItemStatusMutationOptions,
  acknowledgeAlertMutationOptions,
} from './query-options.js'

/**
 * Hook that returns fulfillment board stats and recent items.
 */
export function useFulfillmentBoardQuery(
  runtime: DataLayerRuntime,
  tenantId: string,
): UseSuspenseQueryResult<FulfillmentBoardResult> {
  return useSuspenseQuery(fulfillmentBoardQueryOptions(runtime, tenantId))
}

/**
 * Hook that returns the fulfillment queue items.
 */
export function useFulfillmentQueueQuery(
  runtime: DataLayerRuntime,
  tenantId: string,
  input: FulfillmentQueueListInput = {},
): UseSuspenseQueryResult<FulfillmentQueueResult> {
  return useSuspenseQuery(fulfillmentQueueQueryOptions(runtime, tenantId, input))
}

/**
 * Hook that returns inventory items.
 */
export function useFulfillmentInventoryQuery(
  runtime: DataLayerRuntime,
  tenantId: string,
  input: FulfillmentInventoryListInput = {},
): UseSuspenseQueryResult<FulfillmentInventoryResult> {
  return useSuspenseQuery(fulfillmentInventoryQueryOptions(runtime, tenantId, input))
}

/**
 * Hook that returns fulfillment alerts.
 */
export function useFulfillmentAlertsQuery(
  runtime: DataLayerRuntime,
  tenantId: string,
  input: FulfillmentAlertListInput = {},
): UseSuspenseQueryResult<FulfillmentAlertsResult> {
  return useSuspenseQuery(fulfillmentAlertsQueryOptions(runtime, tenantId, input))
}

export function useFulfillmentExpiringItemsQuery(
  runtime: DataLayerRuntime,
  tenantId: string,
  input: FulfillmentInventoryListInput = {},
) {
  return useSuspenseQuery(fulfillmentExpiringItemsQueryOptions(runtime, tenantId, input))
}

/**
 * Every fulfillment mutation can change the board, queue, inventory, alerts and expiring lists,
 * so a successful one refreshes the whole `fulfillmentKeys.all` subtree. Callers' own
 * per-call `onSuccess` / `onError` (passed to `mutate`) still run after this.
 */
function useInvalidateFulfillment() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: fulfillmentKeys.all })
}

export function useAdjustStockMutation(runtime: DataLayerRuntime) {
  const invalidateFulfillment = useInvalidateFulfillment()
  return useMutation({ ...adjustStockMutationOptions(runtime), onSuccess: invalidateFulfillment })
}

export function useCreateQueueItemMutation(runtime: DataLayerRuntime) {
  const invalidateFulfillment = useInvalidateFulfillment()
  return useMutation({ ...createQueueItemMutationOptions(runtime), onSuccess: invalidateFulfillment })
}

export function useUpdateQueueItemStatusMutation(runtime: DataLayerRuntime) {
  const invalidateFulfillment = useInvalidateFulfillment()
  return useMutation({
    ...updateQueueItemStatusMutationOptions(runtime),
    onSuccess: invalidateFulfillment,
  })
}

export function useAcknowledgeAlertMutation(runtime: DataLayerRuntime) {
  const invalidateFulfillment = useInvalidateFulfillment()
  return useMutation({ ...acknowledgeAlertMutationOptions(runtime), onSuccess: invalidateFulfillment })
}
