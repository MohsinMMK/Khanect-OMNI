/**
 * Tenant-safe alerts server functions for web-vite (TanStack Start).
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import * as v from "valibot";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { fetchTenantAlerts, type AlertItem } from "../server/alerts-data";

const AlertsListInputSchema = v.optional(
  v.object({
    severity: v.optional(v.string()),
    limit: v.optional(v.number()),
    offset: v.optional(v.number()),
  }),
);

export const alertsKeys = {
  all: ["alerts"] as const,
  list: () => [...alertsKeys.all, "list"] as const,
};

export const alertsListQueryOptions = queryOptions<AlertItem[]>({
  queryKey: alertsKeys.list(),
  queryFn: () => listAlertsServerFn(),
  staleTime: 60_000,
});

export const listAlertsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "alert.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(AlertsListInputSchema, input))
  .handler(async ({ context }): Promise<AlertItem[]> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantAlerts(ctx.tenantId);
  });
