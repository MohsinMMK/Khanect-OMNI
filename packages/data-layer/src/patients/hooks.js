/**
 * Shared TanStack Query hooks for the patients domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useSuspenseQuery } from '@tanstack/react-query';
import { patientsListQueryOptions, patientDetailQueryOptions } from './query-options.js';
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
export function usePatientsListQuery(runtime, input = {}) {
    return useSuspenseQuery(patientsListQueryOptions(runtime, input));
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
export function usePatientDetailQuery(runtime, id) {
    return useSuspenseQuery(patientDetailQueryOptions(runtime, id));
}
