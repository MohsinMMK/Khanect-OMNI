/**
 * Tenant-safe compliance server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchTenantCompliance,
  fetchComplianceSummary,
  type ComplianceListResult,
  type ComplianceSummaryResult,
} from "../server/compliance-data";

// Query key factory for compliance
export const complianceKeys = {
  all: ["compliance"] as const,
  list: () => [...complianceKeys.all, "list"] as const,
  summary: (patientId: string) => [...complianceKeys.all, "summary", patientId] as const,
};

// Query options for compliance list - used in loader and component
export const complianceListQueryOptions = queryOptions<ComplianceListResult>({
  queryKey: complianceKeys.list(),
  queryFn: () => listComplianceServerFn(),
  staleTime: 30_000,
});

// Query options for compliance summary
export const complianceSummaryQueryOptions = (patientId: string) =>
  queryOptions<ComplianceSummaryResult>({
    queryKey: complianceKeys.summary(patientId),
    queryFn: () => getComplianceSummaryServerFn({ data: { patientId } }),
    staleTime: 30_000,
  });

/**
 * Server function that returns compliance items for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listComplianceServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<ComplianceListResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantCompliance({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
  });

/**
 * Server function that returns a compliance summary for a specific patient.
 */
export const getComplianceSummaryServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("patientId" in input)) {
      throw new Error("patientId is required");
    }
    return input as { patientId: string };
  })
  .handler(async ({ context, data }): Promise<ComplianceSummaryResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchComplianceSummary(
      {
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
      },
      data.patientId,
    );
  });
