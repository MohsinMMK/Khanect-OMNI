/**
 * TanStack Query option builders for the billing domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */
import { queryOptions } from '@tanstack/react-query';
import { billingKeys } from '../query/keys.js';
/**
 * Returns TanStack Query options for fetching billing records.
 *
 * Tenant scope is managed inside the runtime.
 */
export function billingListQueryOptions(runtime) {
    return queryOptions({
        queryKey: billingKeys.list(),
        queryFn: () => runtime.billing.list(),
        staleTime: 30_000,
    });
}
export function billingSummaryQueryOptions(runtime, patientId) {
    return queryOptions({
        queryKey: billingKeys.summary(patientId),
        queryFn: () => runtime.billing.summary(patientId),
        staleTime: 30_000,
    });
}
