/**
 * Shared TanStack Query hooks for the tenant domain.
 *
 * Depends only on `@tanstack/react-query` and the shared runtime interface.
 * No surface-local imports (no `zod`, no `@supabase/supabase-js`, etc.).
 */
import { useQuery } from '@tanstack/react-query';
import { tenantSessionQueryOptions } from './query-options.js';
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
export function useTenantSessionQuery(runtime) {
    return useQuery(tenantSessionQueryOptions(runtime));
}
