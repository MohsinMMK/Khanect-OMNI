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
  UpdatePatientInputSchema,
  CreatePatientVitalInputSchema,
  CreatePatientClinicalNoteInputSchema,
  CreatePatientDiagnosisInputSchema,
  CreatePatientMedicationInputSchema,
  UpdatePatientDiagnosisInputSchema,
  UpdatePatientClinicalNoteInputSchema,
  CreatePatientDocumentInputSchema,
  type PatientListResult,
  type PatientDetail,
  type PatientRecordDetail,
  type CreatePatientInput,
  type UpdatePatientInput,
  type CreatePatientVitalInput,
  type CreatePatientClinicalNoteInput,
  type CreatePatientDiagnosisInput,
  type CreatePatientMedicationInput,
  type UpdatePatientDiagnosisInput,
  type UpdatePatientClinicalNoteInput,
  type PatientMedicationsListResult,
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
  fetchTenantPatientRecordById,
  insertTenantPatient,
  fetchTenantPatientMedications,
  insertTenantPatientVital,
  insertTenantPatientClinicalNote,
  updateTenantPatientClinicalNote,
  insertTenantPatientDiagnosis,
  updateTenantPatientDiagnosis,
  insertTenantPatientMedication,
  updateTenantPatient,
  insertTenantPatientDocument,
  deleteTenantPatient,
} from "../server/patients-data";
import { getPatientDocumentSignedUrl } from "../server/documents-data";
import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { checkAuthorization } from "../auth/check";
import { logAuditEvent } from "./middleware/audit";

const PatientByIdInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
});

const DeletePatientInputSchema = v.object({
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

export const getPatientRecordByIdServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(PatientByIdInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: v.InferOutput<typeof PatientByIdInputSchema>;
    }): Promise<PatientRecordDetail> => {
      const ctx = context as TenantFunctionContext;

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

      const record = await fetchTenantPatientRecordById({
        tenantId: ctx.tenantId,
        id: data.id,
      });

      await logAuditEvent({
        event_type: "data_access",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: data.id,
        resource_type: "patient",
        resource_id: data.id,
        action: "read",
        data_categories: ["patient_profile", "clinical_record"],
        metadata: { source: "patient_record_detail" },
      });

      return record;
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

export const listPatientMedicationsServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(PatientByIdInputSchema, input))
  .handler(async ({ context, data }): Promise<PatientMedicationsListResult> => {
    const ctx = context as TenantFunctionContext;
    const decision = await checkAuthorization({
      userId: ctx.userId,
      tenantId: ctx.tenantId,
      action: "patient.read",
      resource: { type: "patient", id: data.id },
      patientId: data.id,
    });
    if (!decision.allowed) {
      throw new Error(JSON.stringify({ type: "authorization_denied", action: "patient.read" }));
    }
    return fetchTenantPatientMedications({ tenantId: ctx.tenantId, patientId: data.id });
  });

export const recordPatientVitalServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(CreatePatientVitalInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: CreatePatientVitalInput;
    }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_clinical",
        resource: { type: "patient", id: data.patientId },
        patientId: data.patientId,
      });
      if (!decision.allowed) {
        throw new Error(JSON.stringify({ type: "authorization_denied", action: "patient.write" }));
      }
      const { patientId, ...vitalData } = data;
      const vital = await insertTenantPatientVital({
        tenantId: ctx.tenantId,
        patientId,
        data: vitalData,
        actorUserId: ctx.userId,
      });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: patientId,
        resource_type: "patient_vital",
        resource_id: vital.id,
        action: "create_vital",
        data_categories: ["clinical_record"],
        metadata: {},
      });
      return vital;
    },
  );

export const addPatientClinicalNoteServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(CreatePatientClinicalNoteInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: CreatePatientClinicalNoteInput;
    }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_clinical",
        resource: { type: "patient", id: data.patientId },
        patientId: data.patientId,
      });
      if (!decision.allowed) {
        throw new Error(JSON.stringify({ type: "authorization_denied", action: "patient.write" }));
      }
      const { patientId, ...noteData } = data;
      const note = await insertTenantPatientClinicalNote({
        tenantId: ctx.tenantId,
        patientId,
        data: noteData,
        actorUserId: ctx.userId,
      });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: patientId,
        resource_type: "patient_clinical_note",
        resource_id: note.id,
        action: "create_note",
        data_categories: ["clinical_record"],
        metadata: { noteType: noteData.noteType },
      });
      return note;
    },
  );

export const updatePatientClinicalNoteServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(UpdatePatientClinicalNoteInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: UpdatePatientClinicalNoteInput;
    }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_clinical",
        resource: { type: "patient", id: data.patientId },
        patientId: data.patientId,
      });
      if (!decision.allowed) {
        throw new Error(JSON.stringify({ type: "authorization_denied", action: "patient.write" }));
      }
      const { patientId, id, ...noteData } = data;
      const note = await updateTenantPatientClinicalNote({
        tenantId: ctx.tenantId,
        patientId,
        id,
        data: noteData,
        actorUserId: ctx.userId,
      });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: patientId,
        resource_type: "patient_clinical_note",
        resource_id: note.id,
        action: "update_note",
        data_categories: ["clinical_record"],
        metadata: {},
      });
      return note;
    },
  );

export const addPatientDiagnosisServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(CreatePatientDiagnosisInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: CreatePatientDiagnosisInput;
    }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_clinical",
        resource: { type: "patient", id: data.patientId },
        patientId: data.patientId,
      });
      if (!decision.allowed) {
        throw new Error(JSON.stringify({ type: "authorization_denied", action: "patient.write" }));
      }
      const { patientId, ...diagData } = data;
      const diagnosis = await insertTenantPatientDiagnosis({
        tenantId: ctx.tenantId,
        patientId,
        data: diagData,
        actorUserId: ctx.userId,
      });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: patientId,
        resource_type: "patient_diagnosis",
        resource_id: diagnosis.id,
        action: "create_diagnosis",
        data_categories: ["clinical_record"],
        metadata: { code: diagData.code },
      });
      return diagnosis;
    },
  );

export const updatePatientDiagnosisServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(UpdatePatientDiagnosisInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: UpdatePatientDiagnosisInput;
    }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_clinical",
        resource: { type: "patient", id: data.patientId },
        patientId: data.patientId,
      });
      if (!decision.allowed) {
        throw new Error(JSON.stringify({ type: "authorization_denied", action: "patient.write" }));
      }
      return updateTenantPatientDiagnosis({
        tenantId: ctx.tenantId,
        patientId: data.patientId,
        id: data.id,
        status: data.status,
        actorUserId: ctx.userId,
      });
    },
  );

export const prescribeMedicationServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(CreatePatientMedicationInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: CreatePatientMedicationInput;
    }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_clinical",
        resource: { type: "patient", id: data.patientId },
        patientId: data.patientId,
      });
      if (!decision.allowed) {
        throw new Error(JSON.stringify({ type: "authorization_denied", action: "patient.write" }));
      }
      const { patientId, ...medData } = data;
      const medication = await insertTenantPatientMedication({
        tenantId: ctx.tenantId,
        patientId,
        data: medData,
        actorUserId: ctx.userId,
      });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: patientId,
        resource_type: "patient_medication",
        resource_id: medication.id,
        action: "create_medication",
        data_categories: ["clinical_record"],
        metadata: { name: medData.name },
      });
      return medication;
    },
  );

export const updatePatientServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(UpdatePatientInputSchema, input))
  .handler(
    async ({ context, data }: { context: TenantFunctionContext; data: UpdatePatientInput }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_profile",
        resource: { type: "patient", id: data.id },
        patientId: data.id,
      });
      if (!decision.allowed) {
        throw new Error(
          JSON.stringify({ type: "authorization_denied", action: "patient.edit_profile" }),
        );
      }
      const { id, ...updateData } = data;
      const patient = await updateTenantPatient({
        tenantId: ctx.tenantId,
        patientId: id,
        data: updateData,
        actorUserId: ctx.userId,
      });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: id,
        resource_type: "patient",
        resource_id: id,
        action: "update_patient",
        data_categories: ["patient_profile"],
        metadata: {},
      });
      return patient;
    },
  );

export const uploadPatientDocumentServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(CreatePatientDocumentInputSchema, input))
  .handler(async ({ context, data }) => {
    const ctx = context as TenantFunctionContext;
    const decision = await checkAuthorization({
      userId: ctx.userId,
      tenantId: ctx.tenantId,
      action: "patient.edit_clinical",
      resource: { type: "patient", id: data.patientId },
      patientId: data.patientId,
    });
    if (!decision.allowed)
      throw new Error(JSON.stringify({ type: "authorization_denied", action: "patient.write" }));
    const { patientId, ...domain } = data;
    const result = await insertTenantPatientDocument({
      tenantId: ctx.tenantId,
      patientId,
      data: domain,
      actorUserId: ctx.userId,
    });
    await logAuditEvent({
      event_type: "data_write",
      actor_id: ctx.userId,
      actor_type: "user",
      tenant_id: ctx.tenantId,
      patient_id: patientId,
      resource_type: "document",
      resource_id: result.id,
      action: "create_document",
      data_categories: ["clinical_record"],
      metadata: { documentType: domain.type, name: domain.name },
    });
    return result;
  });

const GetDocumentSignedUrlInputSchema = v.object({
  documentId: v.pipe(v.string(), v.uuid()),
});

export const getPatientDocumentSignedUrlServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(GetDocumentSignedUrlInputSchema, input))
  .handler(async ({ context, data }) => {
    const ctx = context as TenantFunctionContext;
    const supabase = createRequestSupabaseServerClient();

    const { data: doc, error } = await (supabase as any)
      .from("documents")
      .select("patient_id, storage_path")
      .eq("id", data.documentId)
      .eq("tenant_id", ctx.tenantId)
      .single();

    if (error || !doc) {
      throw new Error("Document not found");
    }

    const decision = await checkAuthorization({
      userId: ctx.userId,
      tenantId: ctx.tenantId,
      action: "patient.read",
      resource: { type: "patient", id: doc.patient_id },
      patientId: doc.patient_id,
    });
    if (!decision.allowed) {
      throw new Error(JSON.stringify({ type: "authorization_denied", action: "patient.read" }));
    }

    if (!doc.storage_path) {
      throw new Error("Document has no file attached");
    }

    const signedUrl = await getPatientDocumentSignedUrl(
      { tenantId: ctx.tenantId },
      doc.storage_path,
    );

    await logAuditEvent({
      event_type: "data_access",
      actor_id: ctx.userId,
      actor_type: "user",
      tenant_id: ctx.tenantId,
      patient_id: doc.patient_id,
      resource_type: "document",
      resource_id: data.documentId,
      action: "download_document",
      data_categories: ["clinical_record"],
      metadata: {},
    });

    return { signedUrl };
  });

export const deletePatientServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(DeletePatientInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: v.InferOutput<typeof DeletePatientInputSchema>;
    }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_profile",
        resource: { type: "patient", id: data.id },
        patientId: data.id,
      });
      if (!decision.allowed) {
        const clinicalDecision = await checkAuthorization({
          userId: ctx.userId,
          tenantId: ctx.tenantId,
          action: "patient.edit_clinical",
          resource: { type: "patient", id: data.id },
          patientId: data.id,
        });
        if (!clinicalDecision.allowed) {
          throw new Error(
            JSON.stringify({ type: "authorization_denied", action: "patient.edit_profile" }),
          );
        }
      }
      const result = await deleteTenantPatient({ tenantId: ctx.tenantId, patientId: data.id });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: data.id,
        resource_type: "patient",
        resource_id: data.id,
        action: "delete_patient",
        data_categories: ["patient_profile"],
        metadata: {},
      });
      return result;
    },
  );
