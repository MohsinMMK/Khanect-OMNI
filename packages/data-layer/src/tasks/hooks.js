import { useSuspenseQuery } from '@tanstack/react-query';
import { tasksListQueryOptions } from './query-options.js';
export function useTasksListQuery(runtime, input) {
    return useSuspenseQuery(tasksListQueryOptions(runtime, input));
}
