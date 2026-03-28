/**
 * Shared TanStack Query hooks for the mobile alerts domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { AlertsListInput, AlertsListResponse } from '../contracts/alerts.js'
import { alertsListQueryOptions } from './query-options.js'

/**
 * Hook that returns mobile alerts list using suspense.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 * @param input - Optional filter/pagination input.
 *
 * @example
 * ```tsx
 * const { data } = useAlertsListQuery(runtime)
 * ```
 */
export function useAlertsListQuery(
  runtime: DataLayerRuntime,
  input?: AlertsListInput,
): UseSuspenseQueryResult<AlertsListResponse> {
  return useSuspenseQuery(alertsListQueryOptions(runtime, input))
}
