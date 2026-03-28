/**
 * Shared TanStack Query hooks for the compliance domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { ComplianceItem, ComplianceSummary } from '../contracts/compliance.js'
import { complianceListQueryOptions, complianceSummaryQueryOptions } from './query-options.js'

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

/**
 * Hook that returns a patient's compliance summary using suspense.
 *
 * Used by patient mobile app for the compliance summary screen.
 * Includes consent status, DPDP compliance, and ABDM linkage status.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 * @param patientId - The patient's ID to fetch compliance summary for.
 *
 * @example
 * ```tsx
 * const { data } = useComplianceSummaryQuery(runtime, patientId)
 * ```
 */
export function useComplianceSummaryQuery(
  runtime: DataLayerRuntime,
  patientId: string,
): UseSuspenseQueryResult<ComplianceSummary> {
  return useSuspenseQuery(complianceSummaryQueryOptions(runtime, patientId))
}
