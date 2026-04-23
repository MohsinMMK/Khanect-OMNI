/**
 * Tenant-safe fulfillment server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import * as v from "valibot";
import {
  FulfillmentQueueListInputSchema,
  FulfillmentInventoryListInputSchema,
  FulfillmentAlertListInputSchema,
  AdjustStockInputSchema,
  CreateQueueItemInputSchema,
  UpdateQueueItemStatusInputSchema,
  AcknowledgeAlertInputSchema,
  type FulfillmentBoardResult,
  type FulfillmentQueueResult,
  type FulfillmentInventoryResult,
  type FulfillmentAlertsResult,
  type FulfillmentQueueListInput,
  type FulfillmentInventoryListInput,
  type FulfillmentAlertListInput,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchFulfillmentBoard,
  fetchFulfillmentQueue,
  fetchFulfillmentInventory,
  fetchFulfillmentAlerts,
  fetchExpiringItems,
  createQueueItem,
  updateQueueItemStatus,
  acknowledgeAlert,
  adjustStock,
} from "../server/fulfillment-data";

// ============================================================================
// Server Functions
// ============================================================================

/**
 * Server function that returns fulfillment board stats and recent items.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listFulfillmentBoardServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "fulfillment.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<FulfillmentBoardResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchFulfillmentBoard(ctx.tenantId);
  });

/**
 * Server function that returns the full fulfillment queue.
 * Tenant is resolved from middleware.
 */
export const listFulfillmentQueueServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "fulfillment.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(FulfillmentQueueListInputSchema, input))
  .handler(async ({ context, data }): Promise<FulfillmentQueueResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchFulfillmentQueue(ctx.tenantId, data);
  });

/**
 * Server function that returns inventory items.
 * Tenant is resolved from middleware.
 */
export const listFulfillmentInventoryServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "fulfillment.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(FulfillmentInventoryListInputSchema, input))
  .handler(async ({ context, data }): Promise<FulfillmentInventoryResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchFulfillmentInventory(ctx.tenantId, data);
  });

/**
 * Server function that returns fulfillment alerts.
 * Tenant is resolved from middleware.
 */
export const listFulfillmentAlertsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "fulfillment.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(FulfillmentAlertListInputSchema, input))
  .handler(async ({ context, data }): Promise<FulfillmentAlertsResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchFulfillmentAlerts(ctx.tenantId, data);
  });

export const listExpiringItemsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "fulfillment.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(FulfillmentInventoryListInputSchema, input))
  .handler(async ({ context, data }): Promise<FulfillmentInventoryResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchExpiringItems(ctx.tenantId, data);
  });

export const createQueueItemServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "fulfillment.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(CreateQueueItemInputSchema, input))
  .handler(
    async ({ context, data }): Promise<import("@khanect/data-layer").FulfillmentQueueItem> => {
      const ctx = context as TenantFunctionContext;
      return createQueueItem(ctx.tenantId, data as Record<string, unknown>);
    },
  );

export const updateQueueItemStatusServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "fulfillment.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(UpdateQueueItemStatusInputSchema, input))
  .handler(async ({ context, data }): Promise<{ success: boolean }> => {
    const ctx = context as TenantFunctionContext;
    await updateQueueItemStatus(ctx.tenantId, data.id, data.status);
    return { success: true };
  });

export const acknowledgeAlertServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "fulfillment.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(AcknowledgeAlertInputSchema, input))
  .handler(async ({ context, data }): Promise<{ success: boolean }> => {
    const ctx = context as TenantFunctionContext;
    await acknowledgeAlert(ctx.tenantId, data.id, data.status);
    return { success: true };
  });

export const adjustStockServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "fulfillment.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(AdjustStockInputSchema, input))
  .handler(async ({ context, data }): Promise<{ success: boolean }> => {
    const ctx = context as TenantFunctionContext;
    await adjustStock(ctx.tenantId, data);
    return { success: true };
  });

// ============================================================================
// Query Options (colocated with server functions)
// ============================================================================

export const fulfillmentBoardQueryOptions = queryOptions({
  queryKey: ["fulfillment", "board"],
  queryFn: () => listFulfillmentBoardServerFn(),
  staleTime: 30_000,
});

export const fulfillmentQueueQueryOptions = (input: FulfillmentQueueListInput = {}) =>
  queryOptions({
    queryKey: ["fulfillment", "queue", input],
    queryFn: () => listFulfillmentQueueServerFn({ data: input }),
    staleTime: 30_000,
  });

export const fulfillmentInventoryQueryOptions = (input: FulfillmentInventoryListInput = {}) =>
  queryOptions({
    queryKey: ["fulfillment", "inventory", input],
    queryFn: () => listFulfillmentInventoryServerFn({ data: input }),
    staleTime: 60_000,
  });

export const fulfillmentAlertsQueryOptions = (input: FulfillmentAlertListInput = {}) =>
  queryOptions({
    queryKey: ["fulfillment", "alerts", input],
    queryFn: () => listFulfillmentAlertsServerFn({ data: input }),
    staleTime: 30_000,
  });

export const fulfillmentExpiringItemsQueryOptions = (input: FulfillmentInventoryListInput = {}) =>
  queryOptions({
    queryKey: ["fulfillment", "expiring", input],
    queryFn: () => listExpiringItemsServerFn({ data: input }),
    staleTime: 30_000,
  });
