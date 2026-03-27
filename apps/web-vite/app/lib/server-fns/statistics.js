/**
 * Tenant-safe statistics server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */
import { createServerFn } from '@tanstack/react-start';
import { queryOptions } from '@tanstack/react-query';
import { tenantFunctionMiddleware } from './middleware/tenant-context';
import { fetchTenantDashboardStats } from '../server/statistics-data';
// Query key factory for statistics
export const statisticsKeys = {
    all: ['statistics'],
    overview: () => [...statisticsKeys.all, 'overview'],
};
// Query options for statistics overview - used in loader and component
export const statisticsOverviewQueryOptions = queryOptions({
    queryKey: statisticsKeys.overview(),
    queryFn: () => getDashboardStatsServerFn(),
    staleTime: 30_000,
});
/**
 * Server function that returns dashboard statistics for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const getDashboardStatsServerFn = createServerFn({ method: 'GET' })
    .middleware([tenantFunctionMiddleware])
    .handler(async ({ context }) => {
    const ctx = context;
    return fetchTenantDashboardStats({
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
    });
});
