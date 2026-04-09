/**
 * Tenant-safe patient server functions for web-vite (TanStack Start).
 *
 * All functions derive tenant scope from middleware context — not from
 * client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  CreatePatientInputSchema,
  PatientListInputSchema,
  type PatientListResult,
  type PatientDetail,
  type CreatePatientInput,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchTenantPatients,
  fetchTenantPatientById,
  insertTenantPatient,
} from "../server/patients-data";
import { checkAuthorization } from "../auth/check";

const PatientByIdInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
});

/**
 * Server function that returns the list of patients for the current tenant.
 * Requires patient.read permission at tenant level.
 */
export const listPatientsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "patient.read",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(PatientListInputSchema, input))
  .handler(async ({ context, data }): Promise<PatientListResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantPatients({
      tenantId: ctx.tenantId,
      input: data,
    });
  });

/**
 * Server function that returns a single patient by ID.
 * Validates the ID with Valibot UUID schema and checks patient.read permission.
 */
export const getPatientByIdServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(PatientByIdInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: v.InferOutput<typeof PatientByIdInputSchema>;
    }): Promise<PatientDetail> => {
      const ctx = context as TenantFunctionContext;

      // Resource-level authorization check
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.read",
        resource: { type: "patient", id: data.id },
        patientId: data.id,
      });

      if (!decision.allowed) {
        throw new Error(
          JSON.stringify({
            type: "authorization_denied",
            action: "patient.read",
            resource: { type: "patient", id: data.id },
          }),
        );
      }

      return fetchTenantPatientById({
        tenantId: ctx.tenantId,
        id: data.id,
      });
    },
  );

/**
 * Server function to create a new patient.
 * Defense-in-depth: .inputValidator() gates with same schema used on client.
 * Requires patient.write permission at tenant level.
 */
export const createPatientServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "patient.register",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(CreatePatientInputSchema, input))
  .handler(
    async ({ context, data }: { context: TenantFunctionContext; data: CreatePatientInput }) => {
      const ctx = context as TenantFunctionContext;
      return insertTenantPatient({ tenantId: ctx.tenantId, data });
    },
  );
