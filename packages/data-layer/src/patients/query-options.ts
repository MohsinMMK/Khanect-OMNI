/**
 * TanStack Query option builders for the patients domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import { queryOptions } from '@tanstack/react-query'
import { patientKeys } from '../query/keys.js'
import type { DataLayerRuntime, PatientListResult } from '../runtime/types.js'
import type { PatientDetail, PatientListInput, PatientMedicationsListResult, PatientRecordDetail } from '../contracts/patients.js'

/**
 * Returns TanStack Query options for fetching the list of patients.
 *
 * Tenant scope is managed inside the runtime.
 */
export function patientsListQueryOptions(runtime: DataLayerRuntime, input: PatientListInput = {}) {
  return queryOptions<PatientListResult>({
    queryKey: patientKeys.list(input),
    queryFn: () => runtime.patients.list(input),
    staleTime: 30_000,
  })
}

/**
 * Returns TanStack Query options for fetching a single patient by ID.
 *
 * Tenant scope is managed inside the runtime.
 */
export function patientDetailQueryOptions(runtime: DataLayerRuntime, id: string) {
  return queryOptions<PatientDetail>({
    queryKey: patientKeys.detail(id),
    queryFn: () => runtime.patients.getById(id),
    staleTime: 30_000,
  })
}

/**
 * Returns TanStack Query options for the full patient record workspace.
 *
 * Tenant scope is managed inside the runtime.
 */
export function patientRecordQueryOptions(runtime: DataLayerRuntime, id: string) {
  return queryOptions<PatientRecordDetail>({
    queryKey: patientKeys.record(id),
    queryFn: () => runtime.patients.getRecord(id),
    staleTime: 30_000,
  })
}

export function patientMedicationsListQueryOptions(runtime: DataLayerRuntime, patientId: string) {
  return queryOptions<PatientMedicationsListResult>({
    queryKey: patientKeys.medications(patientId),
    queryFn: () => runtime.patients.listMedications(patientId),
    staleTime: 30_000,
  })
}
