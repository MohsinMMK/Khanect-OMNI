/**
 * Server-only inpatient data helpers for web-vite (TanStack Start).
 *
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq("tenant_id", tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import type {
  AdmitPatientInput,
  DischargePatientInput,
  UpdateBedStatusInput,
} from "@khanect/data-layer";

export interface WardsDataContext {
  tenantId: string;
  userId: string;
  role: string;
}

export async function admitTenantPatient(
  ctx: WardsDataContext,
  input: AdmitPatientInput,
): Promise<{ success: boolean; bedId: string }> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required");
  }

  const supabase = await createRequestSupabaseServerClient();

  // Verify bed exists, is available, and belongs to tenant
  const { data: bedRow, error: bedError } = await supabase
    .from("beds")
    .select("id, status, patient_id")
    .eq("id", input.bedId)
    .eq("tenant_id", ctx.tenantId)
    .single();

  if (bedError || !bedRow) {
    throw new Error("Bed not found or not available");
  }
  if (bedRow.status !== "available" || bedRow.patient_id) {
    throw new Error("Bed is not available");
  }

  const now = new Date().toISOString();

  // Insert admission
  const { error: admissionError } = await supabase.from("admissions").insert({
    tenant_id: ctx.tenantId,
    patient_id: input.patientId,
    bed_id: input.bedId,
    ward_id: input.wardId,
    admission_diagnosis: input.admissionDiagnosis,
    expected_stay_days: input.expectedStayDays,
    admitted_at: now,
    admitted_by: ctx.userId,
    created_at: now,
    updated_at: now,
  });

  if (admissionError) {
    throw new Error("Failed to create admission");
  }

  // Update bed to occupied
  const { error: updateError } = await supabase
    .from("beds")
    .update({ status: "occupied", patient_id: input.patientId, updated_at: now })
    .eq("id", input.bedId)
    .eq("tenant_id", ctx.tenantId);

  if (updateError) {
    throw new Error("Failed to update bed status");
  }

  return { success: true, bedId: input.bedId };
}

export async function dischargeTenantPatient(
  ctx: WardsDataContext,
  input: DischargePatientInput,
): Promise<{ success: boolean; patientId: string }> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required");
  }

  const supabase = await createRequestSupabaseServerClient();

  // Find active admission for patient
  const { data: admissionRow, error: admissionError } = await supabase
    .from("admissions")
    .select("id, bed_id")
    .eq("patient_id", input.patientId)
    .eq("tenant_id", ctx.tenantId)
    .is("discharged_at", null)
    .single();

  if (admissionError || !admissionRow) {
    throw new Error("No active admission found for patient");
  }

  const now = new Date().toISOString();

  // Insert discharge summary
  const { error: summaryError } = await supabase.from("discharge_summaries").insert({
    tenant_id: ctx.tenantId,
    patient_id: input.patientId,
    admission_id: admissionRow.id,
    discharge_diagnosis: input.dischargeSummary,
    discharged_at: now,
    discharged_by: ctx.userId,
    created_at: now,
    updated_at: now,
  });

  if (summaryError) {
    throw new Error("Failed to create discharge summary");
  }

  // Update admission
  const { error: updateAdmissionError } = await supabase
    .from("admissions")
    .update({ discharged_at: now, updated_at: now })
    .eq("id", admissionRow.id)
    .eq("tenant_id", ctx.tenantId);

  if (updateAdmissionError) {
    throw new Error("Failed to update admission");
  }

  // Update bed to cleaning and clear patient
  const { error: updateBedError } = await supabase
    .from("beds")
    .update({ status: "cleaning", patient_id: null, updated_at: now })
    .eq("id", admissionRow.bed_id)
    .eq("tenant_id", ctx.tenantId);

  if (updateBedError) {
    throw new Error("Failed to update bed status");
  }

  return { success: true, patientId: input.patientId };
}

export async function updateTenantBedStatus(
  ctx: WardsDataContext,
  input: UpdateBedStatusInput,
): Promise<{ success: boolean }> {
  if (!ctx.tenantId) {
    throw new Error("tenantId is required");
  }

  const supabase = await createRequestSupabaseServerClient();

  // Fetch current bed status
  const { data: bedRow, error: bedError } = await supabase
    .from("beds")
    .select("status")
    .eq("id", input.bedId)
    .eq("tenant_id", ctx.tenantId)
    .single();

  if (bedError || !bedRow) {
    throw new Error("Bed not found");
  }

  // Reject direct occupied -> available transition
  if (bedRow.status === "occupied" && input.status === "available") {
    throw new Error("Bed must be discharged before becoming available");
  }

  const { error } = await supabase
    .from("beds")
    .update({ status: input.status, updated_at: new Date().toISOString() })
    .eq("id", input.bedId)
    .eq("tenant_id", ctx.tenantId);

  if (error) {
    throw new Error("Failed to update bed status");
  }

  return { success: true };
}
