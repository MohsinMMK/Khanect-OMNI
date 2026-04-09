/**
 * Tenant-safe staff server functions for web-vite (TanStack Start).
 *
 * All functions derive tenant scope from middleware context — not from
 * client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import { StaffListInputSchema, type StaffListResult } from "@khanect/data-layer";
import * as v from "valibot";
import { jwtInterceptorMiddleware, tenantFunctionMiddleware, type TenantFunctionContext } from "./middleware";
import { fetchTenantStaff } from "../server/staff-data";

/**
 * Server function that returns the list of staff members for the current tenant.
 */
export const listStaffServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(StaffListInputSchema, input))
  .handler(async ({ context, data }): Promise<StaffListResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantStaff({
      tenantId: ctx.tenantId,
      input: data,
    });
  });
