/**
 * Tenant-safe schedule server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters. The mutation uses audit middleware
 * and preserves explicit `.eq('tenant_id', ...)` tenant filters in the
 * underlying server/schedule-data layer.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  ScheduleWindowInputSchema,
  ScheduleSetStatusInputSchema,
  type ScheduleFormOptions,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  auditMutationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchTenantScheduleWindow,
  fetchTenantScheduleFormOptions,
  setTenantScheduleEventStatus,
  type ScheduleWindowResult,
} from "../server/schedule-data";

/**
 * Server function that returns schedule events for a time window.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listScheduleWindowServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(ScheduleWindowInputSchema, input))
  .handler(async ({ context, data }): Promise<ScheduleWindowResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantScheduleWindow({
      tenantId: ctx.tenantId,
      profileId: ctx.userId,
      role: ctx.role,
      input: data,
    });
  });

/**
 * Server function that returns patient/provider options for schedule forms.
 * Tenant is resolved from middleware.
 */
export const listScheduleFormOptionsServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<ScheduleFormOptions> => {
    const ctx = context as TenantFunctionContext;
    const result = await fetchTenantScheduleFormOptions(ctx.tenantId);
    return {
      patients: result.patients,
      providers: result.providers,
      warning: result.warning ?? undefined,
    };
  });

/**
 * Server function that updates a schedule event's status.
 * Uses audit middleware and applies explicit tenant_id filter in the data layer.
 */
export const setScheduleEventStatusServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware, auditMutationMiddleware])
  .inputValidator((input: unknown) => v.parse(ScheduleSetStatusInputSchema, input))
  .handler(async ({ context, data }): Promise<{ success: true }> => {
    const ctx = context as TenantFunctionContext;
    await setTenantScheduleEventStatus({
      tenantId: ctx.tenantId,
      profileId: ctx.userId,
      role: ctx.role,
      id: data.id,
      status: data.status,
    });
    return { success: true };
  });
