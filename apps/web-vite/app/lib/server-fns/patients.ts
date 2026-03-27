/**
 * Tenant-safe patient server functions for web-vite (TanStack Start).
 *
 * All functions derive tenant scope from middleware context — not from
 * client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import * as v from 'valibot'
import type { PatientListResult, PatientDetail } from '@khanect/data-layer'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import { fetchTenantPatients, fetchTenantPatientById } from '../server/patients-data'

const PatientByIdInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
})

/**
 * Server function that returns the list of patients for the current tenant.
 */
export const listPatientsServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }): Promise<PatientListResult> => {
    const ctx = context as TenantFunctionContext
    const result = await fetchTenantPatients({
      tenantId: ctx.tenantId,
    })
    return {
      patients: result.patients,
      warning: result.warning,
    }
  })

/**
 * Server function that returns a single patient by ID.
 * Validates the ID with Valibot UUID schema.
 */
export const getPatientByIdServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(PatientByIdInputSchema, input))
  .handler(async ({ context, data }: { context: TenantFunctionContext; data: v.InferOutput<typeof PatientByIdInputSchema> }): Promise<PatientDetail> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantPatientById({
      tenantId: ctx.tenantId,
      id: data.id,
    })
  })
