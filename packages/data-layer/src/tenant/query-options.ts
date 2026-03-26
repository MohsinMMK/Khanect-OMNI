/**
 * TanStack Query option builders for the tenant domain.
 *
 * Pure functions — no surface-specific imports. All transport is delegated to
 * the injected `DataLayerRuntime` so the same builders work on web and mobile.
 */

import type { QueryOptions } from '@tanstack/react-query'
import { tenantKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { TenantSession } from '../contracts/tenant.js'

/**
 * Returns TanStack Query options that resolve the current tenant session
 * via the runtime's `tenant.getSession()` method.
 *
 * Caches for 30 seconds; stale sessions are re-fetched in the background.
 */
export function tenantSessionQueryOptions(
  runtime: DataLayerRuntime,
): QueryOptions<TenantSession | null> {
  return {
    queryKey: tenantKeys.session(),
    queryFn: () => runtime.tenant.getSession(),
    staleTime: 30_000,
  }
}
