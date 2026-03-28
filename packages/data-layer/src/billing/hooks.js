/**
 * Shared TanStack Query hooks for the billing domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useSuspenseQuery } from '@tanstack/react-query';
import { billingListQueryOptions, billingSummaryQueryOptions } from './query-options.js';
/**
 * Hook that returns billing records using suspense.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 *
 * @example
 * ```tsx
 * const { data } = useBillingListQuery(runtime)
 * ```
 */
export function useBillingListQuery(runtime) {
    return useSuspenseQuery(billingListQueryOptions(runtime));
}
export function useBillingSummaryQuery(runtime, patientId) {
    return useSuspenseQuery(billingSummaryQueryOptions(runtime, patientId));
}
