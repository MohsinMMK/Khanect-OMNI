/**
 * Tenant-safe referral server functions for web-vite (TanStack Start).
 *
 * Canonical pattern: createServerFn → direct encoreFetch to Encore backend.
 * This replaces the legacy ../server/referrals-data direct-fetch wrappers.
 */

import { createServerFn } from "@tanstack/react-start";
import { encoreFetch } from "@/lib/server/encore-fetch";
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

import { requireEnv } from "@/lib/env";

const ENCORE_API_BASE = requireEnv(
  "VITE_ENCORE_API_BASE",
  import.meta.env.VITE_ENCORE_API_BASE,
  "http://localhost:4000",
);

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
    return encoreFetch<ReferralListResponse>(ENCORE_API_BASE, `/referrals?${params.toString()}`);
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
    return encoreFetch<ReferralDetail>(
      ENCORE_API_BASE,
      `/referrals/by-id/${encodeURIComponent(data.id)}`,
    );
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
    return encoreFetch<Referral>(ENCORE_API_BASE, "/referrals", {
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
    return encoreFetch<Referral>(
      ENCORE_API_BASE,
      `/referrals/by-id/${encodeURIComponent(data.id)}/status`,
      {
        method: "POST",
        body: JSON.stringify(data.input),
      },
    );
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
    return encoreFetch<NetworkHospitalListResponse>(ENCORE_API_BASE, "/hospitals/network");
  });
