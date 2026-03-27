/**
 * Shared TanStack Query hooks for the statistics domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useSuspenseQuery } from '@tanstack/react-query';
import { statisticsOverviewQueryOptions } from './query-options.js';
/**
 * Hook that returns dashboard statistics using suspense.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 *
 * @example
 * ```tsx
 * const { data } = useStatisticsOverviewQuery(runtime)
 * ```
 */
export function useStatisticsOverviewQuery(runtime) {
    return useSuspenseQuery(statisticsOverviewQueryOptions(runtime));
}
