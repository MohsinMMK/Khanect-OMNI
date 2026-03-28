import { useSuspenseQuery } from '@tanstack/react-query';
import { alertsListQueryOptions } from './query-options.js';
export function useAlertsListQuery(runtime, input) {
    return useSuspenseQuery(alertsListQueryOptions(runtime, input));
}
