/**
 * Tenant-safe analytics server functions for web-vite (TanStack Start).
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import type {
  BedOccupancyForecast,
  RevenueLeakageReport,
  VoiceEscalationMetrics,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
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
  .handler(async (): Promise<BedOccupancyForecast> => {
    return fetchBedOccupancyForecast();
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
  .handler(async (): Promise<RevenueLeakageReport> => {
    return fetchRevenueLeakage();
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
  .handler(async (): Promise<VoiceEscalationMetrics> => {
    return fetchVoiceEscalationMetrics();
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
