/**
 * Tenant-safe fulfillment server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import {
  fetchFulfillmentBoard,
  fetchFulfillmentQueue,
  fetchFulfillmentInventory,
  fetchFulfillmentAlerts,
  type FulfillmentBoardResult,
  type FulfillmentQueueResult,
  type FulfillmentInventoryResult,
  type FulfillmentAlertsResult,
} from '../server/fulfillment-data'

// ============================================================================
// Server Functions
// ============================================================================

/**
 * Server function that returns fulfillment board stats and recent items.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listFulfillmentBoardServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<FulfillmentBoardResult> => {
    const ctx = context as TenantFunctionContext
    return fetchFulfillmentBoard(ctx.tenantId)
  })

/**
 * Server function that returns the full fulfillment queue.
 * Tenant is resolved from middleware.
 */
export const listFulfillmentQueueServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<FulfillmentQueueResult> => {
    const ctx = context as TenantFunctionContext
    return fetchFulfillmentQueue(ctx.tenantId)
  })

/**
 * Server function that returns inventory items.
 * Tenant is resolved from middleware.
 */
export const listFulfillmentInventoryServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<FulfillmentInventoryResult> => {
    const ctx = context as TenantFunctionContext
    return fetchFulfillmentInventory(ctx.tenantId)
  })

/**
 * Server function that returns fulfillment alerts.
 * Tenant is resolved from middleware.
 */
export const listFulfillmentAlertsServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<FulfillmentAlertsResult> => {
    const ctx = context as TenantFunctionContext
    return fetchFulfillmentAlerts(ctx.tenantId)
  })

// ============================================================================
// Query Options (colocated with server functions)
// ============================================================================

export const fulfillmentBoardQueryOptions = queryOptions({
  queryKey: ['fulfillment', 'board'],
  queryFn: () => listFulfillmentBoardServerFn(),
  staleTime: 30_000,
})

export const fulfillmentQueueQueryOptions = queryOptions({
  queryKey: ['fulfillment', 'queue'],
  queryFn: () => listFulfillmentQueueServerFn(),
  staleTime: 30_000,
})

export const fulfillmentInventoryQueryOptions = queryOptions({
  queryKey: ['fulfillment', 'inventory'],
  queryFn: () => listFulfillmentInventoryServerFn(),
  staleTime: 60_000,
})

export const fulfillmentAlertsQueryOptions = queryOptions({
  queryKey: ['fulfillment', 'alerts'],
  queryFn: () => listFulfillmentAlertsServerFn(),
  staleTime: 30_000,
})
