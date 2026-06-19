/**
 * Shared TanStack Query hooks for the tasks domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useSuspenseQuery, useMutation, useQueryClient, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { TaskListInput, TaskListResponse, UpdateTaskInput } from '../contracts/tasks.js'
import { tasksListQueryOptions } from './query-options.js'
import { tasksKeys } from '../query/keys.js'

/**
 * Hook that returns task list using suspense.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 * @param input - Optional filter/pagination input.
 *
 * @example
 * ```tsx
 * const { data } = useTasksListQuery(runtime)
 * ```
 */
export function useTasksListQuery(
  runtime: DataLayerRuntime,
  input?: TaskListInput,
): UseSuspenseQueryResult<TaskListResponse> {
  return useSuspenseQuery(tasksListQueryOptions(runtime, input))
}

export function useUpdateTaskMutation(runtime: DataLayerRuntime) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateTaskInput) => runtime.tasks.update(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: tasksKeys.all })
    },
  })
}


