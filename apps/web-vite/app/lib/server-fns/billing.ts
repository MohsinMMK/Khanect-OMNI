/**
 * Tenant-safe billing server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import { fetchTenantBilling, type BillingListResult } from '../server/billing-data'

// Query key factory for billing
export const billingKeys = {
  all: ['billing'] as const,
  list: (tenantId: string) => [...billingKeys.all, 'list', tenantId] as const,
}

// Query options for billing list - used in loader and component
export const billingListQueryOptions = (tenantId: string) =>
  queryOptions<BillingListResult>({
    queryKey: billingKeys.list(tenantId),
    queryFn: async () => {
      // Server function will be called with proper context
      return listBillingServerFn({})
    },
    staleTime: 30_000,
  })

/**
 * Server function that returns billing records for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listBillingServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<BillingListResult> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantBilling({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    })
  })
