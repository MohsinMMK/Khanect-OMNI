/**
 * Shared TanStack Query hooks for the schedule domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UndefinedInitialDataOptions,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import type { DataLayerRuntime, ScheduleWindowResult } from '../runtime/types.js'
import type {
  ScheduleEvent,
  ScheduleFormOptions,
  ScheduleSetStatusInput,
  ScheduleWindowInput,
} from '../contracts/schedule.js'
import { scheduleKeys } from '../query/keys.js'
import {
  scheduleFormOptionsQueryOptions,
  scheduleWindowQueryOptions,
  setScheduleEventStatusMutationOptions,
} from './query-options.js'

/**
 * Hook that returns schedule events for a given time window.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 * @param input   - Window bounds + optional filters (providerId, patientId, status, …).
 *
 * @example
 * ```tsx
 * const { data } = useScheduleWindowQuery(runtime, { from, to })
 * ```
 */
export function useScheduleWindowQuery(
  runtime: DataLayerRuntime,
  input: ScheduleWindowInput,
): UseQueryResult<ScheduleWindowResult> {
  return useQuery(
    scheduleWindowQueryOptions(runtime, input) as UndefinedInitialDataOptions<ScheduleWindowResult>,
  )
}

/**
 * Hook that returns patient and provider options for schedule creation forms.
 *
 * @param runtime  - Surface-local adapter implementing `DataLayerRuntime`.
 * @param tenantId - The current tenant UUID (obtained from the session).
 */
export function useScheduleFormOptionsQuery(
  runtime: DataLayerRuntime,
  tenantId: string,
): UseQueryResult<ScheduleFormOptions> {
  return useQuery(
    scheduleFormOptionsQueryOptions(runtime, tenantId) as UndefinedInitialDataOptions<ScheduleFormOptions>,
  )
}

/**
 * Hook that provides a mutation for updating a schedule event's status.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 *
 * @example
 * ```tsx
 * const mutation = useSetScheduleEventStatusMutation(runtime)
 * mutation.mutate({ id, status: 'confirmed' })
 * ```
 */
export function useSetScheduleEventStatusMutation(
  runtime: DataLayerRuntime,
): UseMutationResult<ScheduleEvent, Error, ScheduleSetStatusInput> {
  const queryClient = useQueryClient()
  return useMutation({
    ...setScheduleEventStatusMutationOptions(runtime),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.all })
    },
  })
}
