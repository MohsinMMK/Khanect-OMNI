/**
 * Shared TanStack Query hooks for the compliance domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { ComplianceItem } from '../contracts/compliance.js'
import { complianceListQueryOptions } from './query-options.js'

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
export function useComplianceListQuery(
  runtime: DataLayerRuntime,
): UseSuspenseQueryResult<ComplianceItem[]> {
  return useSuspenseQuery(complianceListQueryOptions(runtime))
}
