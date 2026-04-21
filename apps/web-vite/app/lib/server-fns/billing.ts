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
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchTenantBilling,
  fetchPatientBillingSummary,
  fetchPaymentLedger,
  recordPayment,
  type BillingListResult,
  type PatientBillingSummaryResult,
  type PaymentLedgerResult,
} from "../server/billing-data";

// Query key factory for billing
export const billingKeys = {
  all: ["billing"] as const,
  list: () => [...billingKeys.all, "list"] as const,
  patientSummary: (patientId: string) =>
    [...billingKeys.all, "patient-summary", patientId] as const,
  ledger: (page: number, limit: number) => [...billingKeys.all, "ledger", page, limit] as const,
};

// Query options for patient billing summary - used in provider patient detail
export const patientBillingSummaryQueryOptions = (patientId: string) =>
  queryOptions<PatientBillingSummaryResult>({
    queryKey: billingKeys.patientSummary(patientId),
    queryFn: () => getPatientBillingSummaryServerFn({ data: { patientId } }),
    staleTime: 30_000,
  });

// Query options for billing list - used in loader and component
export const billingListQueryOptions = queryOptions<BillingListResult>({
  queryKey: billingKeys.list(),
  queryFn: () => listBillingServerFn(),
  staleTime: 30_000,
});

// Query options for payment ledger
export const paymentLedgerQueryOptions = (page = 1, limit = 50) =>
  queryOptions<PaymentLedgerResult>({
    queryKey: billingKeys.ledger(page, limit),
    queryFn: () => getPaymentLedgerServerFn({ data: { page, limit } }),
    staleTime: 30_000,
  });

/**
 * Server function that returns billing records for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listBillingServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<BillingListResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantBilling({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
  });

/**
 * Server function that returns the payment ledger for the current tenant.
 */
export const getPaymentLedgerServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) =>
    v.parse(v.object({ page: v.optional(v.number()), limit: v.optional(v.number()) }), input),
  )
  .handler(async ({ context, data }): Promise<PaymentLedgerResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchPaymentLedger(
      {
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
      },
      data.page,
      data.limit,
    );
  });

/**
 * Server function that returns a patient's billing summary.
 */
export const getPatientBillingSummaryServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(v.object({ patientId: v.string() }), input))
  .handler(async ({ context, data }): Promise<PatientBillingSummaryResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchPatientBillingSummary(
      {
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
      },
      data.patientId,
    );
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
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(RecordPaymentInputSchema, input))
  .handler(async ({ context, data }): Promise<{ success: boolean; error?: string }> => {
    const ctx = context as TenantFunctionContext;
    return recordPayment(
      {
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
      },
      data,
    );
  });
