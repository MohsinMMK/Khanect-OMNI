/**
 * TanStack Query option builders for the facilities domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */
import { queryOptions } from '@tanstack/react-query';
import { facilitiesKeys } from '../query/keys.js';
/**
 * Returns TanStack Query options for fetching facilities jobs.
 */
export function facilitiesJobsQueryOptions(runtime, input = {}) {
    return queryOptions({
        queryKey: facilitiesKeys.jobs(input),
        queryFn: () => runtime.facilities.listJobs(input),
        staleTime: 30_000,
    });
}
/**
 * Returns TanStack Query options for fetching facilities alerts.
 */
export function facilitiesAlertsQueryOptions(runtime, input = {}) {
    return queryOptions({
        queryKey: facilitiesKeys.alerts(input),
        queryFn: () => runtime.facilities.listAlerts(input),
        staleTime: 30_000,
    });
}
/**
 * Returns TanStack Query options for fetching facilities history.
 */
export function facilitiesHistoryQueryOptions(runtime, input = {}) {
    return queryOptions({
        queryKey: facilitiesKeys.history(input),
        queryFn: () => runtime.facilities.listHistory(input),
        staleTime: 60_000,
    });
}
