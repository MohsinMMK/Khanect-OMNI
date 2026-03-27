/**
 * Shared TanStack Query hooks for the facilities domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useSuspenseQuery, } from '@tanstack/react-query';
import { facilitiesJobsQueryOptions, facilitiesAlertsQueryOptions, facilitiesHistoryQueryOptions, } from './query-options.js';
/**
 * Hook that returns facilities jobs using suspense.
 */
export function useFacilitiesJobsSuspenseQuery(runtime, input = {}) {
    return useSuspenseQuery(facilitiesJobsQueryOptions(runtime, input));
}
/**
 * Hook that returns facilities alerts using suspense.
 */
export function useFacilitiesAlertsSuspenseQuery(runtime, input = {}) {
    return useSuspenseQuery(facilitiesAlertsQueryOptions(runtime, input));
}
/**
 * Hook that returns facilities history using suspense.
 */
export function useFacilitiesHistorySuspenseQuery(runtime, input = {}) {
    return useSuspenseQuery(facilitiesHistoryQueryOptions(runtime, input));
}
