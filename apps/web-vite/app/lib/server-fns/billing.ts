/**
 * Tenant-safe billing server functions for web-vite (TanStack Start).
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
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchTenantBilling,
  recordPayment,
  type BillingListResult,
} from "../server/billing-data";

// Query key factory for billing
export const billingKeys = {
  all: ["billing"] as const,
  list: () => [...billingKeys.all, "list"] as const,
};

// Query options for billing list - used in loader and component
export const billingListQueryOptions = queryOptions<BillingListResult>({
  queryKey: billingKeys.list(),
  queryFn: () => listBillingServerFn(),
  staleTime: 30_000,
});

/**
 * Server function that returns billing records for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listBillingServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<BillingListResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantBilling({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
  });

// Schema for payment input
const RecordPaymentInputSchema = v.object({
  invoiceId: v.string(),
  amount: v.number(),
  method: v.string(),
  notes: v.optional(v.string()),
});

export type RecordPaymentInput = v.InferOutput<typeof RecordPaymentInputSchema>;

/**
 * Server function to record a payment.
 */
export const recordPaymentServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(RecordPaymentInputSchema, input))
  .handler(async ({ context, data }): Promise<{ success: boolean; error?: string }> => {
    const ctx = context as TenantFunctionContext;
    return recordPayment(
      {
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
      },
      data
    );
  });
