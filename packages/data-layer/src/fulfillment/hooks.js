/**
 * Shared TanStack Query hooks for the fulfillment domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useSuspenseQuery, } from '@tanstack/react-query';
import { fulfillmentBoardQueryOptions, fulfillmentQueueQueryOptions, fulfillmentInventoryQueryOptions, fulfillmentAlertsQueryOptions, } from './query-options.js';
/**
 * Hook that returns fulfillment board stats and recent items.
 */
export function useFulfillmentBoardQuery(runtime, tenantId) {
    return useSuspenseQuery(fulfillmentBoardQueryOptions(runtime, tenantId));
}
/**
 * Hook that returns the fulfillment queue items.
 */
export function useFulfillmentQueueQuery(runtime, tenantId, input = {}) {
    return useSuspenseQuery(fulfillmentQueueQueryOptions(runtime, tenantId, input));
}
/**
 * Hook that returns inventory items.
 */
export function useFulfillmentInventoryQuery(runtime, tenantId, input = {}) {
    return useSuspenseQuery(fulfillmentInventoryQueryOptions(runtime, tenantId, input));
}
/**
 * Hook that returns fulfillment alerts.
 */
export function useFulfillmentAlertsQuery(runtime, tenantId, input = {}) {
    return useSuspenseQuery(fulfillmentAlertsQueryOptions(runtime, tenantId, input));
}
