/**
 * Shared TanStack Query hooks for the tenant domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */

import { useQuery, type UseQueryResult, type UndefinedInitialDataOptions } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { TenantSession } from '../contracts/tenant.js'
import { tenantSessionQueryOptions } from './query-options.js'

/**
 * Hook that returns the current tenant session.
 *
 * @param runtime - Surface-local adapter implementing `DataLayerRuntime`.
 *
 * @example
 * ```tsx
 * const { data: session } = useTenantSessionQuery(runtime)
 * ```
 */
export function useTenantSessionQuery(
  runtime: DataLayerRuntime,
): UseQueryResult<TenantSession | null> {
  return useQuery(
    tenantSessionQueryOptions(runtime) as UndefinedInitialDataOptions<TenantSession | null>,
  )
}
