/**
 * Tenant-safe compliance server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */
import { createServerFn } from '@tanstack/react-start';
import { queryOptions } from '@tanstack/react-query';
import { tenantFunctionMiddleware } from './middleware/tenant-context';
import { fetchTenantCompliance } from '../server/compliance-data';
// Query key factory for compliance
export const complianceKeys = {
    all: ['compliance'],
    list: () => [...complianceKeys.all, 'list'],
};
// Query options for compliance list - used in loader and component
export const complianceListQueryOptions = queryOptions({
    queryKey: complianceKeys.list(),
    queryFn: () => listComplianceServerFn(),
    staleTime: 30_000,
});
/**
 * Server function that returns compliance items for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listComplianceServerFn = createServerFn({ method: 'GET' })
    .middleware([tenantFunctionMiddleware])
    .handler(async ({ context }) => {
    const ctx = context;
    return fetchTenantCompliance({
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
    });
});
