import { queryOptions } from '@tanstack/react-query';
import { alertsKeys } from '../query/keys.js';
export function alertsListQueryOptions(runtime, input) {
    return queryOptions({
        queryKey: alertsKeys.list(input),
        queryFn: () => runtime.alerts.list(input),
        staleTime: 30000,
    });
}
