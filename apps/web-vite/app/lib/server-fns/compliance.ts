/**
 * Tenant-safe compliance server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import { fetchTenantCompliance, type ComplianceListResult } from '../server/compliance-data'

/**
 * Server function that returns compliance items for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listComplianceServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<ComplianceListResult> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantCompliance({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    })
  })
