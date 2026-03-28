/**
 * Shared TanStack Query hooks for the compliance domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useSuspenseQuery } from '@tanstack/react-query';
import { complianceListQueryOptions, complianceSummaryQueryOptions } from './query-options.js';
/**
 * Hook that returns compliance items using suspense.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 *
 * @example
 * ```tsx
 * const { data } = useComplianceListQuery(runtime)
 * ```
 */
export function useComplianceListQuery(runtime) {
    return useSuspenseQuery(complianceListQueryOptions(runtime));
}
export function useComplianceSummaryQuery(runtime, patientId) {
    return useSuspenseQuery(complianceSummaryQueryOptions(runtime, patientId));
}
