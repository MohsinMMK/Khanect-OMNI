/**
 * TanStack Query option builders for the compliance domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */
import { queryOptions } from '@tanstack/react-query';
import { complianceKeys } from '../query/keys.js';
/**
 * Returns TanStack Query options for fetching compliance items.
 *
 * Tenant scope is managed inside the runtime.
 */
export function complianceListQueryOptions(runtime) {
    return queryOptions({
        queryKey: complianceKeys.list(),
        queryFn: () => runtime.compliance.list(),
        staleTime: 30_000,
    });
}
export function complianceSummaryQueryOptions(runtime, patientId) {
    return queryOptions({
        queryKey: complianceKeys.summary(patientId),
        queryFn: () => runtime.compliance.summary(patientId),
        staleTime: 30_000,
    });
}
