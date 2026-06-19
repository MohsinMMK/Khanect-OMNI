/**
 * Shared TanStack Query hooks for the patients domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, useMutation, useQueryClient, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  Patient,
  PatientDetail,
  PatientListInput,
  PatientRecordDetail,
  PatientMedicationsListResult,
  CreatePatientVitalInput,
  CreatePatientClinicalNoteInput,
  CreatePatientDiagnosisInput,
  CreatePatientMedicationInput,
  UpdatePatientInput,
  UpdatePatientDiagnosisInput,
  UpdatePatientClinicalNoteInput,
  MarkMedicationAdministeredInput,
} from '../contracts/patients.js'
import {
  patientsListQueryOptions,
  patientDetailQueryOptions,
  patientRecordQueryOptions,
  patientMedicationsListQueryOptions,
} from './query-options.js'
import { patientKeys } from '../query/keys.js'

/**
 * Hook that returns the list of patients.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 *
 * @example
 * ```tsx
 * const { data } = usePatientsListQuery(runtime)
 * ```
 */
export function usePatientsListQuery(
  runtime: DataLayerRuntime,
  input: PatientListInput = {},
): UseSuspenseQueryResult<{ patients: Patient[]; warning?: string }> {
  return useSuspenseQuery(patientsListQueryOptions(runtime, input))
}

/**
 * Hook that returns a single patient by ID.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 * @param id - The patient UUID.
 *
 * @example
 * ```tsx
 * const { data } = usePatientDetailQuery(runtime, 'uuid-here')
 * ```
 */
export function usePatientDetailQuery(
  runtime: DataLayerRuntime,
  id: string,
): UseSuspenseQueryResult<PatientDetail> {
  return useSuspenseQuery(patientDetailQueryOptions(runtime, id))
}

/**
 * Hook that returns the full patient record workspace data.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 * @param id - The patient UUID.
 */
export function usePatientRecordQuery(
  runtime: DataLayerRuntime,
  id: string,
): UseSuspenseQueryResult<PatientRecordDetail> {
  return useSuspenseQuery(patientRecordQueryOptions(runtime, id))
}

export function usePatientMedicationsQuery(
  runtime: DataLayerRuntime,
  patientId: string,
): UseSuspenseQueryResult<PatientMedicationsListResult> {
  return useSuspenseQuery(patientMedicationsListQueryOptions(runtime, patientId))
}

export function useRecordVitalMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreatePatientVitalInput) => runtime.patients.recordVital(input),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: patientKeys.record(patientId) })
      const previous = qc.getQueryData(patientKeys.record(patientId))
      qc.setQueryData(patientKeys.record(patientId), (old: any) => {
        if (!old) return old
        const provisional = {
          id: `optimistic-${typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`,
          recordedAt: new Date().toISOString(),
          ...input,
        }
        return { ...old, vitals: [provisional, ...old.vitals] }
      })
      return { previous }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(patientKeys.record(patientId), ctx.previous)
    },
    onSettled: () => { void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) }) },
  })
}

export function useAddClinicalNoteMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreatePatientClinicalNoteInput) => runtime.patients.addClinicalNote(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) })
    },
  })
}

export function useUpdateClinicalNoteMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdatePatientClinicalNoteInput) => runtime.patients.updateClinicalNote(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) })
    },
  })
}

export function useAddDiagnosisMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreatePatientDiagnosisInput) => runtime.patients.addDiagnosis(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) })
    },
  })
}

export function useUpdateDiagnosisMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdatePatientDiagnosisInput) => runtime.patients.updateDiagnosis(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) })
    },
  })
}

export function usePrescribeMedicationMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreatePatientMedicationInput) => runtime.patients.prescribeMedication(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: patientKeys.medications(patientId) })
    },
  })
}

export function useMarkMedicationAdministeredMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: MarkMedicationAdministeredInput) => runtime.patients.markMedicationAdministered(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: patientKeys.medications(patientId) })
      void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) })
    },
  })
}

export function useUpdatePatientMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdatePatientInput) => runtime.patients.updatePatient(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: patientKeys.detail(patientId) })
      void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) })
    },
  })
}

import type { CreatePatientDocumentInput } from '../contracts/documents.js'

export function useUploadPatientDocumentMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreatePatientDocumentInput) => runtime.patients.uploadDocument(input),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) }) },
  })
}
