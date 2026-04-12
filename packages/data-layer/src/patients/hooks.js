/**
 * Shared TanStack Query hooks for the patients domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { patientsListQueryOptions, patientDetailQueryOptions, patientRecordQueryOptions, patientMedicationsListQueryOptions } from './query-options.js';
import { patientKeys } from '../query/keys.js';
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
/**
 * Hook that returns the full patient record workspace data.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 * @param id - The patient UUID.
 */
export function usePatientRecordQuery(runtime, id) {
    return useSuspenseQuery(patientRecordQueryOptions(runtime, id));
}
export function usePatientMedicationsQuery(runtime, patientId) {
    return useSuspenseQuery(patientMedicationsListQueryOptions(runtime, patientId));
}
export function useRecordVitalMutation(runtime, patientId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input) => runtime.patients.recordVital(input),
        onSuccess: () => { void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) }); },
    });
}
export function useAddClinicalNoteMutation(runtime, patientId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input) => runtime.patients.addClinicalNote(input),
        onSuccess: () => { void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) }); },
    });
}
export function useAddDiagnosisMutation(runtime, patientId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input) => runtime.patients.addDiagnosis(input),
        onSuccess: () => { void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) }); },
    });
}
export function useUpdateDiagnosisMutation(runtime, patientId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input) => runtime.patients.updateDiagnosis(input),
        onSuccess: () => { void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) }); },
    });
}
export function usePrescribeMedicationMutation(runtime, patientId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input) => runtime.patients.prescribeMedication(input),
        onSuccess: () => { void qc.invalidateQueries({ queryKey: patientKeys.medications(patientId) }); },
    });
}
export function useUpdatePatientMutation(runtime, patientId) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input) => runtime.patients.updatePatient(input),
        onSuccess: () => {
            void qc.invalidateQueries({ queryKey: patientKeys.detail(patientId) });
            void qc.invalidateQueries({ queryKey: patientKeys.record(patientId) });
        },
    });
}
