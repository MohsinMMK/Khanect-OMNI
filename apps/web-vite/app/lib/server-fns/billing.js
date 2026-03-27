/**
 * Tenant-safe billing server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */
import { createServerFn } from '@tanstack/react-start';
import { queryOptions } from '@tanstack/react-query';
import { tenantFunctionMiddleware } from './middleware/tenant-context';
import { fetchTenantBilling } from '../server/billing-data';
// Query key factory for billing
export const billingKeys = {
    all: ['billing'],
    list: () => [...billingKeys.all, 'list'],
};
// Query options for billing list - used in loader and component
export const billingListQueryOptions = queryOptions({
    queryKey: billingKeys.list(),
    queryFn: () => listBillingServerFn(),
    staleTime: 30_000,
});
/**
 * Server function that returns billing records for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listBillingServerFn = createServerFn({ method: 'GET' })
    .middleware([tenantFunctionMiddleware])
    .handler(async ({ context }) => {
    const ctx = context;
    return fetchTenantBilling({
        tenantId: ctx.tenantId,
        userId: ctx.userId,
        role: ctx.role,
    });
});
