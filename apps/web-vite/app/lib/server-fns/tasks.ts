/**
 * Tenant-safe task server functions for the provider workbench.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { TaskListInputSchema, type TaskListResponse } from "@khanect/data-layer";

import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { fetchTenantProviderTasks } from "../server/provider-workbench-data";

export const listTasksServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "task.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(TaskListInputSchema, input))
  .handler(async ({ context, data }): Promise<TaskListResponse> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantProviderTasks({
      tenantId: ctx.tenantId,
      profileId: ctx.userId,
      role: ctx.role,
      input: data,
    });
  });
