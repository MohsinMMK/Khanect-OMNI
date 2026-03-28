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
  listScheduleEvents,
  updateTaskPriorityOptimistic,
  updateTaskStatusOptimistic,
  upsertScheduleEvents,
  upsertTask,
} from '../db';

// ---------------------------------------------------------------------------
// Types — kept for WatermelonDB repositories and offline mutation paths
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Auth helpers
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Internal normalizers
// ---------------------------------------------------------------------------

type TaskStatus = Task['status'];
type TaskPriority = Task['priority'];

const VALID_TASK_STATUSES: TaskStatus[] = ['pending', 'in_progress', 'completed', 'cancelled'];
const VALID_TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

function toOptionalString(value: string | null | undefined): string | undefined {
  return value ?? undefined;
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

// ---------------------------------------------------------------------------
// Task mutations — offline-capable optimistic write path
// ---------------------------------------------------------------------------

/**
 * Update task status with offline-safe optimistic write.
 * On network failure the pending change is queued for sync worker replay.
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
 * Update task priority with offline-safe optimistic write.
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

// ---------------------------------------------------------------------------
// Barcode scan — not a read migration domain; stays here
// ---------------------------------------------------------------------------

/**
 * Scan barcode and get patient info
 */
export async function scanBarcode(barcodeData: string): Promise<ScanResult> {
  const result = await mobileStaffTrpcClient.mobile.scan.lookup.mutate({ barcode: barcodeData });
  return normalizeScanResult(result.data);
}

// ---------------------------------------------------------------------------
// Schedule events — not migrated to shared hooks yet; kept here
// ---------------------------------------------------------------------------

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
