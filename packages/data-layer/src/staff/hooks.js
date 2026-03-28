/**
 * Shared TanStack Query hooks for the staff domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useSuspenseQuery } from '@tanstack/react-query';
import { staffListQueryOptions } from './query-options.js';
/**
 * Hook that returns the list of staff members.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 *
 * @example
 * ```tsx
 * const { data } = useStaffListQuery(runtime)
 * ```
 */
export function useStaffListQuery(runtime, input = {}) {
    return useSuspenseQuery(staffListQueryOptions(runtime, input));
}
