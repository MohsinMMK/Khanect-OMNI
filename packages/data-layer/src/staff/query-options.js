/**
 * TanStack Query option builders for the staff domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */
import { queryOptions } from '@tanstack/react-query';
import { staffKeys } from '../query/keys.js';
/**
 * Returns TanStack Query options for fetching the list of staff members.
 *
 * Tenant scope is managed inside the runtime.
 */
export function staffListQueryOptions(runtime, input = {}) {
    return queryOptions({
        queryKey: staffKeys.list(input),
        queryFn: () => runtime.staff.list(input),
        staleTime: 30_000,
    });
}
