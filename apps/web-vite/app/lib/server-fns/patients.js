/**
 * Tenant-safe patient server functions for web-vite (TanStack Start).
 *
 * All functions derive tenant scope from middleware context — not from
 * client-supplied parameters.
 */
import { createServerFn } from '@tanstack/react-start';
import * as v from 'valibot';
import { tenantFunctionMiddleware } from './middleware/tenant-context';
import { fetchTenantPatients, fetchTenantPatientById } from '../server/patients-data';
const PatientByIdInputSchema = v.object({
    id: v.pipe(v.string(), v.uuid()),
});
/**
 * Server function that returns the list of patients for the current tenant.
 */
export const listPatientsServerFn = createServerFn({ method: 'GET' })
    .middleware([tenantFunctionMiddleware])
    .handler(async ({ context }) => {
    const ctx = context;
    const patients = await fetchTenantPatients({
        tenantId: ctx.tenantId,
    });
    return {
        patients,
        warning: undefined,
    };
});
/**
 * Server function that returns a single patient by ID.
 * Validates the ID with Valibot UUID schema.
 */
export const getPatientByIdServerFn = createServerFn({ method: 'GET' })
    .middleware([tenantFunctionMiddleware])
    .validator((input) => v.parse(PatientByIdInputSchema, input))
    .handler(async ({ context, data }) => {
    const ctx = context;
    return fetchTenantPatientById({
        tenantId: ctx.tenantId,
        id: data.id,
    });
});
