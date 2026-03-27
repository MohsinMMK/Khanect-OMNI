/**
 * Tenant-safe staff server functions for web-vite (TanStack Start).
 *
 * All functions derive tenant scope from middleware context — not from
 * client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import type { StaffListResult } from '@khanect/data-layer'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import { fetchTenantStaff } from '../server/staff-data'

/**
 * Server function that returns the list of staff members for the current tenant.
 */
export const listStaffServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<StaffListResult> => {
    const ctx = context as TenantFunctionContext
    const result = await fetchTenantStaff({
      tenantId: ctx.tenantId,
    })
    return {
      staff: result.staff,
      warning: result.warning,
    }
  })
