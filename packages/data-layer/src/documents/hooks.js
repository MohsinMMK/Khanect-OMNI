/**
 * Shared TanStack Query hooks for the documents domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useSuspenseQuery } from '@tanstack/react-query';
import { documentsListQueryOptions } from './query-options.js';
/**
 * Hook that returns documents using suspense.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 *
 * @example
 * ```tsx
 * const { data } = useDocumentsListQuery(runtime)
 * ```
 */
export function useDocumentsListQuery(runtime) {
    return useSuspenseQuery(documentsListQueryOptions(runtime));
}
