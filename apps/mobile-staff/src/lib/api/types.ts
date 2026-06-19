export type { Task } from '@khanect/data-layer';

export interface Alert {
  id: string;
  type: string;
  severity: string;
  title: string;
  description: string;
  createdAt: string;
  entityId: string;
  entityType: string;
}

export type ScheduleEventKind = 'appointment' | 'task';

export interface ScheduleEvent {
  id: string;
  kind: ScheduleEventKind;
  starts_at: string;
  ends_at: string;
  status: string;
  title: string;
  notes?: string;
  patient_id?: string;
  provider_id?: string;
  assignee_id?: string;
}

export interface ScannedPatient {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  blood_group?: string;
  allergies?: string;
  phone?: string;
}

export interface ScanResult {
  patient: ScannedPatient;
  currentBed?: {
    id: string;
    bed_number: string;
    ward_id: string;
  } | null;
}

export function toOptionalString(value: string | null | undefined): string | undefined {
  return value ?? undefined;
}