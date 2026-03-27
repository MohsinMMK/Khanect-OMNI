/**
 * Shared TanStack Query hooks for the billing domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { BillingRecord } from '../contracts/billing.js'
import { billingListQueryOptions } from './query-options.js'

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
export function useBillingListQuery(
  runtime: DataLayerRuntime,
): UseSuspenseQueryResult<BillingRecord[]> {
  return useSuspenseQuery(billingListQueryOptions(runtime))
}
