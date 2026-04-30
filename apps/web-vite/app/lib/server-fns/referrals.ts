/**
 * Tenant-safe referral server functions for web-vite (TanStack Start).
 *
 * Canonical pattern: createServerFn → direct encoreFetch to Encore backend.
 * This replaces the legacy ../server/referrals-data direct-fetch wrappers.
 */

import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import * as v from "valibot";
import {
  CreateReferralInputSchema,
  UpdateReferralStatusInputSchema,
  type ReferralListResponse,
  type ReferralDetail,
  type Referral,
  type NetworkHospitalListResponse,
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

export const listReferralsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "referrals.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) =>
    v.parse(v.object({ direction: v.optional(v.string()) }), input),
  )
  .handler(async ({ data }): Promise<ReferralListResponse> => {
    const params = new URLSearchParams();
    if (data.direction) params.set("direction", data.direction);
    return encoreFetch<ReferralListResponse>(`/referrals?${params.toString()}`);
  });

export const getReferralServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "referrals.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(v.object({ id: v.string() }), input))
  .handler(async ({ data }): Promise<ReferralDetail> => {
    return encoreFetch<ReferralDetail>(`/referrals/by-id/${encodeURIComponent(data.id)}`);
  });

export const createReferralServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "referrals.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(CreateReferralInputSchema, input))
  .handler(async ({ data }): Promise<Referral> => {
    return encoreFetch<Referral>("/referrals", {
      method: "POST",
      body: JSON.stringify(data),
    });
  });

export const updateReferralStatusServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "referrals.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) =>
    v.parse(
      v.object({
        id: v.string(),
        input: UpdateReferralStatusInputSchema,
      }),
      input,
    ),
  )
  .handler(async ({ data }): Promise<Referral> => {
    return encoreFetch<Referral>(`/referrals/by-id/${encodeURIComponent(data.id)}/status`, {
      method: "POST",
      body: JSON.stringify(data.input),
    });
  });

export const listNetworkHospitalsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "referrals.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async (): Promise<NetworkHospitalListResponse> => {
    return encoreFetch<NetworkHospitalListResponse>("/hospitals/network");
  });
