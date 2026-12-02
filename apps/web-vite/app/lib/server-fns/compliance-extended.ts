/**
 * Compliance extended server functions for web-vite (TanStack Start).
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import * as v from "valibot";
import {
  CreateConsentInputSchema,
  UpdateConsentInputSchema,
  GenerateReportInputSchema,
  CreateAnonymizationJobInputSchema,
  AuditLogListInputSchema,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchPatientConsents,
  fetchAllConsents,
  fetchAuditLogs,
  fetchComplianceReports,
  createComplianceReport,
  fetchAnonymizationJobs,
  createAnonymizationJob,
  updateAnonymizationJob,
  updateConsent,
} from "../server/compliance-data";

// ============================================================================
// Input schemas
// ============================================================================

/** Statuses allowed by the anonymization_jobs CHECK constraint (backend compliance migration 001). */
export const ANONYMIZATION_JOB_STATUSES = ["pending", "processing", "completed", "failed"] as const;

const IdSchema = v.pipe(v.string(), v.uuid());

export const UpdateConsentServerInputSchema = v.object({
  id: IdSchema,
  input: UpdateConsentInputSchema,
});

export const UpdateAnonymizationJobServerInputSchema = v.object({
  id: IdSchema,
  status: v.picklist(ANONYMIZATION_JOB_STATUSES),
});

// ============================================================================
// Server Functions
// ============================================================================

export const getPatientConsentsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("patientId" in input)) {
      throw new Error("patientId is required");
    }
    return input as { patientId: string };
  })
  .handler(async ({ context, data }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    return fetchPatientConsents(data.patientId, {
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
  });

export const getAllConsentsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    return fetchAllConsents({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
  });

export const getAuditLogsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => v.parse(AuditLogListInputSchema, input ?? {}))
  .handler(async ({ context, data }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    return fetchAuditLogs(data as any, {
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
  });

export const getComplianceReportsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    return fetchComplianceReports({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
  });

export const getAnonymizationJobsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    return fetchAnonymizationJobs({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
  });

export const createConsentServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => v.parse(CreateConsentInputSchema, input))
  .handler(async (): Promise<any> => {
    // TODO(v0.8): Create consent via ABDM service
    throw new Error("Not yet implemented — use ABDM consent endpoints");
  });

export const updateConsentServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => v.parse(UpdateConsentServerInputSchema, input))
  .handler(async ({ context, data }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    await updateConsent(data.id, data.input, {
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
    return { success: true };
  });

export const generateReportServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => v.parse(GenerateReportInputSchema, input))
  .handler(async ({ context, data }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    const report = await createComplianceReport(data, {
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
    return { id: report.id };
  });

export const createAnonymizationJobServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => v.parse(CreateAnonymizationJobInputSchema, input))
  .handler(async ({ context, data }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    const job = await createAnonymizationJob(data, {
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    });
    return { id: job.id };
  });

export const updateAnonymizationJobServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "compliance.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => v.parse(UpdateAnonymizationJobServerInputSchema, input))
  .handler(async ({ context, data }): Promise<any> => {
    const ctx = context as TenantFunctionContext;
    await updateAnonymizationJob(
      data.id,
      { status: data.status },
      {
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
      },
    );
    return { success: true };
  });

// ============================================================================
// Query Options
// ============================================================================

export const patientConsentsQueryOptions = (patientId: string) =>
  queryOptions({
    queryKey: ["compliance", "consents", patientId],
    queryFn: () => getPatientConsentsServerFn({ data: { patientId } }),
    staleTime: 30 * 1000,
  });

export const allConsentsQueryOptions = () =>
  queryOptions({
    queryKey: ["compliance", "consents", "all"],
    queryFn: () => getAllConsentsServerFn(),
    staleTime: 30 * 1000,
  });

export const auditLogsQueryOptions = (
  input: { startDate?: string; endDate?: string; eventType?: string; userId?: string } = {},
) =>
  queryOptions({
    queryKey: ["compliance", "audit-logs", input],
    queryFn: () => getAuditLogsServerFn({ data: input }),
    staleTime: 30 * 1000,
  });

export const complianceReportsQueryOptions = () =>
  queryOptions({
    queryKey: ["compliance", "reports"],
    queryFn: () => getComplianceReportsServerFn(),
    staleTime: 60 * 1000,
  });

export const anonymizationJobsQueryOptions = () =>
  queryOptions({
    queryKey: ["compliance", "anonymization"],
    queryFn: () => getAnonymizationJobsServerFn(),
    staleTime: 60 * 1000,
  });
