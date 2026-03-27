/**
 * Shared TanStack Query hooks for the documents domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { Document } from '../contracts/documents.js'
import { documentsListQueryOptions } from './query-options.js'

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
export function useDocumentsListQuery(
  runtime: DataLayerRuntime,
): UseSuspenseQueryResult<Document[]> {
  return useSuspenseQuery(documentsListQueryOptions(runtime))
}
