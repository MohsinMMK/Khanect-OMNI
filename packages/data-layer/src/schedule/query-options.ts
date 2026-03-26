/**
 * TanStack Query option builders for the schedule domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import { queryOptions, type MutationOptions } from '@tanstack/react-query'
import { scheduleKeys } from '../query/keys.js'
import type { DataLayerRuntime, ScheduleWindowResult } from '../runtime/types.js'
import type {
  ScheduleEvent,
  ScheduleFormOptions,
  ScheduleSetStatusInput,
  ScheduleWindowInput,
} from '../contracts/schedule.js'

/**
 * Returns TanStack Query options for fetching schedule events in a time window.
 *
 * Tenant scope is managed inside the runtime; the input only carries
 * date-range + optional filters.
 */
export function scheduleWindowQueryOptions(
  runtime: DataLayerRuntime,
  input: ScheduleWindowInput,
) {
  return queryOptions<ScheduleWindowResult>({
    queryKey: scheduleKeys.window(input),
    queryFn: () => runtime.schedule.listWindow(input),
    staleTime: 30_000,
  })
}

/**
 * Returns TanStack Query options for fetching patient/provider form options
 * scoped to a given tenant.
 */
export function scheduleFormOptionsQueryOptions(
  runtime: DataLayerRuntime,
  tenantId: string,
) {
  return queryOptions<ScheduleFormOptions>({
    queryKey: scheduleKeys.formOptions(tenantId),
    queryFn: () => runtime.schedule.listFormOptions(tenantId),
    staleTime: 60_000,
  })
}

/**
 * Returns TanStack Mutation options for updating the status of a schedule event.
 *
 * The mutation always resolves with the updated `ScheduleEvent` from the runtime.
 */
export function setScheduleEventStatusMutationOptions(
  runtime: DataLayerRuntime,
): MutationOptions<ScheduleEvent, Error, ScheduleSetStatusInput> {
  return {
    mutationFn: (input: ScheduleSetStatusInput) => runtime.schedule.setStatus(input),
  }
}
