/**
 * Tenant-safe alert server functions for the provider workbench.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { AlertsListInputSchema, type AlertsListResponse } from "@khanect/data-layer";

import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { fetchTenantProviderAlerts } from "../server/provider-workbench-data";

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
  .handler(async ({ context, data }): Promise<AlertsListResponse> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantProviderAlerts({
      tenantId: ctx.tenantId,
      profileId: ctx.userId,
      role: ctx.role,
      input: data,
    });
  });
