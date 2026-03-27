/**
 * Tenant-safe documents server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import { queryOptions } from '@tanstack/react-query'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import { fetchTenantDocuments, type DocumentsListResult } from '../server/documents-data'

// Query key factory for documents
export const documentsKeys = {
  all: ['documents'] as const,
  list: (tenantId: string) => [...documentsKeys.all, 'list', tenantId] as const,
}

// Query options for documents list - used in loader and component
export const documentsListQueryOptions = (tenantId: string) =>
  queryOptions<DocumentsListResult>({
    queryKey: documentsKeys.list(tenantId),
    queryFn: async () => {
      return listDocumentsServerFn({})
    },
    staleTime: 30_000,
  })

/**
 * Server function that returns documents for the current tenant.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listDocumentsServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<DocumentsListResult> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantDocuments({
      tenantId: ctx.tenantId,
      userId: ctx.userId,
      role: ctx.role,
    })
  })
