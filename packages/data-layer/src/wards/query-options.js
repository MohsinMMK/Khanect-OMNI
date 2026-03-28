import { queryOptions } from '@tanstack/react-query';
import { wardsKeys } from '../query/keys.js';
export function wardsListQueryOptions(runtime, input) {
    return queryOptions({
        queryKey: wardsKeys.list(input),
        queryFn: () => runtime.wards.list(input),
        staleTime: 30000,
    });
}
