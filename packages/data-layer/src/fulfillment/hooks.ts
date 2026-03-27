/**
 * Shared TanStack Query hooks for the fulfillment domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import {
  useSuspenseQuery,
  type UseSuspenseQueryResult,
} from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  FulfillmentBoardResult,
  FulfillmentQueueResult,
  FulfillmentInventoryResult,
  FulfillmentAlertsResult,
} from '../contracts/fulfillment.js'
import {
  fulfillmentBoardQueryOptions,
  fulfillmentQueueQueryOptions,
  fulfillmentInventoryQueryOptions,
  fulfillmentAlertsQueryOptions,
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
): UseSuspenseQueryResult<FulfillmentQueueResult> {
  return useSuspenseQuery(fulfillmentQueueQueryOptions(runtime, tenantId))
}

/**
 * Hook that returns inventory items.
 */
export function useFulfillmentInventoryQuery(
  runtime: DataLayerRuntime,
  tenantId: string,
): UseSuspenseQueryResult<FulfillmentInventoryResult> {
  return useSuspenseQuery(fulfillmentInventoryQueryOptions(runtime, tenantId))
}

/**
 * Hook that returns fulfillment alerts.
 */
export function useFulfillmentAlertsQuery(
  runtime: DataLayerRuntime,
  tenantId: string,
): UseSuspenseQueryResult<FulfillmentAlertsResult> {
  return useSuspenseQuery(fulfillmentAlertsQueryOptions(runtime, tenantId))
}
