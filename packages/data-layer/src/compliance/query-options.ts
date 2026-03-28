/**
 * TanStack Query option builders for the compliance domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import { queryOptions } from '@tanstack/react-query'
import { complianceKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { ComplianceItem, ComplianceSummary } from '../contracts/compliance.js'

/**
 * Returns TanStack Query options for fetching compliance items.
 *
 * Tenant scope is managed inside the runtime.
 */
export function complianceListQueryOptions(runtime: DataLayerRuntime) {
  return queryOptions<ComplianceItem[]>({
    queryKey: complianceKeys.list(),
    queryFn: () => runtime.compliance.list(),
    staleTime: 30_000,
  })
}

/**
 * Returns TanStack Query options for fetching a patient's compliance summary.
 *
 * Used by patient mobile app for the compliance summary screen.
 * Summary includes consent status, DPDP compliance, and ABDM linkage status.
 */
export function complianceSummaryQueryOptions(runtime: DataLayerRuntime, patientId: string) {
  return queryOptions<ComplianceSummary>({
    queryKey: complianceKeys.summary(patientId),
    queryFn: () => runtime.compliance.summary(patientId),
    staleTime: 30_000,
  })
}
