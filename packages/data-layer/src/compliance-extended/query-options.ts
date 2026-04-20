/**
 * TanStack Query option builders for compliance extended domain.
 */

import { queryOptions, mutationOptions } from '@tanstack/react-query'
import { complianceExtendedKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  PatientConsentListResponse,
  AuditLogListResponse,
  ComplianceReportListResponse,
  GenerateReportInput,
  AnonymizationJobListResponse,
  CreateAnonymizationJobInput,
  CreateConsentInput,
  UpdateConsentInput,
  AuditEventType,
} from '../contracts/compliance-extended.js'

export function patientConsentsQueryOptions(runtime: DataLayerRuntime, patientId: string) {
  return queryOptions<PatientConsentListResponse>({
    queryKey: complianceExtendedKeys.consents(patientId),
    queryFn: () => runtime.complianceExtended.getPatientConsents(patientId),
    staleTime: 30_000,
  })
}

export function auditLogQueryOptions(runtime: DataLayerRuntime, input: { start_date?: string; end_date?: string; event_type?: AuditEventType; user_id?: string } = {}) {
  return queryOptions<AuditLogListResponse>({
    queryKey: complianceExtendedKeys.auditLogs({
      startDate: input.start_date,
      endDate: input.end_date,
      eventType: input.event_type,
      userId: input.user_id,
    }),
    queryFn: () => runtime.complianceExtended.getAuditLogs(input),
    staleTime: 30_000,
  })
}

export function complianceReportsQueryOptions(runtime: DataLayerRuntime, tenantId: string) {
  return queryOptions<ComplianceReportListResponse>({
    queryKey: complianceExtendedKeys.reports(tenantId),
    queryFn: () => runtime.complianceExtended.getComplianceReports(tenantId),
    staleTime: 60_000,
  })
}

export function anonymizationJobsQueryOptions(runtime: DataLayerRuntime, tenantId: string) {
  return queryOptions<AnonymizationJobListResponse>({
    queryKey: complianceExtendedKeys.anonymization(tenantId),
    queryFn: () => runtime.complianceExtended.getAnonymizationJobs(tenantId),
    staleTime: 60_000,
  })
}

export function createConsentMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: CreateConsentInput) => runtime.complianceExtended.createConsent(input),
  })
}

export function updateConsentMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: ({ id, input }: { id: string; input: UpdateConsentInput }) =>
      runtime.complianceExtended.updateConsent(id, input),
  })
}

export function generateReportMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: GenerateReportInput) => runtime.complianceExtended.generateReport(input),
  })
}

export function createAnonymizationJobMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: CreateAnonymizationJobInput) =>
      runtime.complianceExtended.createAnonymizationJob(input),
  })
}
