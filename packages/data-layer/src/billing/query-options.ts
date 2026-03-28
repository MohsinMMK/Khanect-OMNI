/**
 * TanStack Query option builders for the billing domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import { queryOptions } from '@tanstack/react-query'
import { billingKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { BillingRecord, BillingSummary } from '../contracts/billing.js'

/**
 * Returns TanStack Query options for fetching billing records.
 *
 * Tenant scope is managed inside the runtime.
 */
export function billingListQueryOptions(runtime: DataLayerRuntime) {
  return queryOptions<BillingRecord[]>({
    queryKey: billingKeys.list(),
    queryFn: () => runtime.billing.list(),
    staleTime: 30_000,
  })
}

/**
 * Returns TanStack Query options for fetching a patient's billing summary.
 *
 * Used by patient mobile app for the billing summary screen.
 */
export function billingSummaryQueryOptions(runtime: DataLayerRuntime, patientId: string) {
  return queryOptions<BillingSummary>({
    queryKey: billingKeys.summary(patientId),
    queryFn: () => runtime.billing.summary(patientId),
    staleTime: 30_000,
  })
}
