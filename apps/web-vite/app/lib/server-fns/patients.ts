/**
 * Tenant-safe patient server functions for web-vite (TanStack Start).
 *
 * All functions derive tenant scope from middleware context — not from
 * client-supplied parameters.
 */

import { createServerFn } from '@tanstack/react-start'
import * as v from 'valibot'
import {
  PatientListInputSchema,
  type PatientListResult,
  type PatientDetail,
} from '@khanect/data-layer'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import { createAuthorizationMiddleware } from './middleware/authorization'
import { fetchTenantPatients, fetchTenantPatientById } from '../server/patients-data'
import { checkAuthorization } from '../auth/check'

const PatientByIdInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
})

/**
 * Server function that returns the list of patients for the current tenant.
 * Requires patient.read permission at tenant level.
 */
export const listPatientsServerFn = createServerFn({ method: 'GET' })
  .middleware([
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: 'patient.read',
      getResource: () => ({ type: 'tenant', id: '' }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(PatientListInputSchema, input))
  .handler(async ({ context, data }): Promise<PatientListResult> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantPatients({
      tenantId: ctx.tenantId,
      input: data,
    })
  })

/**
 * Server function that returns a single patient by ID.
 * Validates the ID with Valibot UUID schema and checks patient.read permission.
 */
export const getPatientByIdServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(PatientByIdInputSchema, input))
  .handler(async ({ context, data }: { context: TenantFunctionContext; data: v.InferOutput<typeof PatientByIdInputSchema> }): Promise<PatientDetail> => {
    const ctx = context as TenantFunctionContext

    // Resource-level authorization check
    const decision = await checkAuthorization({
      userId: ctx.userId,
      tenantId: ctx.tenantId,
      action: 'patient.read',
      resource: { type: 'patient', id: data.id },
      patientId: data.id,
    })

    if (!decision.allowed) {
      throw new Error(JSON.stringify({
        type: 'authorization_denied',
        action: 'patient.read',
        resource: { type: 'patient', id: data.id },
      }))
    }

    return fetchTenantPatientById({
      tenantId: ctx.tenantId,
      id: data.id,
    })
  })
