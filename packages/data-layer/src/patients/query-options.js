/**
 * TanStack Query option builders for the patients domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */
import { queryOptions } from '@tanstack/react-query';
import { patientKeys } from '../query/keys.js';
/**
 * Returns TanStack Query options for fetching the list of patients.
 *
 * Tenant scope is managed inside the runtime.
 */
export function patientsListQueryOptions(runtime, input = {}) {
    return queryOptions({
        queryKey: patientKeys.list(input),
        queryFn: () => runtime.patients.list(input),
        staleTime: 30_000,
    });
}
/**
 * Returns TanStack Query options for fetching a single patient by ID.
 *
 * Tenant scope is managed inside the runtime.
 */
export function patientDetailQueryOptions(runtime, id) {
    return queryOptions({
        queryKey: patientKeys.detail(id),
        queryFn: () => runtime.patients.getById(id),
        staleTime: 30_000,
    });
}
/**
 * Returns TanStack Query options for the full patient record workspace.
 *
 * Tenant scope is managed inside the runtime.
 */
export function patientRecordQueryOptions(runtime, id) {
    return queryOptions({
        queryKey: patientKeys.record(id),
        queryFn: () => runtime.patients.getRecord(id),
        staleTime: 30_000,
    });
}
export function patientMedicationsListQueryOptions(runtime, patientId) {
    return queryOptions({
        queryKey: patientKeys.medications(patientId),
        queryFn: () => runtime.patients.listMedications(patientId),
        staleTime: 30_000,
    });
}
