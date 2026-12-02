import type { Task, Shift } from '@khanect/data-layer';
import { tasksKeys, patientKeys } from '@khanect/data-layer';
import { normalizeTask } from '../trpc/task-normalizer';
import {
  normalizeVital,
  normalizeClinicalNote,
  normalizeMedication,
} from '../trpc/clinical-normalizer';
import {
  isSyncableTaskPriority,
  isSyncableTaskStatus,
  resolveAssignmentDrift,
  resolveTaskPriorityConflict,
  resolveTaskStatusConflict,
} from './conflictPolicy';
import { recordStaffReconciliationTelemetryEvent } from './reconciliationTelemetry';
import { isQueuedBy, type SyncItemAuthor } from './author';

const DEFAULT_SYNC_INTERVAL_MS = 30_000;
const BASE_RETRY_DELAY_MS = 30_000;
const MAX_RETRY_DELAY_MS = 15 * 60_000;
const MAX_RETRY_ATTEMPTS = 5;

type SyncableTaskStatus = Extract<Task['status'], 'in_progress' | 'completed'>;
type SyncableTaskPriority = Task['priority'];

export interface SyncQueueItem {
  id: string;
  entityType: string;
  entityId: string;
  operation: string;
  payload: Record<string, unknown>;
  status: string;
  attempts: number;
  lastError?: string;
  nextAttemptAt?: string;
  createdAt: string;
  updatedAt: string;
  /** Who queued the write; items from other users are never sent. */
  staffId?: string;
  tenantId?: string;
}

export interface SyncTelemetryEvent {
  itemId: string;
  entityType: string;
  operation: string;
  attempt: number;
  outcome: 'completed' | 'retry_scheduled' | 'max_retries_reached';
  winner?: 'local' | 'remote';
  reason?: string;
  retry?: {
    maxAttempts: number;
    retryInMs?: number;
    nextAttemptAt?: string;
    attemptsRemaining?: number;
  };
}

interface StaffSyncLogger {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
}

interface StaffSyncWorkerDeps {
  /** Signed-in user; only items they queued are sent. `null` = signed out (nothing is sent). */
  getCurrentAuthor: () => Promise<SyncItemAuthor | null>;
  listPendingSyncItems: (limit?: number, author?: SyncItemAuthor) => Promise<SyncQueueItem[]>;
  markSyncItemProcessing: (id: string) => Promise<void>;
  markSyncItemCompleted: (id: string) => Promise<void>;
  markSyncItemFailed: (
    id: string,
    error: string,
    options?: { nextAttemptAt?: string | null; attempts?: number },
  ) => Promise<void>;
  upsertTask: (task: Task) => Promise<void>;
  upsertVital?: (vital: { id: string; recordedAt: string; temperatureC: number | null; pulseBpm: number | null; systolicBp: number | null; diastolicBp: number | null; oxygenSaturationPct: number | null; respiratoryRateBpm: number | null; notes: string | null }) => Promise<void>;
  upsertNote?: (note: { id: string; recordedAt: string; authorName: string | null; authorId: string | null; noteType: string; title: string; body: string }) => Promise<void>;
  upsertMedication?: (medication: { id: string; prescribedAt: string; name: string; genericName: string | null; dosage: string | null; frequency: string | null; route: string | null; durationDays: number | null; status: string; instructions: string | null; prescriberName: string | null }) => Promise<void>;
  upsertShift?: (shift: Shift) => Promise<void>;
  trpcClient: {
    mobile: {
      tasks: {
        update: {
          mutate: (input: {
            id: string;
            status?: SyncableTaskStatus;
            priority?: SyncableTaskPriority;
            lock_version?: number;
          }) => Promise<{ data?: Task }>;
        };
      };
      shifts: {
        clockIn?: {
          mutate: (input: { id: string }) => Promise<{ data?: Shift }>;
        };
        clockOut?: {
          mutate: (input: { id: string }) => Promise<{ data?: Shift }>;
        };
      };
      patients: {
        recordVital?: {
          mutate: (input: { patient_id: string; temperature?: number; blood_pressure?: string; pulse?: number; respiratory_rate?: number; spo2?: number; notes?: string }) => Promise<{ data?: { id: string; recordedAt: string; temperatureC?: number | null; pulseBpm?: number | null; systolicBp?: number | null; diastolicBp?: number | null; oxygenSaturationPct?: number | null; respiratoryRateBpm?: number | null; notes?: string | null } }>;
        };
        addClinicalNote?: {
          mutate: (input: { patient_id: string; note_type: string; title: string; body: string }) => Promise<{ data?: { id: string; recordedAt: string; noteType: string; title: string; body: string; authorId?: string | null; authorName?: string | null } }>;
        };
        updateClinicalNote?: {
          mutate: (input: { id: string; patient_id: string; title: string; body: string }) => Promise<{ data?: { id: string; recordedAt: string; noteType: string; title: string; body: string; authorId?: string | null; authorName?: string | null } }>;
        };
        markMedicationAdministered?: {
          mutate: (input: { id: string; patient_id: string }) => Promise<{ data?: { id: string; prescribedAt: string; name: string; genericName?: string | null; dosage?: string | null; frequency?: string | null; route?: string | null; durationDays?: number | null; status: string; instructions?: string | null; prescriberName?: string | null } }>;
        };
      };
    };
  };
  logger: StaffSyncLogger;
  /**
   * Optional callback to invalidate shared TanStack Query keys after a
   * successful sync so the migrated read screens refresh immediately.
   * Injected by default via the queryClient singleton.
   */
  invalidateTaskQueries?: () => Promise<void>;
  invalidatePatientRecordQueries?: (patientId: string) => Promise<void>;
}

let loadedDefaultDeps: StaffSyncWorkerDeps | null = null;

async function getDefaultDeps(): Promise<StaffSyncWorkerDeps> {
  if (loadedDefaultDeps) {
    return loadedDefaultDeps;
  }

  const db = await import('../../db');
  const trpc = await import('../trpc/client');
  const { getCurrentSyncAuthor } = await import('./author');

  const qc = await import('../query-client');

  const defaultDeps: StaffSyncWorkerDeps = {
    getCurrentAuthor: getCurrentSyncAuthor,
    listPendingSyncItems: db.listPendingSyncItems,
    markSyncItemProcessing: db.markSyncItemProcessing,
    markSyncItemCompleted: db.markSyncItemCompleted,
    markSyncItemFailed: db.markSyncItemFailed,
    upsertTask: db.upsertTask,
    upsertVital: db.upsertVital,
    upsertNote: db.upsertNote,
    upsertMedication: db.upsertMedication,
    upsertShift: async (shift) => {
      await db.upsertShift(shift as import('@khanect/data-layer').Shift);
    },
    trpcClient: {
      mobile: {
        tasks: {
          update: {
            mutate: async (input) => {
              const result = await trpc.mobileStaffTrpcClient.mobile.tasks.update.mutate(input);
              return {
                data: result.data ? normalizeTask(result.data) : undefined,
              };
            },
          },
        },
        patients: {
          recordVital: {
            mutate: async (input) => {
              const result = await trpc.mobileStaffTrpcClient.mobile.patients.recordVital.mutate(input);
              return {
                data: result.data ? normalizeVital(result.data) : undefined,
              };
            },
          },
          addClinicalNote: {
            mutate: async (input) => {
              const result = await trpc.mobileStaffTrpcClient.mobile.patients.addClinicalNote.mutate({
                ...input,
                note_type: input.note_type as 'progress' | 'assessment' | 'plan' | 'consult' | 'discharge',
              });
              return {
                data: result.data ? normalizeClinicalNote(result.data) : undefined,
              };
            },
          },
          updateClinicalNote: {
            mutate: async (input) => {
              const result = await trpc.mobileStaffTrpcClient.mobile.patients.updateClinicalNote.mutate(input);
              return {
                data: result.data ? normalizeClinicalNote(result.data) : undefined,
              };
            },
          },
          markMedicationAdministered: {
            mutate: async (input) => {
              const result = await trpc.mobileStaffTrpcClient.mobile.patients.markMedicationAdministered.mutate(input);
              return {
                data: result.data ? normalizeMedication(result.data) : undefined,
              };
            },
          },
        },
        shifts: {
          clockIn: {
            mutate: async (input: { id: string }) => {
              const result = await trpc.mobileStaffTrpcClient.mobile.shifts.clockIn.mutate(input);
              return { data: result.data };
            },
          },
          clockOut: {
            mutate: async (input: { id: string }) => {
              const result = await trpc.mobileStaffTrpcClient.mobile.shifts.clockOut.mutate(input);
              return { data: result.data };
            },
          },
        },
      },
    },
    logger: console,
    invalidateTaskQueries: async () => {
      await qc.queryClient.invalidateQueries({ queryKey: tasksKeys.all });
    },
    invalidatePatientRecordQueries: async (patientId) => {
      await qc.queryClient.invalidateQueries({ queryKey: patientKeys.record(patientId) });
    },
  };

  loadedDefaultDeps = defaultDeps;
  return defaultDeps;
}

let workerInterval: ReturnType<typeof setInterval> | null = null;

function parseTaskStatusSyncPayload(item: SyncQueueItem): { taskId: string; status: SyncableTaskStatus } | null {
  if (item.entityType !== 'task' || item.operation !== 'update_status') {
    return null;
  }

  const payloadId = item.payload.id;
  const payloadStatus = item.payload.status;
  const taskId = typeof payloadId === 'string' && payloadId.length > 0 ? payloadId : item.entityId;

  if (!taskId || !isSyncableTaskStatus(payloadStatus)) {
    return null;
  }

  return {
    taskId,
    status: payloadStatus,
  };
}

function parseTaskPrioritySyncPayload(
  item: SyncQueueItem,
): { taskId: string; priority: SyncableTaskPriority } | null {
  if (item.entityType !== 'task' || item.operation !== 'update_priority') {
    return null;
  }

  const payloadId = item.payload.id;
  const payloadPriority = item.payload.priority;
  const taskId = typeof payloadId === 'string' && payloadId.length > 0 ? payloadId : item.entityId;

  if (!taskId || !isSyncableTaskPriority(payloadPriority)) {
    return null;
  }

  return {
    taskId,
    priority: payloadPriority,
  };
}

function toErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return 'Sync operation failed';
}

async function emitTelemetry(logger: StaffSyncLogger, event: SyncTelemetryEvent): Promise<void> {
  const persisted = await recordStaffReconciliationTelemetryEvent({
    itemId: event.itemId,
    entityType: event.entityType,
    operation: event.operation,
    attempt: event.attempt,
    outcome: event.outcome,
    winner: event.winner,
    reason: event.reason,
    retry: event.retry,
  });

  if (!persisted) {
    logger.info('[mobile-staff-sync]', JSON.stringify(event));
  }
}

export function calculateRetryDelayMs(
  attempt: number,
  options?: {
    baseDelayMs?: number;
    maxDelayMs?: number;
    random?: () => number;
  },
): number {
  const baseDelay = options?.baseDelayMs ?? BASE_RETRY_DELAY_MS;
  const maxDelay = options?.maxDelayMs ?? MAX_RETRY_DELAY_MS;
  const randomFn = options?.random ?? Math.random;
  const exponential = Math.min(baseDelay * 2 ** Math.max(attempt - 1, 0), maxDelay);
  const jitterMultiplier = 0.8 + randomFn() * 0.4;
  return Math.round(exponential * jitterMultiplier);
}

async function reconcileTaskStatus(
  item: SyncQueueItem,
  desiredStatus: SyncableTaskStatus,
  taskId: string,
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  const payload = item.payload as Record<string, unknown>;
  const lockVersion = typeof payload.lock_version === 'number' ? payload.lock_version : undefined;

  const firstResult = await deps.trpcClient.mobile.tasks.update.mutate({
    id: taskId,
    status: desiredStatus,
    lock_version: lockVersion,
  });

  if (firstResult.data) {
    await deps.upsertTask(firstResult.data);
  }

  const remoteStatus = firstResult.data?.status ?? desiredStatus;

  // Check for assignment drift before proceeding with conflict resolution
  const localAssignedTo = typeof payload.assigned_to === 'string' ? payload.assigned_to : undefined;
  const remoteAssignedTo = firstResult.data?.assigned_to;
  if (localAssignedTo && remoteAssignedTo) {
    const drift = resolveAssignmentDrift(localAssignedTo, remoteAssignedTo);
    if (drift.action === 'abort_and_refetch') {
      await emitTelemetry(deps.logger, {
        itemId: item.id,
        entityType: item.entityType,
        operation: item.operation,
        attempt: item.attempts + 1,
        outcome: 'completed',
        winner: 'remote',
        reason: drift.reason,
      });
      await deps.invalidateTaskQueries?.().catch(() => undefined);
      return;
    }
  }

  const resolution = resolveTaskStatusConflict(desiredStatus, remoteStatus);

  if (resolution.winner === 'local' && isSyncableTaskStatus(resolution.status) && resolution.status !== remoteStatus) {
    const overrideResult = await deps.trpcClient.mobile.tasks.update.mutate({
      id: taskId,
      status: resolution.status,
    });
    if (overrideResult.data) {
      await deps.upsertTask(overrideResult.data);
    }
  }

  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
    winner: resolution.winner,
    reason: resolution.reason,
  });

  // Invalidate shared query cache so migrated screens refresh immediately
  await deps.invalidateTaskQueries?.().catch(() => undefined);
}

async function reconcileTaskPriority(
  item: SyncQueueItem,
  desiredPriority: SyncableTaskPriority,
  taskId: string,
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  const payload = item.payload as Record<string, unknown>;
  const lockVersion = typeof payload.lock_version === 'number' ? payload.lock_version : undefined;

  const firstResult = await deps.trpcClient.mobile.tasks.update.mutate({
    id: taskId,
    priority: desiredPriority,
    lock_version: lockVersion,
  });

  if (firstResult.data) {
    await deps.upsertTask(firstResult.data);
  }

  const remotePriority = firstResult.data?.priority ?? desiredPriority;

  // Check for assignment drift before proceeding with conflict resolution
  const localAssignedTo = typeof payload.assigned_to === 'string' ? payload.assigned_to : undefined;
  const remoteAssignedTo = firstResult.data?.assigned_to;
  if (localAssignedTo && remoteAssignedTo) {
    const drift = resolveAssignmentDrift(localAssignedTo, remoteAssignedTo);
    if (drift.action === 'abort_and_refetch') {
      await emitTelemetry(deps.logger, {
        itemId: item.id,
        entityType: item.entityType,
        operation: item.operation,
        attempt: item.attempts + 1,
        outcome: 'completed',
        winner: 'remote',
        reason: drift.reason,
      });
      await deps.invalidateTaskQueries?.().catch(() => undefined);
      return;
    }
  }

  const resolution = resolveTaskPriorityConflict(desiredPriority, remotePriority);

  if (resolution.winner === 'local' && resolution.priority !== remotePriority) {
    const overrideResult = await deps.trpcClient.mobile.tasks.update.mutate({
      id: taskId,
      priority: resolution.priority,
    });
    if (overrideResult.data) {
      await deps.upsertTask(overrideResult.data);
    }
  }

  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
    winner: resolution.winner,
    reason: resolution.reason,
  });

  // Invalidate shared query cache so migrated screens refresh immediately
  await deps.invalidateTaskQueries?.().catch(() => undefined);
}

function parseVitalSyncPayload(item: SyncQueueItem): { patient_id: string; temperature?: number; blood_pressure?: string; pulse?: number; respiratory_rate?: number; spo2?: number; notes?: string } | null {
  if (item.entityType !== 'vital' || item.operation !== 'create') {
    return null;
  }
  const patientId = typeof item.payload.patient_id === 'string' ? item.payload.patient_id : item.payload.patientId;
  if (typeof patientId !== 'string' || patientId.length === 0) {
    return null;
  }
  return {
    patient_id: patientId,
    temperature: typeof item.payload.temperatureC === 'number' ? item.payload.temperatureC : typeof item.payload.temperature === 'number' ? item.payload.temperature : undefined,
    blood_pressure: typeof item.payload.blood_pressure === 'string' ? item.payload.blood_pressure : undefined,
    pulse: typeof item.payload.pulseBpm === 'number' ? item.payload.pulseBpm : typeof item.payload.pulse === 'number' ? item.payload.pulse : undefined,
    respiratory_rate: typeof item.payload.respiratoryRateBpm === 'number' ? item.payload.respiratoryRateBpm : typeof item.payload.respiratory_rate === 'number' ? item.payload.respiratory_rate : undefined,
    spo2: typeof item.payload.oxygenSaturationPct === 'number' ? item.payload.oxygenSaturationPct : typeof item.payload.spo2 === 'number' ? item.payload.spo2 : undefined,
    notes: typeof item.payload.notes === 'string' ? item.payload.notes : undefined,
  };
}

function parseNoteCreateSyncPayload(item: SyncQueueItem): { patient_id: string; note_type: string; title: string; body: string } | null {
  if (item.entityType !== 'note' || item.operation !== 'create') {
    return null;
  }
  const patientId = typeof item.payload.patient_id === 'string' ? item.payload.patient_id : item.payload.patientId;
  const noteType = typeof item.payload.noteType === 'string' ? item.payload.noteType : typeof item.payload.note_type === 'string' ? item.payload.note_type : '';
  const title = typeof item.payload.title === 'string' ? item.payload.title : '';
  const body = typeof item.payload.body === 'string' ? item.payload.body : '';
  if (typeof patientId !== 'string' || patientId.length === 0 || !noteType || !title || !body) {
    return null;
  }
  return { patient_id: patientId, note_type: noteType, title, body };
}

function parseNoteUpdateSyncPayload(item: SyncQueueItem): { id: string; patient_id: string; title: string; body: string } | null {
  if (item.entityType !== 'note' || item.operation !== 'update') {
    return null;
  }
  const id = typeof item.payload.id === 'string' ? item.payload.id : item.entityId;
  const patientId = typeof item.payload.patient_id === 'string' ? item.payload.patient_id : item.payload.patientId;
  const title = typeof item.payload.title === 'string' ? item.payload.title : '';
  const body = typeof item.payload.body === 'string' ? item.payload.body : '';
  if (!id || typeof patientId !== 'string' || patientId.length === 0 || !title || !body) {
    return null;
  }
  return { id, patient_id: patientId, title, body };
}

function parseMedicationAdministeredSyncPayload(item: SyncQueueItem): { id: string; patient_id: string } | null {
  if (item.entityType !== 'medication' || item.operation !== 'administer') {
    return null;
  }
  const id = typeof item.payload.id === 'string' ? item.payload.id : item.entityId;
  const patientId = typeof item.payload.patient_id === 'string' ? item.payload.patient_id : item.payload.patientId;
  if (!id || typeof patientId !== 'string' || patientId.length === 0) {
    return null;
  }
  return { id, patient_id: patientId };
}

async function reconcileVital(
  item: SyncQueueItem,
  payload: { patient_id: string; temperature?: number; blood_pressure?: string; pulse?: number; respiratory_rate?: number; spo2?: number; notes?: string },
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  if (!deps.trpcClient.mobile.patients?.recordVital) {
    throw new Error('recordVital not available on sync worker trpcClient');
  }
  const result = await deps.trpcClient.mobile.patients.recordVital.mutate(payload);
  if (result.data && deps.upsertVital) {
    await deps.upsertVital(result.data as Parameters<NonNullable<typeof deps.upsertVital>>[0]);
  }
  await deps.invalidatePatientRecordQueries?.(payload.patient_id).catch(() => undefined);
  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
  });
}

async function reconcileNoteCreate(
  item: SyncQueueItem,
  payload: { patient_id: string; note_type: string; title: string; body: string },
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  if (!deps.trpcClient.mobile.patients?.addClinicalNote) {
    throw new Error('addClinicalNote not available on sync worker trpcClient');
  }
  const result = await deps.trpcClient.mobile.patients.addClinicalNote.mutate(payload);
  if (result.data && deps.upsertNote) {
    await deps.upsertNote(result.data as Parameters<NonNullable<typeof deps.upsertNote>>[0]);
  }
  await deps.invalidatePatientRecordQueries?.(payload.patient_id).catch(() => undefined);
  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
  });
}

async function reconcileNoteUpdate(
  item: SyncQueueItem,
  payload: { id: string; patient_id: string; title: string; body: string },
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  if (!deps.trpcClient.mobile.patients?.updateClinicalNote) {
    throw new Error('updateClinicalNote not available on sync worker trpcClient');
  }
  const result = await deps.trpcClient.mobile.patients.updateClinicalNote.mutate(payload);
  if (result.data && deps.upsertNote) {
    await deps.upsertNote(result.data as Parameters<NonNullable<typeof deps.upsertNote>>[0]);
  }
  await deps.invalidatePatientRecordQueries?.(payload.patient_id).catch(() => undefined);
  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
  });
}

async function reconcileMedicationAdministered(
  item: SyncQueueItem,
  payload: { id: string; patient_id: string },
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  if (!deps.trpcClient.mobile.patients?.markMedicationAdministered) {
    throw new Error('markMedicationAdministered not available on sync worker trpcClient');
  }
  const result = await deps.trpcClient.mobile.patients.markMedicationAdministered.mutate(payload);
  if (result.data && deps.upsertMedication) {
    await deps.upsertMedication(result.data as Parameters<NonNullable<typeof deps.upsertMedication>>[0]);
  }
  await deps.invalidatePatientRecordQueries?.(payload.patient_id).catch(() => undefined);
  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
  });
}

function parseShiftClockInPayload(item: SyncQueueItem): { id: string } | null {
  if (item.entityType !== 'shift' || item.operation !== 'clock_in') {
    return null;
  }
  const id = typeof item.payload.id === 'string' ? item.payload.id : item.entityId;
  if (!id) return null;
  return { id };
}

function parseShiftClockOutPayload(item: SyncQueueItem): { id: string } | null {
  if (item.entityType !== 'shift' || item.operation !== 'clock_out') {
    return null;
  }
  const id = typeof item.payload.id === 'string' ? item.payload.id : item.entityId;
  if (!id) return null;
  return { id };
}

async function reconcileShiftClockIn(
  item: SyncQueueItem,
  payload: { id: string },
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  if (!deps.trpcClient.mobile.shifts?.clockIn) {
    throw new Error('clockIn not available on sync worker trpcClient');
  }
  const result = await deps.trpcClient.mobile.shifts.clockIn.mutate(payload);
  if (result.data && deps.upsertShift) {
    await deps.upsertShift(result.data);
  }
  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
  });
}

async function reconcileShiftClockOut(
  item: SyncQueueItem,
  payload: { id: string },
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  if (!deps.trpcClient.mobile.shifts?.clockOut) {
    throw new Error('clockOut not available on sync worker trpcClient');
  }
  const result = await deps.trpcClient.mobile.shifts.clockOut.mutate(payload);
  if (result.data && deps.upsertShift) {
    await deps.upsertShift(result.data);
  }
  await emitTelemetry(deps.logger, {
    itemId: item.id,
    entityType: item.entityType,
    operation: item.operation,
    attempt: item.attempts + 1,
    outcome: 'completed',
  });
}

async function processQueueItem(item: SyncQueueItem, deps: StaffSyncWorkerDeps): Promise<void> {
  deps.logger.info('[processQueueItem] start', item.entityType, item.operation);
  const parsedStatus = parseTaskStatusSyncPayload(item);
  if (parsedStatus) {
    await reconcileTaskStatus(item, parsedStatus.status, parsedStatus.taskId, deps);
    return;
  }

  const parsedPriority = parseTaskPrioritySyncPayload(item);
  if (parsedPriority) {
    await reconcileTaskPriority(item, parsedPriority.priority, parsedPriority.taskId, deps);
    return;
  }

  const parsedVital = parseVitalSyncPayload(item);
  if (parsedVital) {
    await reconcileVital(item, parsedVital, deps);
    return;
  }

  const parsedNoteCreate = parseNoteCreateSyncPayload(item);
  if (parsedNoteCreate) {
    await reconcileNoteCreate(item, parsedNoteCreate, deps);
    return;
  }

  const parsedNoteUpdate = parseNoteUpdateSyncPayload(item);
  if (parsedNoteUpdate) {
    await reconcileNoteUpdate(item, parsedNoteUpdate, deps);
    return;
  }

  const parsedMedicationAdministered = parseMedicationAdministeredSyncPayload(item);
  if (parsedMedicationAdministered) {
    await reconcileMedicationAdministered(item, parsedMedicationAdministered, deps);
    return;
  }

  const parsedShiftClockIn = parseShiftClockInPayload(item);
  if (parsedShiftClockIn) {
    await reconcileShiftClockIn(item, parsedShiftClockIn, deps);
    return;
  }

  const parsedShiftClockOut = parseShiftClockOutPayload(item);
  if (parsedShiftClockOut) {
    await reconcileShiftClockOut(item, parsedShiftClockOut, deps);
    return;
  }

  throw new Error(`Unsupported sync item: ${item.entityType}:${item.operation}`);
}

export async function drainStaffSyncQueue(deps?: StaffSyncWorkerDeps): Promise<void> {
  const resolvedDeps = deps ?? (await getDefaultDeps());
  const author = await resolvedDeps.getCurrentAuthor();
  if (!author) {
    resolvedDeps.logger.info('[mobile-staff-sync] no signed-in user; queue left untouched');
    return;
  }

  const pendingItems = await resolvedDeps.listPendingSyncItems(25, author);

  for (const item of pendingItems) {
    // Defence in depth: never replay another user's queued write under this session.
    if (!isQueuedBy(item, author)) {
      resolvedDeps.logger.warn('[mobile-staff-sync] skipping queue item queued by another user', item.id);
      continue;
    }

    try {
      await resolvedDeps.markSyncItemProcessing(item.id);
      await processQueueItem(item, resolvedDeps);
      await resolvedDeps.markSyncItemCompleted(item.id);
    } catch (error) {
      await recordItemFailure(item, error, resolvedDeps);
    }
  }
}

async function recordItemFailure(
  item: SyncQueueItem,
  error: unknown,
  deps: StaffSyncWorkerDeps,
): Promise<void> {
  const attempt = item.attempts + 1;
  const reachedLimit = attempt >= MAX_RETRY_ATTEMPTS;
  const retryInMs = reachedLimit ? undefined : calculateRetryDelayMs(attempt);
  const nextAttemptAt = retryInMs === undefined ? null : new Date(Date.now() + retryInMs).toISOString();

  try {
    await deps.markSyncItemFailed(item.id, toErrorMessage(error), {
      attempts: attempt,
      nextAttemptAt,
    });

    await emitTelemetry(deps.logger, {
      itemId: item.id,
      entityType: item.entityType,
      operation: item.operation,
      attempt,
      outcome: reachedLimit ? 'max_retries_reached' : 'retry_scheduled',
      reason: toErrorMessage(error),
      retry: {
        maxAttempts: MAX_RETRY_ATTEMPTS,
        retryInMs,
        nextAttemptAt: nextAttemptAt ?? undefined,
        attemptsRemaining: Math.max(MAX_RETRY_ATTEMPTS - attempt, 0),
      },
    });
  } catch (bookkeepingError) {
    // The item stays `processing` until the next app start recovers it.
    deps.logger.warn('[mobile-staff-sync] failed to record queue item failure', item.id, bookkeepingError);
  }

  deps.logger.warn('[mobile-staff-sync] failed to process queue item', item.id, error);
}

let activeDrain: Promise<void> | null = null;

/**
 * Run one drain at a time. Concurrent callers share the in-flight drain, so
 * `waitForStaffSyncIdle()` can wait for it to finish.
 */
function drainWithLock(deps?: StaffSyncWorkerDeps): Promise<void> {
  if (activeDrain) {
    return activeDrain;
  }

  activeDrain = drainStaffSyncQueue(deps)
    .catch((error: unknown) => {
      // Interval/fire-and-forget callers must never see an unhandled rejection.
      console.warn('[mobile-staff-sync] drain failed', error);
    })
    .finally(() => {
      activeDrain = null;
    });

  return activeDrain;
}

/**
 * Resolve once no drain is running (or after `timeoutMs`). Used by End Shift
 * so an in-flight drain cannot write into the database while it is wiped.
 */
export async function waitForStaffSyncIdle(timeoutMs = 5_000): Promise<void> {
  const inFlight = activeDrain;
  if (!inFlight) {
    return;
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, timeoutMs);
  });

  try {
    await Promise.race([inFlight, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export function startStaffSyncWorker(options?: {
  intervalMs?: number;
  deps?: StaffSyncWorkerDeps;
}): () => void {
  const intervalMs = Math.max(options?.intervalMs ?? DEFAULT_SYNC_INTERVAL_MS, 5_000);
  const deps = options?.deps;

  if (workerInterval) {
    return stopStaffSyncWorker;
  }

  void drainWithLock(deps);
  workerInterval = setInterval(() => {
    void drainWithLock(deps);
  }, intervalMs);

  return stopStaffSyncWorker;
}

export function stopStaffSyncWorker(): void {
  if (!workerInterval) {
    return;
  }

  clearInterval(workerInterval);
  workerInterval = null;
}
