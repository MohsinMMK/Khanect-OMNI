import type {
  MobilePatientDetail as RemotePatientDetail,
  MobilePatientSummary as RemotePatientSummary,
  MobileScanResult as RemoteScanResult,
  MobileScheduleTimelineEvent as RemoteScheduleEvent,
  MobileTask as RemoteTask,
  MobileWardSummary as RemoteWardSummary,
} from '@khanect/api-client';
import { TokenError } from './auth/token';
import { mobileStaffTrpcClient } from './trpc/client';
import { normalizeTask } from './trpc/task-normalizer';
import {
  enqueueSyncItem,
  getTaskById,
  listAlerts,
  listScheduleEvents,
  listTasks,
  replaceAlerts,
  updateTaskPriorityOptimistic,
  updateTaskStatusOptimistic,
  upsertScheduleEvents,
  upsertTask,
  upsertTasks,
} from '../db';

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

export interface PatientSummary {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  phone?: string;
  blood_group?: string;
  allergies?: string;
  created_at: string;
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
const EMPTY_WARD_STATS = { totalBeds: 0, occupiedBeds: 0, availableBeds: 0 };

const PATIENT_CACHE_MAX = 50;
const patientDetailCache = new Map<string, PatientDetail>();

function setCachedPatient(id: string, detail: PatientDetail) {
  if (patientDetailCache.size >= PATIENT_CACHE_MAX) {
    // Evict oldest entry (first key in insertion order)
    const firstKey = patientDetailCache.keys().next().value;
    if (firstKey !== undefined) patientDetailCache.delete(firstKey);
  }
  setCachedPatient(id, detail);
}
let wardsCache: WardSummary[] = [];
let wardStatsCache = { ...EMPTY_WARD_STATS };

function toOptionalString(value: string | null | undefined): string | undefined {
  return value ?? undefined;
}

function normalizePatientSummary(patient: RemotePatientSummary): PatientSummary {
  return {
    ...patient,
    date_of_birth: toOptionalString(patient.date_of_birth),
    phone: toOptionalString(patient.phone),
    blood_group: toOptionalString(patient.blood_group),
    allergies: toOptionalString(patient.allergies),
  };
}

function normalizePatientDetail(patient: RemotePatientDetail): PatientDetail {
  return {
    ...patient,
    date_of_birth: toOptionalString(patient.date_of_birth),
    phone: toOptionalString(patient.phone),
    email: toOptionalString(patient.email),
    address: toOptionalString(patient.address),
    emergency_contact_name: toOptionalString(patient.emergency_contact_name),
    emergency_contact_phone: toOptionalString(patient.emergency_contact_phone),
    blood_group: toOptionalString(patient.blood_group),
    allergies: toOptionalString(patient.allergies),
    appointments: patient.appointments.map((appointment) => ({
      ...appointment,
      reason: toOptionalString(appointment.reason),
      notes: toOptionalString(appointment.notes),
    })),
    tasks: patient.tasks.map((task) => ({
      ...task,
      due_at: toOptionalString(task.due_at),
    })),
    currentBed: patient.currentBed ?? null,
  };
}

function normalizeWardSummary(ward: RemoteWardSummary): WardSummary {
  return {
    ...ward,
    beds: ward.beds.map((bed) => ({
      id: bed.id,
      bed_number: bed.bed_number,
      status: bed.status,
      ward_id: bed.ward_id,
      patient_id: toOptionalString(bed.patient_id),
    })),
  };
}

function normalizeScanResult(result: RemoteScanResult): ScanResult {
  return {
    patient: {
      id: result.patient.id,
      first_name: result.patient.first_name,
      last_name: result.patient.last_name,
      date_of_birth: toOptionalString(result.patient.date_of_birth),
      blood_group: toOptionalString(result.patient.blood_group),
      allergies: toOptionalString(result.patient.allergies),
      phone: toOptionalString(result.patient.phone),
    },
    currentBed: result.currentBed ?? null,
  };
}

function normalizeScheduleEvent(event: RemoteScheduleEvent): ScheduleEvent {
  return {
    ...event,
    notes: toOptionalString(event.notes),
    patient_id: toOptionalString(event.patient_id),
    provider_id: toOptionalString(event.provider_id),
    assignee_id: toOptionalString(event.assignee_id),
  };
}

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
  const statusFilters = parseList(params?.status, VALID_TASK_STATUSES);
  const priorityFilters = parseList(params?.priority, VALID_TASK_PRIORITIES);
  const cachedTasks = await listTasks({
    status: statusFilters,
    priority: priorityFilters,
  });

  const refreshFromRemote = async (): Promise<{ tasks: Task[]; total: number }> => {
    const result = await mobileStaffTrpcClient.mobile.tasks.list.query({
      status: statusFilters,
      priority: priorityFilters,
    });

    const remoteTasks = result.data.map((task) => normalizeTask(task));
    await upsertTasks(remoteTasks);

    return {
      tasks: remoteTasks,
      total: result.total,
    };
  };

  if (cachedTasks.length > 0) {
    // Return immediately with local cache and refresh in the background.
    void refreshFromRemote().catch(() => undefined);
    return {
      tasks: cachedTasks,
      total: cachedTasks.length,
    };
  }

  return refreshFromRemote();
}

/**
 * Update task status
 */
export async function updateTaskStatus(taskId: string, status: 'in_progress' | 'completed'): Promise<Task> {
  const optimisticTask = await updateTaskStatusOptimistic(taskId, status);

  try {
    const result = await mobileStaffTrpcClient.mobile.tasks.update.mutate({
      id: taskId,
      status,
    });

    const normalizedTask = normalizeTask(result.data);
    await upsertTask(normalizedTask);
    return normalizedTask;
  } catch (error) {
    await enqueueSyncItem({
      entityType: 'task',
      entityId: taskId,
      operation: 'update_status',
      payload: { id: taskId, status },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });

    if (optimisticTask) {
      return optimisticTask;
    }

    const cachedTask = await getTaskById(taskId);
    if (cachedTask) {
      return cachedTask;
    }

    throw error;
  }
}

/**
 * Update task priority
 */
export async function updateTaskPriority(taskId: string, priority: TaskPriority): Promise<Task> {
  const optimisticTask = await updateTaskPriorityOptimistic(taskId, priority);

  try {
    const result = await mobileStaffTrpcClient.mobile.tasks.update.mutate({
      id: taskId,
      priority,
    });

    const normalizedTask = normalizeTask(result.data);
    await upsertTask(normalizedTask);
    return normalizedTask;
  } catch (error) {
    await enqueueSyncItem({
      entityType: 'task',
      entityId: taskId,
      operation: 'update_priority',
      payload: { id: taskId, priority },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });

    if (optimisticTask) {
      return optimisticTask;
    }

    const cachedTask = await getTaskById(taskId);
    if (cachedTask) {
      return cachedTask;
    }

    throw error;
  }
}

/**
 * Fetch patient details
 */
export async function fetchPatient(patientId: string): Promise<PatientDetail> {
  const cachedPatient = patientDetailCache.get(patientId);

  const refreshFromRemote = async (): Promise<PatientDetail> => {
    const result = await mobileStaffTrpcClient.mobile.patients.get.query({ id: patientId });
    const remotePatient = normalizePatientDetail(result.data);
    setCachedPatient(patientId, remotePatient);
    return remotePatient;
  };

  if (cachedPatient) {
    void refreshFromRemote().catch(() => undefined);
    return cachedPatient;
  }

  return refreshFromRemote();
}

/**
 * Fetch patients list
 */
export async function fetchPatients(params?: { ward_id?: string }): Promise<{ patients: PatientSummary[]; total: number }> {
  const result = await mobileStaffTrpcClient.mobile.patients.list.query({
    ward_id: params?.ward_id,
  });

  return {
    patients: result.data.map((patient) => normalizePatientSummary(patient)),
    total: result.total,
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
  const refreshFromRemote = async (): Promise<{
    wards: WardSummary[];
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
  }> => {
    const result = await mobileStaffTrpcClient.mobile.wards.list.query({});
    const remoteWards = result.data.map((ward) => normalizeWardSummary(ward));

    wardsCache = remoteWards;
    wardStatsCache = {
      totalBeds: result.totalBeds,
      occupiedBeds: result.occupiedBeds,
      availableBeds: result.availableBeds,
    };

    return {
      wards: remoteWards,
      ...wardStatsCache,
    };
  };

  if (wardsCache.length > 0) {
    void refreshFromRemote().catch(() => undefined);
    return {
      wards: wardsCache,
      ...wardStatsCache,
    };
  }

  return refreshFromRemote();
}

/**
 * Scan barcode and get patient info
 */
export async function scanBarcode(barcodeData: string): Promise<ScanResult> {
  const result = await mobileStaffTrpcClient.mobile.scan.lookup.mutate({ barcode: barcodeData });
  return normalizeScanResult(result.data);
}

/**
 * Fetch alerts
 */
export async function fetchAlerts(): Promise<{ alerts: Alert[]; total: number }> {
  const cachedAlerts = await listAlerts();

  const refreshFromRemote = async (): Promise<{ alerts: Alert[]; total: number }> => {
    const result = await mobileStaffTrpcClient.mobile.alerts.list.query({});
    const remoteAlerts: Alert[] = result.data;
    await replaceAlerts(remoteAlerts);

    return {
      alerts: remoteAlerts,
      total: result.total,
    };
  };

  if (cachedAlerts.length > 0) {
    void refreshFromRemote().catch(() => undefined);
    return {
      alerts: cachedAlerts,
      total: cachedAlerts.length,
    };
  }

  return refreshFromRemote();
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
  const cachedEvents = await listScheduleEvents({
    from: params?.from,
    to: params?.to,
    provider_id: params?.provider_id,
  });

  const refreshFromRemote = async (): Promise<{ events: ScheduleEvent[]; total: number }> => {
    const result = await mobileStaffTrpcClient.mobile.schedule.events.list.query({
      from: params?.from,
      to: params?.to,
      provider_id: params?.provider_id,
      include_tasks: params?.include_tasks,
    });

    const remoteEvents = result.data.map((event) => normalizeScheduleEvent(event));
    await upsertScheduleEvents(remoteEvents);

    return {
      events: remoteEvents,
      total: result.total,
    };
  };

  if (cachedEvents.length > 0) {
    void refreshFromRemote().catch(() => undefined);
    return {
      events: cachedEvents,
      total: cachedEvents.length,
    };
  }

  return refreshFromRemote();
}

export { TokenError } from './auth/token';
