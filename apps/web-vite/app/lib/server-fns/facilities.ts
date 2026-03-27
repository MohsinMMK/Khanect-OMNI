/**
 * Tenant-safe facilities server functions for web-vite (TanStack Start).
 *
 * All functions derive tenant scope from middleware context — not from
 * client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import * as v from 'valibot'
import {
  FacilitiesJobListInputSchema,
  FacilitiesAlertListInputSchema,
  FacilitiesHistoryListInputSchema,
  type FacilitiesJobListResult,
  type FacilitiesAlertListResult,
  type FacilitiesHistoryListResult,
} from '@khanect/data-layer'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import {
  fetchTenantFacilitiesJobs,
  fetchTenantFacilitiesAlerts,
  fetchTenantFacilitiesHistory,
} from '../server/facilities-data'

/**
 * Server function that returns facilities jobs for the current tenant.
 */
export const listFacilitiesJobsServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(FacilitiesJobListInputSchema, input))
  .handler(async ({ context, data }): Promise<FacilitiesJobListResult> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantFacilitiesJobs({
      tenantId: ctx.tenantId,
      profileId: ctx.userId,
      role: ctx.role,
      input: data,
    })
  })

/**
 * Server function that returns facilities alerts for the current tenant.
 */
export const listFacilitiesAlertsServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(FacilitiesAlertListInputSchema, input))
  .handler(async ({ context, data }): Promise<FacilitiesAlertListResult> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantFacilitiesAlerts({
      tenantId: ctx.tenantId,
      input: data,
    })
  })

/**
 * Server function that returns facilities history for the current tenant.
 */
export const listFacilitiesHistoryServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(FacilitiesHistoryListInputSchema, input))
  .handler(async ({ context, data }): Promise<FacilitiesHistoryListResult> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantFacilitiesHistory({
      tenantId: ctx.tenantId,
      profileId: ctx.userId,
      role: ctx.role,
      input: data,
    })
  })
