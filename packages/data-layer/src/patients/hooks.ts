/**
 * Shared TanStack Query hooks for the patients domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { Patient, PatientDetail, PatientListInput } from '../contracts/patients.js'
import { patientsListQueryOptions, patientDetailQueryOptions } from './query-options.js'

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
