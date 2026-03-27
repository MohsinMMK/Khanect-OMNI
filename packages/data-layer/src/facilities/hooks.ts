/**
 * Shared TanStack Query hooks for the facilities domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import {
  useSuspenseQuery,
  type UseSuspenseQueryResult,
} from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  FacilitiesJob,
  FacilitiesAlert,
  FacilitiesJobListInput,
  FacilitiesAlertListInput,
  FacilitiesHistoryListInput,
} from '../contracts/facilities.js'
import {
  facilitiesJobsQueryOptions,
  facilitiesAlertsQueryOptions,
  facilitiesHistoryQueryOptions,
} from './query-options.js'

export interface FacilitiesJobListResult {
  jobs: FacilitiesJob[]
  warning?: string
}

export interface FacilitiesAlertListResult {
  alerts: FacilitiesAlert[]
  warning?: string
}

export interface FacilitiesHistoryListResult {
  items: Array<{ id: string; action: string; timestamp: string }>
  warning?: string
}

/**
 * Hook that returns facilities jobs using suspense.
 */
export function useFacilitiesJobsSuspenseQuery(
  runtime: DataLayerRuntime,
  input: FacilitiesJobListInput = {},
): UseSuspenseQueryResult<FacilitiesJobListResult> {
  return useSuspenseQuery(facilitiesJobsQueryOptions(runtime, input))
}

/**
 * Hook that returns facilities alerts using suspense.
 */
export function useFacilitiesAlertsSuspenseQuery(
  runtime: DataLayerRuntime,
  input: FacilitiesAlertListInput = {},
): UseSuspenseQueryResult<FacilitiesAlertListResult> {
  return useSuspenseQuery(facilitiesAlertsQueryOptions(runtime, input))
}

/**
 * Hook that returns facilities history using suspense.
 */
export function useFacilitiesHistorySuspenseQuery(
  runtime: DataLayerRuntime,
  input: FacilitiesHistoryListInput = {},
): UseSuspenseQueryResult<FacilitiesHistoryListResult> {
  return useSuspenseQuery(facilitiesHistoryQueryOptions(runtime, input))
}
