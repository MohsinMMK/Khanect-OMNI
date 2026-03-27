/**
 * Tenant-safe billing server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import { fetchTenantBilling, type BillingListResult } from '../server/billing-data'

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
