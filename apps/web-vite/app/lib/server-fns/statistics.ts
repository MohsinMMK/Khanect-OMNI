/**
 * Tenant-safe statistics server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import * as v from "valibot";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  auditMutationMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { fetchTenantDashboardStats, type DashboardStatsResult } from "../server/statistics-data";
import {
  generateStatisticsExport,
  listStatisticsReportHistory,
  type StatisticsExportResult,
  type StatisticsReportHistoryRecord,
} from "../server/statistics-export-data";

const StatisticsExportInputSchema = v.object({
  dateRange: v.string(),
  persona: v.string(),
  department: v.string(),
});

// Query key factory for statistics
export const statisticsKeys = {
  all: ["statistics"] as const,
  overview: () => [...statisticsKeys.all, "overview"] as const,
  history: () => [...statisticsKeys.all, "history"] as const,
};

// Query options for statistics overview - used in loader and component
export const statisticsOverviewQueryOptions = queryOptions<DashboardStatsResult>({
  queryKey: statisticsKeys.overview(),
  queryFn: () => getDashboardStatsServerFn(),
  staleTime: 30_000,
});

export const reportHistoryQueryOptions = queryOptions<StatisticsReportHistoryRecord[]>({
  queryKey: statisticsKeys.history(),
  queryFn: () => getStatisticsReportHistoryServerFn(),
  staleTime: 30_000,
});

/**
 * Server function that returns dashboard statistics for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const getDashboardStatsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "statistics.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<DashboardStatsResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantDashboardStats({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
  });

export const getStatisticsReportHistoryServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "statistics.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<StatisticsReportHistoryRecord[]> => {
    const ctx = context as TenantFunctionContext;
    return listStatisticsReportHistory({
      tenantId: ctx.tenantId,
    });
  });

export const exportStatisticsReportServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "statistics.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
    auditMutationMiddleware,
  ])
  .inputValidator((input: unknown) => v.parse(StatisticsExportInputSchema, input))
  .handler(async ({ context, data }): Promise<StatisticsExportResult> => {
    const ctx = context as TenantFunctionContext;
    return generateStatisticsExport({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
      filters: data,
    });
  });
