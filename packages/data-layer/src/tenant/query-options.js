/**
 * TanStack Query option builders for the tenant domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */
import { queryOptions } from '@tanstack/react-query';
import { tenantKeys } from '../query/keys.js';
/**
 * Returns TanStack Query options that resolve the current tenant session
 * via the runtime's `tenant.getSession()` method.
 *
 * Caches for 30 seconds; stale sessions are re-fetched in the background.
 */
export function tenantSessionQueryOptions(runtime) {
    return queryOptions({
        queryKey: tenantKeys.session(),
        queryFn: () => runtime.tenant.getSession(),
        staleTime: 30_000,
    });
}
