/**
 * TanStack Query option builders for the fulfillment domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */
import { queryOptions } from '@tanstack/react-query';
import { fulfillmentKeys } from '../query/keys.js';
/**
 * Returns TanStack Query options for fetching fulfillment board stats and recent items.
 */
export function fulfillmentBoardQueryOptions(runtime, tenantId) {
    return queryOptions({
        queryKey: fulfillmentKeys.board(tenantId),
        queryFn: () => runtime.fulfillment.getBoard(tenantId),
        staleTime: 30_000,
    });
}
/**
 * Returns TanStack Query options for fetching the fulfillment queue.
 */
export function fulfillmentQueueQueryOptions(runtime, tenantId, input = {}) {
    return queryOptions({
        queryKey: fulfillmentKeys.queue(tenantId, input),
        queryFn: () => runtime.fulfillment.listQueue(tenantId, input),
        staleTime: 30_000,
    });
}
/**
 * Returns TanStack Query options for fetching inventory items.
 */
export function fulfillmentInventoryQueryOptions(runtime, tenantId, input = {}) {
    return queryOptions({
        queryKey: fulfillmentKeys.inventory(tenantId, input),
        queryFn: () => runtime.fulfillment.listInventory(tenantId, input),
        staleTime: 60_000,
    });
}
/**
 * Returns TanStack Query options for fetching fulfillment alerts.
 */
export function fulfillmentAlertsQueryOptions(runtime, tenantId, input = {}) {
    return queryOptions({
        queryKey: fulfillmentKeys.alerts(tenantId, input),
        queryFn: () => runtime.fulfillment.listAlerts(tenantId, input),
        staleTime: 30_000,
    });
}
