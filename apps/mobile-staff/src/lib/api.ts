import { TokenError } from './auth/token';
import { mobileStaffTrpcClient } from './trpc/client';

// Export types
export interface Task {
  id: string;
  tenant_id: string;
  assigned_to: string;
  created_by: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  due_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Patient {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  phone?: string;
  email?: string;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  blood_group?: string;
  allergies?: string;
  created_at: string;
  updated_at: string;
}

export interface PatientDetail extends Patient {
  appointments: Array<{
    id: string;
    scheduled_at: string;
    status: string;
    reason?: string;
    notes?: string;
  }>;
  tasks: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    due_at?: string;
  }>;
  currentBed?: {
    id: string;
    bed_number: string;
    ward_id: string;
    status: string;
  } | null;
}

export interface WardSummary {
  id: string;
  name: string;
  beds: Array<{
    id: string;
    bed_number: string;
    status: string;
    ward_id: string;
    patient_id?: string;
  }>;
  occupied: number;
  available: number;
}

export interface ScanResult {
  patient: Patient;
  currentBed?: {
    id: string;
    bed_number: string;
    ward_id: string;
  } | null;
}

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

/**
 * Check if an error is an authentication error
 */
export function isAuthError(error: unknown): boolean {
  return (
    error instanceof TokenError &&
    (error.code === 'TOKEN_EXPIRED' ||
      error.code === 'UNAUTHORIZED' ||
      error.code === 'REFRESH_FAILED')
  );
}

type TaskStatus = Task['status'];
type TaskPriority = Task['priority'];

const VALID_TASK_STATUSES: TaskStatus[] = ['pending', 'in_progress', 'completed', 'cancelled'];
const VALID_TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

function parseList<T extends string>(value: string | undefined, validValues: readonly T[]): T[] | undefined {
  if (!value) {
    return undefined;
  }

  const normalized = value
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry): entry is T => validValues.includes(entry as T));

  return normalized.length > 0 ? normalized : undefined;
}

/**
 * Fetch tasks with filters
 */
export async function fetchTasks(params?: { status?: string; priority?: string }): Promise<{ tasks: Task[]; total: number }> {
  const result = await mobileStaffTrpcClient.mobile.tasks.list.query({
    status: parseList(params?.status, VALID_TASK_STATUSES),
    priority: parseList(params?.priority, VALID_TASK_PRIORITIES),
  });

  return {
    tasks: result.data ?? [],
    total: result.total ?? 0,
  };
}

/**
 * Update task status
 */
export async function updateTaskStatus(taskId: string, status: 'in_progress' | 'completed'): Promise<Task> {
  const result = await mobileStaffTrpcClient.mobile.tasks.update.mutate({
    id: taskId,
    status,
  });

  return result.data;
}

/**
 * Fetch patient details
 */
export async function fetchPatient(patientId: string): Promise<PatientDetail> {
  const result = await mobileStaffTrpcClient.mobile.patients.get.query({ id: patientId });
  return result.data;
}

/**
 * Fetch patients list
 */
export async function fetchPatients(params?: { ward_id?: string }): Promise<{ patients: Patient[]; total: number }> {
  const result = await mobileStaffTrpcClient.mobile.patients.list.query({
    ward_id: params?.ward_id,
  });

  return {
    patients: result.data ?? [],
    total: result.total ?? 0,
  };
}

/**
 * Fetch wards with bed occupancy
 */
export async function fetchWards(): Promise<{
  wards: WardSummary[];
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
}> {
  const result = await mobileStaffTrpcClient.mobile.wards.list.query({});

  return {
    wards: result.data ?? [],
    totalBeds: result.totalBeds ?? 0,
    occupiedBeds: result.occupiedBeds ?? 0,
    availableBeds: result.availableBeds ?? 0,
  };
}

/**
 * Scan barcode and get patient info
 */
export async function scanBarcode(barcodeData: string): Promise<ScanResult> {
  const result = await mobileStaffTrpcClient.mobile.scan.lookup.mutate({ barcode: barcodeData });
  return result.data;
}

/**
 * Fetch alerts
 */
export async function fetchAlerts(): Promise<{ alerts: Alert[]; total: number }> {
  const result = await mobileStaffTrpcClient.mobile.alerts.list.query({});
  return {
    alerts: result.data ?? [],
    total: result.total ?? 0,
  };
}

/**
 * Fetch schedule events
 */
export async function fetchScheduleEvents(params?: {
  from?: string;
  to?: string;
  provider_id?: string;
  include_tasks?: boolean;
}): Promise<{ events: ScheduleEvent[]; total: number }> {
  const result = await mobileStaffTrpcClient.mobile.schedule.events.list.query({
    from: params?.from,
    to: params?.to,
    provider_id: params?.provider_id,
    include_tasks: params?.include_tasks,
  });

  return {
    events: result.data ?? [],
    total: result.total ?? 0,
  };
}

export { TokenError } from './auth/token';
