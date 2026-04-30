/**
 * Tenant-safe insurance claims server functions for web-vite (TanStack Start).
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { getRequestHeader } from "@tanstack/react-start/server";
import * as v from "valibot";
import {
  ClaimListCriteriaSchema,
  CreateInsuranceClaimInputSchema,
  UpdateInsuranceClaimInputSchema,
  UpdateClaimStatusInputSchema,
  UploadClaimDocumentInputSchema,
  type ClaimListResponse,
  type InsuranceClaim,
  type ClaimDocument,
  type ClaimListCriteria,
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

export const listClaimsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(v.optional(ClaimListCriteriaSchema, {}), input))
  .handler(async ({ data }): Promise<ClaimListResponse> => {
    const params = new URLSearchParams();
    if (data.patient_id) params.set("patient_id", data.patient_id);
    if (data.insurance_provider_id) params.set("insurance_provider_id", data.insurance_provider_id);
    if (data.status && data.status.length > 0) params.set("status", JSON.stringify(data.status));
    if (data.claim_number) params.set("claim_number", data.claim_number);
    params.set("page", String(data.page ?? 1));
    params.set("limit", String(data.limit ?? 20));
    return encoreFetch<ClaimListResponse>(`/billing/insurance-claims?${params.toString()}`);
  });

export const getClaimServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(v.object({ id: v.string() }), input))
  .handler(async ({ data }): Promise<InsuranceClaim> => {
    return encoreFetch<InsuranceClaim>(`/billing/insurance-claims/${encodeURIComponent(data.id)}`);
  });

export const createClaimServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(CreateInsuranceClaimInputSchema, input))
  .handler(async ({ data }): Promise<InsuranceClaim> => {
    return encoreFetch<InsuranceClaim>("/billing/insurance-claims", {
      method: "POST",
      body: JSON.stringify(data),
    });
  });

export const updateClaimServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) =>
    v.parse(
      v.object({
        id: v.string(),
        input: UpdateInsuranceClaimInputSchema,
      }),
      input,
    ),
  )
  .handler(async ({ data }): Promise<InsuranceClaim> => {
    return encoreFetch<InsuranceClaim>(`/billing/insurance-claims/${encodeURIComponent(data.id)}`, {
      method: "PATCH",
      body: JSON.stringify(data.input),
    });
  });

export const updateClaimStatusServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) =>
    v.parse(
      v.object({
        id: v.string(),
        input: UpdateClaimStatusInputSchema,
      }),
      input,
    ),
  )
  .handler(async ({ data }): Promise<InsuranceClaim> => {
    return encoreFetch<InsuranceClaim>(
      `/billing/insurance-claims/${encodeURIComponent(data.id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify(data.input),
      },
    );
  });

export const uploadClaimDocumentServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "billing.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) =>
    v.parse(
      v.object({
        id: v.string(),
        input: UploadClaimDocumentInputSchema,
      }),
      input,
    ),
  )
  .handler(async ({ data }): Promise<ClaimDocument> => {
    return encoreFetch<ClaimDocument>(
      `/billing/insurance-claims/${encodeURIComponent(data.id)}/documents`,
      {
        method: "POST",
        body: JSON.stringify(data.input),
      },
    );
  });

// ============================================================================
// Query Options
// ============================================================================

export const claimKeys = {
  all: ["claims"] as const,
  lists: (criteria?: ClaimListCriteria) => [...claimKeys.all, "list", criteria] as const,
  detail: (id: string) => [...claimKeys.all, "detail", id] as const,
};

export const claimsListQueryOptions = (criteria?: ClaimListCriteria) =>
  queryOptions({
    queryKey: claimKeys.lists(criteria),
    queryFn: () => listClaimsServerFn({ data: criteria }),
    staleTime: 30_000,
  });

export const claimDetailQueryOptions = (id: string) =>
  queryOptions({
    queryKey: claimKeys.detail(id),
    queryFn: () => getClaimServerFn({ data: { id } }),
    staleTime: 30_000,
  });
