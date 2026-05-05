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
  type PatientConsentListResponse,
  type AuditLogListResponse,
  type ComplianceReportListResponse,
  type AnonymizationJobListResponse,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
} from "./middleware";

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
  .inputValidator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("patientId" in input)) {
      throw new Error("patientId is required");
    }
    return input as { patientId: string };
  })
  .handler(async ({ data }): Promise<PatientConsentListResponse> => {
    // TODO(v0.8): Replace with real backend query to consent_artifacts table
    console.warn("[COMPLIANCE] getPatientConsentsServerFn uses mock data — backend pending");
    return {
      consents: [
        {
          id: "550e8400-e29b-41d4-a716-446655440010",
          patient_id: data.patientId,
          purpose: "treatment",
          status: "granted",
          granted_at: new Date().toISOString(),
          version: "1.0",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: "550e8400-e29b-41d4-a716-446655440011",
          patient_id: data.patientId,
          purpose: "data_sharing",
          status: "pending",
          version: "1.0",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ],
    };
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
  .inputValidator((input: unknown) => v.parse(AuditLogListInputSchema, input ?? {}))
  .handler(async ({ context }): Promise<AuditLogListResponse> => {
    // TODO(v0.8): Replace with real query to audit_logs table via backend service
    console.warn("[COMPLIANCE] getAuditLogsServerFn uses mock data — backend pending");
    const ctx = context as { tenantId: string };
    return {
      entries: [
        {
          id: "550e8400-e29b-41d4-a716-446655440012",
          tenant_id: ctx.tenantId,
          user_id: "550e8400-e29b-41d4-a716-446655440000",
          event_type: "data_access",
          resource_type: "patient",
          resource_id: "550e8400-e29b-41d4-a716-446655440001",
          action: "view",
          ip_address: "192.168.1.1",
          created_at: new Date().toISOString(),
        },
        {
          id: "550e8400-e29b-41d4-a716-446655440013",
          tenant_id: ctx.tenantId,
          user_id: "550e8400-e29b-41d4-a716-446655440000",
          event_type: "consent_change",
          resource_type: "consent",
          action: "grant",
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
      ],
      total: 2,
    };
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
  .inputValidator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("tenantId" in input)) {
      throw new Error("tenantId is required");
    }
    return input as { tenantId: string };
  })
  .handler(async ({ data }): Promise<ComplianceReportListResponse> => {
    // TODO(v0.8): Replace with real backend query
    console.warn("[COMPLIANCE] getComplianceReportsServerFn uses mock data — backend pending");
    return {
      reports: [
        {
          id: "550e8400-e29b-41d4-a716-446655440014",
          tenant_id: data.tenantId,
          report_type: "dpdp_quarterly",
          period_start: "2026-01-01",
          period_end: "2026-03-31",
          status: "ready",
          download_url: "/api/reports/550e8400-e29b-41d4-a716-446655440014/download",
          generated_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
      ],
    };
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
  .inputValidator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("tenantId" in input)) {
      throw new Error("tenantId is required");
    }
    return input as { tenantId: string };
  })
  .handler(async ({ data }): Promise<AnonymizationJobListResponse> => {
    // TODO(v0.8): Replace with real backend query
    console.warn("[COMPLIANCE] getAnonymizationJobsServerFn uses mock data — backend pending");
    return {
      jobs: [
        {
          id: "550e8400-e29b-41d4-a716-446655440015",
          tenant_id: data.tenantId,
          patient_ids: ["550e8400-e29b-41d4-a716-446655440001"],
          purpose: "Research dataset Q1 2026",
          status: "completed",
          record_count: 150,
          download_url: "/api/anonymized/550e8400-e29b-41d4-a716-446655440015",
          created_at: new Date(Date.now() - 86400000).toISOString(),
          completed_at: new Date().toISOString(),
        },
      ],
    };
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
  .inputValidator((input: unknown) => v.parse(CreateConsentInputSchema, input))
  .handler(async (): Promise<{ id: string }> => {
    // TODO(v0.8): Replace with real backend call
    throw new Error("Not yet implemented — backend service pending");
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
  .inputValidator((input: unknown) => {
    const obj = input as Record<string, unknown>;
    if (!obj.id) throw new Error("id is required");
    v.parse(UpdateConsentInputSchema, obj.input);
    return obj as { id: string; input: Record<string, unknown> };
  })
  .handler(async (): Promise<{ success: boolean }> => {
    // TODO(v0.8): Replace with real backend call
    throw new Error("Not yet implemented — backend service pending");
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
  .inputValidator((input: unknown) => v.parse(GenerateReportInputSchema, input))
  .handler(async (): Promise<{ id: string }> => {
    // TODO(v0.8): Replace with real backend call
    throw new Error("Not yet implemented — backend service pending");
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
  .inputValidator((input: unknown) => v.parse(CreateAnonymizationJobInputSchema, input))
  .handler(async (): Promise<{ id: string }> => {
    // TODO(v0.8): Replace with real backend call
    throw new Error("Not yet implemented — backend service pending");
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

export const auditLogsQueryOptions = (
  input: { startDate?: string; endDate?: string; eventType?: string; userId?: string } = {},
) =>
  queryOptions({
    queryKey: ["compliance", "audit-logs", input],
    queryFn: () => getAuditLogsServerFn({ data: input }),
    staleTime: 30 * 1000,
  });

export const complianceReportsQueryOptions = (tenantId: string) =>
  queryOptions({
    queryKey: ["compliance", "reports", tenantId],
    queryFn: () => getComplianceReportsServerFn({ data: { tenantId } }),
    staleTime: 60 * 1000,
  });

export const anonymizationJobsQueryOptions = (tenantId: string) =>
  queryOptions({
    queryKey: ["compliance", "anonymization", tenantId],
    queryFn: () => getAnonymizationJobsServerFn({ data: { tenantId } }),
    staleTime: 60 * 1000,
  });
