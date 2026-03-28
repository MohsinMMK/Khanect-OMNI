/**
 * Shared TanStack Query hooks for the wards domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { WardsListInput, WardsListResponse } from '../contracts/wards.js'
import { wardsListQueryOptions } from './query-options.js'

/**
 * Hook that returns wards list with bed occupancy using suspense.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 * @param input - Optional pagination input.
 *
 * @example
 * ```tsx
 * const { data } = useWardsListQuery(runtime)
 * ```
 */
export function useWardsListQuery(
  runtime: DataLayerRuntime,
  input?: WardsListInput,
): UseSuspenseQueryResult<WardsListResponse> {
  return useSuspenseQuery(wardsListQueryOptions(runtime, input))
}
