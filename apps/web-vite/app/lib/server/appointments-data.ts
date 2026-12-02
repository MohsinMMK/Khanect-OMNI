import { createSupabaseServiceClient } from "../supabase/server";
import type { CreateAppointmentInput, Appointment } from "@khanect/data-layer";
import { safeServerError } from "./safe-error";

export async function insertTenantAppointment({
  tenantId,
  patientId,
  data,
  actorUserId,
}: {
  tenantId: string;
  patientId: string;
  data: Omit<CreateAppointmentInput, "patientId">;
  actorUserId?: string;
}): Promise<Appointment> {
  const supabase = createSupabaseServiceClient();
  const { data: row, error } = await (supabase as any)
    .from("appointments")
    .insert({
      tenant_id: tenantId,
      patient_id: patientId,
      scheduled_at: data.scheduledAt,
      reason: data.reason ?? null,
      status: data.status ?? "scheduled",
      provider_id: data.providerId ?? null,
      location_id: data.locationId ?? null,
      notes: data.notes ?? null,
      created_by: actorUserId ?? null,
    })
    .select()
    .single();
  if (error)
    throw safeServerError("Failed to create appointment", error);
  const r = row as any;
  return {
    id: r.id,
    patientId: r.patient_id,
    scheduledAt: r.scheduled_at,
    reason: r.reason ?? null,
    status: r.status,
    providerId: r.provider_id ?? null,
    locationId: r.location_id ?? null,
    notes: r.notes ?? null,
  };
}
