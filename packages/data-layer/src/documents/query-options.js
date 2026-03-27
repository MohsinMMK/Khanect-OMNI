/**
 * TanStack Query option builders for the documents domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */
import { queryOptions } from '@tanstack/react-query';
import { documentsKeys } from '../query/keys.js';
/**
 * Returns TanStack Query options for fetching documents.
 *
 * Tenant scope is managed inside the runtime.
 */
export function documentsListQueryOptions(runtime) {
    return queryOptions({
        queryKey: documentsKeys.list(),
        queryFn: () => runtime.documents.list(),
        staleTime: 30_000,
    });
}
