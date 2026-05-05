/**
 * Tenant-safe analytics server functions for web-vite (TanStack Start).
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchBedOccupancyForecast,
  fetchRevenueLeakage,
  fetchVoiceEscalationMetrics,
} from "../server/analytics-data";

// ============================================================================
// Server Functions
// ============================================================================

export const getBedOccupancyForecastServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "statistics.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    return fetchBedOccupancyForecast(ctx.tenantId);
  });

export const getRevenueLeakageServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "statistics.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    return fetchRevenueLeakage(ctx.tenantId);
  });

export const getVoiceEscalationMetricsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "statistics.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    return fetchVoiceEscalationMetrics(ctx.tenantId);
  });

// ============================================================================
// Query Options (colocated with server functions)
// ============================================================================

export const bedOccupancyForecastQueryOptions = queryOptions({
  queryKey: ["analytics", "bed-occupancy-forecast"],
  queryFn: () => getBedOccupancyForecastServerFn(),
  staleTime: 60 * 60 * 1000,
});

export const revenueLeakageQueryOptions = queryOptions({
  queryKey: ["analytics", "revenue-leakage"],
  queryFn: () => getRevenueLeakageServerFn(),
  staleTime: 30 * 60 * 1000,
});

export const voiceEscalationMetricsQueryOptions = queryOptions({
  queryKey: ["analytics", "voice-escalations"],
  queryFn: () => getVoiceEscalationMetricsServerFn(),
  staleTime: 10 * 60 * 1000,
});
