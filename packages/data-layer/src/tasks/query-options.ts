/**
 * TanStack Query option builders for the tasks domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import { queryOptions } from '@tanstack/react-query'
import { tasksKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { TaskListInput, TaskListResponse } from '../contracts/tasks.js'

/**
 * Returns TanStack Query options for listing tasks.
 *
 * Tenant scope is managed inside the runtime.
 */
export function tasksListQueryOptions(runtime: DataLayerRuntime, input?: TaskListInput) {
  return queryOptions<TaskListResponse>({
    queryKey: tasksKeys.list(input),
    queryFn: () => runtime.tasks.list(input),
    staleTime: 30_000,
  })
}
