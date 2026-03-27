/**
 * Shared TanStack Query hooks for the staff domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime, StaffListResult } from '../runtime/types.js'
import type { StaffListInput } from '../contracts/staff.js'
import { staffListQueryOptions } from './query-options.js'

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
export function useStaffListQuery(
  runtime: DataLayerRuntime,
  input: StaffListInput = {},
): UseSuspenseQueryResult<StaffListResult> {
  return useSuspenseQuery(staffListQueryOptions(runtime, input))
}
