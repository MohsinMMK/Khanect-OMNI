/**
 * Tenant-safe wards server functions for web-vite (TanStack Start).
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
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { fetchWards, type WardsListResult } from "../server/wards-data";

// Query key factory for wards
export const wardsKeys = {
  all: ["wards"] as const,
  list: (input?: { limit?: number; offset?: number }) => [...wardsKeys.all, "list", input] as const,
};

// Query options for wards list
export const wardsListQueryOptions = (input?: { limit?: number; offset?: number }) =>
  queryOptions<WardsListResult>({
    queryKey: wardsKeys.list(input),
    queryFn: () => listWardsServerFn({ data: input ?? {} }),
    staleTime: 30_000,
  });

const WardsListInputSchema = v.optional(
  v.object({
    limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
    offset: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
  }),
);

/**
 * Server function that returns wards with bed occupancy for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listWardsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "ward.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(WardsListInputSchema, input))
  .handler(async ({ context, data }): Promise<WardsListResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchWards(
      {
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
      },
      data?.limit,
      data?.offset,
    );
  });
