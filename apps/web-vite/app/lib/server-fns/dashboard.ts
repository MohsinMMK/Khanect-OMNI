import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  UpdateDashboardLayoutInputSchema,
  type UpdateDashboardLayoutInput,
} from "@khanect/data-layer";
import { fetchDashboardLayout, upsertDashboardLayout } from "../server/dashboard-data";

export const getDashboardLayoutServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "dashboard.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }) => {
    const ctx = context as TenantFunctionContext;
    return fetchDashboardLayout({ userId: ctx.userId, tenantId: ctx.tenantId });
  });

export const saveDashboardLayoutServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "dashboard.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(UpdateDashboardLayoutInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: UpdateDashboardLayoutInput;
    }) => {
      const ctx = context as TenantFunctionContext;
      return upsertDashboardLayout({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        value: data,
      });
    },
  );
