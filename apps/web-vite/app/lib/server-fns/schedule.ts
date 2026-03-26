/**
 * Tenant-safe schedule server functions for web-vite (TanStack Start).
 *
 * All read functions derive tenant scope from middleware context — not from
 * route props or client-supplied parameters. The mutation uses audit middleware
 * and preserves explicit `.eq('tenant_id', ...)` tenant filters in the
 * underlying server/schedule-data layer.
 */

import { createServerFn } from '@tanstack/react-start'
import * as v from 'valibot'
import {
  ScheduleWindowInputSchema,
  ScheduleSetStatusInputSchema,
  type ScheduleFormOptions,
} from '@khanect/data-layer'
import { tenantFunctionMiddleware } from './middleware/tenant-context'
import { auditMutationMiddleware } from './middleware/audit'
import {
  fetchTenantScheduleWindow,
  fetchTenantScheduleFormOptions,
  setTenantScheduleEventStatus,
  type ScheduleWindowResult,
} from '../server/schedule-data'

// ---------------------------------------------------------------------------
// listScheduleWindowServerFn
// ---------------------------------------------------------------------------

/**
 * Server function that returns schedule events for a time window.
 * Tenant is resolved from middleware — not trusted from input.
 */
export const listScheduleWindowServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(ScheduleWindowInputSchema, input))
  .handler(async ({ context, data }): Promise<ScheduleWindowResult> => {
    return fetchTenantScheduleWindow({
      tenantId: (context as { tenantId: string }).tenantId,
      profileId: (context as { userId: string }).userId,
      role: (context as { role: string }).role,
      from: new Date(data.from),
      to: new Date(data.to),
    })
  })

// ---------------------------------------------------------------------------
// listScheduleFormOptionsServerFn
// ---------------------------------------------------------------------------

/**
 * Server function that returns patient/provider options for schedule forms.
 * Tenant is resolved from middleware.
 */
export const listScheduleFormOptionsServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<ScheduleFormOptions> => {
    const result = await fetchTenantScheduleFormOptions(
      (context as { tenantId: string }).tenantId,
    )
    return {
      patients: result.patients,
      providers: result.providers,
      warning: result.warning ?? undefined,
    }
  })

// ---------------------------------------------------------------------------
// setScheduleEventStatusServerFn
// ---------------------------------------------------------------------------

/**
 * Server function that updates a schedule event's status.
 * Uses audit middleware and applies explicit tenant_id filter in the data layer.
 */
export const setScheduleEventStatusServerFn = createServerFn({ method: 'POST' })
  .middleware([tenantFunctionMiddleware, auditMutationMiddleware])
  .inputValidator((input: unknown) => v.parse(ScheduleSetStatusInputSchema, input))
  .handler(async ({ context, data }): Promise<{ success: true }> => {
    await setTenantScheduleEventStatus({
      tenantId: (context as { tenantId: string }).tenantId,
      id: data.id,
      status: data.status,
    })
    return { success: true }
  })
