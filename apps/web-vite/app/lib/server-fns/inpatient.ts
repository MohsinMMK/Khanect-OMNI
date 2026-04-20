import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  AdmitPatientInputSchema,
  DischargePatientInputSchema,
  UpdateBedStatusInputSchema,
} from "@khanect/data-layer";
import {
  admitTenantPatient,
  dischargeTenantPatient,
  updateTenantBedStatus,
} from "../server/inpatient-data";
import { logAuditEvent } from "./middleware/audit";

export const admitPatientServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "inpatient.admit",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(AdmitPatientInputSchema, input))
  .handler(async ({ context, data }) => {
    const ctx = context as TenantFunctionContext;
    try {
      const result = await admitTenantPatient(
        { tenantId: ctx.tenantId, userId: ctx.userId, role: ctx.role },
        data,
      );
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: data.patientId,
        resource_type: "inpatient",
        action: "admit_patient",
        data_categories: ["clinical_record"],
        metadata: { bedId: data.bedId, wardId: data.wardId },
      });
      return result;
    } catch {
      throw new Error("Failed to admit patient");
    }
  });

export const dischargePatientServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "inpatient.discharge",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(DischargePatientInputSchema, input))
  .handler(async ({ context, data }) => {
    const ctx = context as TenantFunctionContext;
    try {
      const result = await dischargeTenantPatient(
        { tenantId: ctx.tenantId, userId: ctx.userId, role: ctx.role },
        data,
      );
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: data.patientId,
        resource_type: "inpatient",
        action: "discharge_patient",
        data_categories: ["clinical_record"],
        metadata: {},
      });
      return result;
    } catch {
      throw new Error("Failed to discharge patient");
    }
  });

export const updateBedStatusServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "inpatient.bed.update",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(UpdateBedStatusInputSchema, input))
  .handler(async ({ context, data }) => {
    const ctx = context as TenantFunctionContext;
    try {
      const result = await updateTenantBedStatus(
        { tenantId: ctx.tenantId, userId: ctx.userId, role: ctx.role },
        data,
      );
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        resource_type: "inpatient",
        action: "update_bed_status",
        data_categories: ["facility_record"],
        metadata: { bedId: data.bedId, status: data.status },
      });
      return result;
    } catch {
      throw new Error("Failed to update bed status");
    }
  });
