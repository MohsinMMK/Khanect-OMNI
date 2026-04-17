/**
 * Shared TanStack Query hooks for compliance extended domain.
 */

import { useSuspenseQuery, useMutation, type UseMutationResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  PatientConsentListResponse,
  AuditLogListResponse,
  AuditLogListInput,
  ComplianceReportListResponse,
  GenerateReportInput,
  AnonymizationJobListResponse,
  CreateAnonymizationJobInput,
  CreateConsentInput,
  UpdateConsentInput,
} from '../contracts/compliance-extended.js'
import {
  patientConsentsQueryOptions,
  auditLogQueryOptions,
  complianceReportsQueryOptions,
  anonymizationJobsQueryOptions,
  createConsentMutationOptions,
  updateConsentMutationOptions,
  generateReportMutationOptions,
  createAnonymizationJobMutationOptions,
} from './query-options.js'

export function usePatientConsents(runtime: DataLayerRuntime, patientId: string) {
  return useSuspenseQuery<PatientConsentListResponse>(patientConsentsQueryOptions(runtime, patientId))
}

export function useAuditLog(runtime: DataLayerRuntime, input?: AuditLogListInput) {
  return useSuspenseQuery<AuditLogListResponse>(auditLogQueryOptions(runtime, input))
}

export function useComplianceReports(runtime: DataLayerRuntime, tenantId: string) {
  return useSuspenseQuery<ComplianceReportListResponse>(complianceReportsQueryOptions(runtime, tenantId))
}

export function useAnonymizationJobs(runtime: DataLayerRuntime, tenantId: string) {
  return useSuspenseQuery<AnonymizationJobListResponse>(anonymizationJobsQueryOptions(runtime, tenantId))
}

export function useCreateConsent(runtime: DataLayerRuntime): UseMutationResult<
  { id: string },
  Error,
  CreateConsentInput
> {
  return useMutation(createConsentMutationOptions(runtime))
}

export function useUpdateConsent(runtime: DataLayerRuntime): UseMutationResult<
  { success: boolean },
  Error,
  { id: string; input: UpdateConsentInput }
> {
  return useMutation(updateConsentMutationOptions(runtime))
}

export function useGenerateReport(runtime: DataLayerRuntime): UseMutationResult<
  { id: string },
  Error,
  GenerateReportInput
> {
  return useMutation(generateReportMutationOptions(runtime))
}

export function useCreateAnonymizationJob(runtime: DataLayerRuntime): UseMutationResult<
  { id: string },
  Error,
  CreateAnonymizationJobInput
> {
  return useMutation(createAnonymizationJobMutationOptions(runtime))
}
