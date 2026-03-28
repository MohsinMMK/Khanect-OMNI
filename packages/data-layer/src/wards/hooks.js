import { useSuspenseQuery } from '@tanstack/react-query';
import { wardsListQueryOptions } from './query-options.js';
export function useWardsListQuery(runtime, input) {
    return useSuspenseQuery(wardsListQueryOptions(runtime, input));
}
