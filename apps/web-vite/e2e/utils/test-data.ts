import { randomUUID } from "crypto";

export function uuid(): string {
  return randomUUID();
}

export interface PatientFactoryOptions {
  fullName?: string;
  phone?: string;
  gender?: "male" | "female" | "other";
  dateOfBirth?: string;
}

export function createPatient(options: PatientFactoryOptions = {}) {
  const id = uuid();
  return {
    id,
    full_name: options.fullName ?? `Test Patient ${id.slice(0, 8)}`,
    phone: options.phone ?? `+91${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
    gender: options.gender ?? "male",
    date_of_birth: options.dateOfBirth ?? "1990-01-01",
    abha_number: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export interface AppointmentFactoryOptions {
  patientId?: string;
  providerId?: string;
  scheduledAt?: string;
  status?: "scheduled" | "completed" | "cancelled" | "no_show";
}

export function createAppointment(options: AppointmentFactoryOptions = {}) {
  const id = uuid();
  return {
    id,
    patient_id: options.patientId ?? uuid(),
    provider_id: options.providerId ?? uuid(),
    scheduled_at: options.scheduledAt ?? new Date().toISOString(),
    status: options.status ?? "scheduled",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}
