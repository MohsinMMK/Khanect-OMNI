/**
 * Shared TanStack Query hooks for the billing domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { BillingRecord, BillingSummary } from '../contracts/billing.js'
import { billingListQueryOptions, billingSummaryQueryOptions } from './query-options.js'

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

/**
 * Hook that returns a patient's billing summary using suspense.
 *
 * Used by patient mobile app for the billing summary screen.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 * @param patientId - The patient's ID to fetch billing summary for.
 *
 * @example
 * ```tsx
 * const { data } = useBillingSummaryQuery(runtime, patientId)
 * ```
 */
export function useBillingSummaryQuery(
  runtime: DataLayerRuntime,
  patientId: string,
): UseSuspenseQueryResult<BillingSummary> {
  return useSuspenseQuery(billingSummaryQueryOptions(runtime, patientId))
}
