/**
 * Tenant-safe lab server functions for web-vite (TanStack Start).
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import * as v from "valibot";
import {
  CreateLabOrderInputSchema,
  EnterLabResultInputSchema,
  ApproveLabResultsInputSchema,
  PatientLabResultsInputSchema,
  type LabPanelListResponse,
  type PatientLabResultsResponse,
  type CreateLabOrderInput,
  type EnterLabResultInput,
  type ApproveLabResultsInput,
  type PatientLabResultsInput,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchLabPanels,
  fetchPatientLabResults,
  createLabOrder,
  enterLabResult,
  approveLabResults,
} from "../server/lab-data";

// ============================================================================
// Server Functions
// ============================================================================

export const listLabPanelsServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<LabPanelListResponse> => {
    const ctx = context as TenantFunctionContext;
    return fetchLabPanels();
  });

export const listPatientLabResultsServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(PatientLabResultsInputSchema, input))
  .handler(async ({ context, data }): Promise<PatientLabResultsResponse> => {
    const ctx = context as TenantFunctionContext;
    return fetchPatientLabResults(data.patientId);
  });

export const createLabOrderServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(CreateLabOrderInputSchema, input))
  .handler(
    async ({ context, data }): Promise<import("@khanect/data-layer").FulfillmentQueueItem> => {
      const ctx = context as TenantFunctionContext;
      return createLabOrder(data as Record<string, unknown>);
    },
  );

export const enterLabResultServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(EnterLabResultInputSchema, input))
  .handler(async ({ context, data }): Promise<import("@khanect/data-layer").LabResult> => {
    const ctx = context as TenantFunctionContext;
    return enterLabResult(data.resultId, data as Record<string, unknown>);
  });

export const approveLabResultsServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(ApproveLabResultsInputSchema, input))
  .handler(
    async ({ context, data }): Promise<import("@khanect/data-layer").FulfillmentQueueItem> => {
      const ctx = context as TenantFunctionContext;
      return approveLabResults(data.fulfillmentItemId);
    },
  );

// ============================================================================
// Query Options (colocated with server functions)
// ============================================================================

export const labPanelsQueryOptions = queryOptions({
  queryKey: ["lab", "panels"],
  queryFn: () => listLabPanelsServerFn(),
  staleTime: 5 * 60 * 1000,
});

export const patientLabResultsQueryOptions = (input: PatientLabResultsInput) =>
  queryOptions({
    queryKey: ["lab", "patient-results", input.patientId],
    queryFn: () => listPatientLabResultsServerFn({ data: input }),
    staleTime: 30 * 1000,
  });
