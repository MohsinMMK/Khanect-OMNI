/**
 * TanStack Query option builders for the schedule domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */
import { queryOptions } from '@tanstack/react-query';
import { scheduleKeys } from '../query/keys.js';
/**
 * Returns TanStack Query options for fetching schedule events in a time window.
 *
 * Tenant scope is managed inside the runtime; the input only carries
 * date-range + optional filters.
 */
export function scheduleWindowQueryOptions(runtime, input) {
    return queryOptions({
        queryKey: scheduleKeys.window(input),
        queryFn: () => runtime.schedule.listWindow(input),
        staleTime: 30_000,
    });
}
/**
 * Returns TanStack Query options for fetching patient/provider form options
 * scoped to a given tenant.
 */
export function scheduleFormOptionsQueryOptions(runtime, tenantId) {
    return queryOptions({
        queryKey: scheduleKeys.formOptions(tenantId),
        queryFn: () => runtime.schedule.listFormOptions(tenantId),
        staleTime: 60_000,
    });
}
/**
 * Returns TanStack Mutation options for updating the status of a schedule event.
 *
 * The mutation always resolves with the updated `ScheduleEvent` from the runtime.
 */
export function setScheduleEventStatusMutationOptions(runtime) {
    return {
        mutationFn: (input) => runtime.schedule.setStatus(input),
    };
}
