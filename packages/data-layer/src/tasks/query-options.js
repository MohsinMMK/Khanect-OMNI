import { queryOptions } from '@tanstack/react-query';
import { tasksKeys } from '../query/keys.js';
export function tasksListQueryOptions(runtime, input) {
    return queryOptions({
        queryKey: tasksKeys.list(input),
        queryFn: () => runtime.tasks.list(input),
        staleTime: 30000,
    });
}
