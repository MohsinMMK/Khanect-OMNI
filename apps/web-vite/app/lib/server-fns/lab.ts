/**
 * Tenant-safe lab server functions for web-vite (TanStack Start).
 *
 * Canonical pattern: createServerFn → direct encoreFetch to Encore backend.
 * This replaces the legacy ../server/lab-data direct-fetch wrappers.
 */

import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import * as v from "valibot";
import {
  CreateLabOrderInputSchema,
  EnterLabResultInputSchema,
  ApproveLabResultsInputSchema,
  PatientLabResultsInputSchema,
  type LabPanelListResponse,
  type PatientLabResultsResponse,
  type LabResult,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
} from "./middleware";

function requireEnv(name: string, value: string | undefined): string {
  if (value) return value;
  if (import.meta.env.PROD) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return "http://localhost:4000";
}

const ENCORE_BASE = requireEnv("ENCORE_API_BASE", process.env.ENCORE_API_BASE);

async function encoreFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const authHeader = getRequestHeader("authorization");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(authHeader ? { Authorization: authHeader } : {}),
  };
  const res = await fetch(`${ENCORE_BASE}${path}`, {
    ...init,
    headers: { ...headers, ...init?.headers },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

// ============================================================================
// Server Functions
// ============================================================================

export const listLabPanelsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "lab.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async (): Promise<LabPanelListResponse> => {
    return encoreFetch<LabPanelListResponse>("/lab-panels");
  });

export const listPatientLabResultsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "lab.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(PatientLabResultsInputSchema, input))
  .handler(async ({ data }): Promise<PatientLabResultsResponse> => {
    return encoreFetch<PatientLabResultsResponse>(
      `/patients/${encodeURIComponent(data.patientId)}/lab-results`,
    );
  });

export const createLabOrderServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "lab.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(CreateLabOrderInputSchema, input))
  .handler(async ({ data }): Promise<import("@khanect/data-layer").FulfillmentQueueItem> => {
    return encoreFetch<import("@khanect/data-layer").FulfillmentQueueItem>(
      "/fulfillment-queue/lab",
      { method: "POST", body: JSON.stringify(data) },
    );
  });

export const enterLabResultServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "lab.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(EnterLabResultInputSchema, input))
  .handler(async ({ data }): Promise<LabResult> => {
    return encoreFetch<LabResult>(`/lab-results/${encodeURIComponent(data.resultId)}`, {
      method: "PUT",
      body: JSON.stringify({
        value: data.value,
        unit: data.unit,
        reference_range: data.referenceRange,
        flag: data.flag,
        notes: data.notes,
      }),
    });
  });

export const approveLabResultsServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "lab.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(ApproveLabResultsInputSchema, input))
  .handler(async ({ data }): Promise<import("@khanect/data-layer").FulfillmentQueueItem> => {
    return encoreFetch<import("@khanect/data-layer").FulfillmentQueueItem>(
      `/fulfillment-queue/lab/${encodeURIComponent(data.fulfillmentItemId)}/approve`,
      { method: "POST", body: JSON.stringify(data) },
    );
  });

export const getLabOrderResultsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "lab.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(v.object({ fulfillmentItemId: v.string() }), input))
  .handler(async ({ data }): Promise<LabResult[]> => {
    const response = await encoreFetch<{ results: LabResult[] }>(
      `/lab-results/by-order/${encodeURIComponent(data.fulfillmentItemId)}`,
    );
    return response.results;
  });
