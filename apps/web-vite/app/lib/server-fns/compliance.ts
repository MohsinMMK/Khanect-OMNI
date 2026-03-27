/**
 * Tenant-safe compliance server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import { fetchTenantCompliance, type ComplianceListResult } from '../server/compliance-data'

// Query key factory for compliance
export const complianceKeys = {
  all: ['compliance'] as const,
  list: (tenantId: string) => [...complianceKeys.all, 'list', tenantId] as const,
}

// Query options for compliance list - used in loader and component
export const complianceListQueryOptions = (tenantId: string) =>
  queryOptions<ComplianceListResult>({
    queryKey: complianceKeys.list(tenantId),
    queryFn: async () => {
      return listComplianceServerFn({})
    },
    staleTime: 30_000,
  })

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
