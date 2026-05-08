import type {
  MobileScanResult as RemoteScanResult,
  MobileScheduleTimelineEvent as RemoteScheduleEvent,
} from '@khanect/api-client';
import type { Task, PatientVital, PatientClinicalNote, PatientDiagnosis, PatientMedication } from '@khanect/data-layer';
import { TokenError } from './auth/token';
import { queueOfflineError } from './error/offline-queue';
import { mobileStaffTrpcClient } from './trpc/client';
import { normalizeTask } from './trpc/task-normalizer';
import { useAuthStore } from '../stores/authStore';
import {
  normalizeVital,
  normalizeClinicalNote,
  normalizeDiagnosis,
  normalizeMedication,
} from './trpc/clinical-normalizer';
import {
  validateVitalResponse,
  validateClinicalNoteResponse,
  validateTaskResponse,
  validateMedicationResponse,
} from './trpc/response-validator';
import {
  enqueueSyncItem,
  getTaskById,
  insertNoteOptimistic,
  insertVitalOptimistic,
  listDiagnoses,
  listMedications,
  listScheduleEvents,
  markMedicationAdministeredOptimistic,
  updateNoteOptimistic,
  updateTaskPriorityOptimistic,
  updateTaskStatusOptimistic,
  upsertDiagnoses,
  upsertMedication,
  upsertNote,
  upsertScheduleEvents,
  upsertTask,
  upsertVital,
} from '../db';

// ---------------------------------------------------------------------------
// Types — kept for WatermelonDB repositories and offline mutation paths
// ---------------------------------------------------------------------------

// Re-export shared Task contract so consumers that imported Task from here
// continue to compile without changes during the migration transition.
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

type TaskPriority = Task['priority'];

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

// ---------------------------------------------------------------------------
// Task mutations — offline-capable optimistic write path
// ---------------------------------------------------------------------------

/**
 * Update task status with offline-safe optimistic write.
 * On network failure the pending change is queued for sync worker replay.
 */
export async function updateTaskStatus(taskId: string, status: 'in_progress' | 'completed'): Promise<Task> {
  const existingTask = await getTaskById(taskId);
  const currentUserId = useAuthStore.getState().user?.id;
  const optimisticTask = await updateTaskStatusOptimistic(taskId, status, currentUserId);

  try {
    const result = await mobileStaffTrpcClient.mobile.tasks.update.mutate({
      id: taskId,
      status,
      lock_version: existingTask?.lock_version,
    });

    const normalizedTask = normalizeTask(result.data);
    await upsertTask(normalizedTask);
    return normalizedTask;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.tasks.update',
    });
    await enqueueSyncItem({
      entityType: 'task',
      entityId: taskId,
      operation: 'update_status',
      payload: {
        id: taskId,
        status,
        assigned_to: existingTask?.assigned_to,
        lock_version: existingTask?.lock_version,
      },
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
  const existingTask = await getTaskById(taskId);
  const optimisticTask = await updateTaskPriorityOptimistic(taskId, priority);

  try {
    const result = await mobileStaffTrpcClient.mobile.tasks.update.mutate({
      id: taskId,
      priority,
      lock_version: existingTask?.lock_version,
    });

    const normalizedTask = normalizeTask(result.data);
    await upsertTask(normalizedTask);
    return normalizedTask;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.tasks.update',
    });
    await enqueueSyncItem({
      entityType: 'task',
      entityId: taskId,
      operation: 'update_priority',
      payload: {
        id: taskId,
        priority,
        assigned_to: existingTask?.assigned_to,
        lock_version: existingTask?.lock_version,
      },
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

// TODO(Phase 10 Wave 2): queueOfflineError for scanBarcode on network failure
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

// ---------------------------------------------------------------------------
// Clinical workspace mutations — offline-capable optimistic write paths
// ---------------------------------------------------------------------------

export async function recordPatientVital(input: {
  patientId: string;
  temperatureC?: number;
  pulseBpm?: number;
  systolicBp?: number;
  diastolicBp?: number;
  oxygenSaturationPct?: number;
  respiratoryRateBpm?: number;
  notes?: string;
  cvp?: number;
  etco2?: number;
  fio2?: number;
  peep?: number;
  gcsTotal?: number;
  gcsEye?: number;
  gcsVerbal?: number;
  gcsMotor?: number;
  admissionId?: string;
  bedId?: string;
  source?: string;
}): Promise<PatientVital> {
  const optimisticVital: PatientVital = {
    id: `local_${Date.now()}`,
    recordedAt: new Date().toISOString(),
    temperatureC: input.temperatureC ?? null,
    pulseBpm: input.pulseBpm ?? null,
    systolicBp: input.systolicBp ?? null,
    diastolicBp: input.diastolicBp ?? null,
    oxygenSaturationPct: input.oxygenSaturationPct ?? null,
    respiratoryRateBpm: input.respiratoryRateBpm ?? null,
    notes: input.notes ?? null,
  };
  await insertVitalOptimistic(optimisticVital);

  try {
    const result = await mobileStaffTrpcClient.mobile.patients.recordVital.mutate({
      patient_id: input.patientId,
      temperature_c: input.temperatureC,
      systolic_bp: input.systolicBp,
      diastolic_bp: input.diastolicBp,
      pulse_bpm: input.pulseBpm,
      respiratory_rate_bpm: input.respiratoryRateBpm,
      oxygen_saturation_pct: input.oxygenSaturationPct,
      notes: input.notes,
      cvp: input.cvp,
      etco2: input.etco2,
      fio2: input.fio2,
      peep: input.peep,
      gcs_total: input.gcsTotal,
      gcs_eye: input.gcsEye,
      gcs_verbal: input.gcsVerbal,
      gcs_motor: input.gcsMotor,
      admission_id: input.admissionId,
      bed_id: input.bedId,
      source: input.source,
    });
    const validated = validateVitalResponse(result)
    if (!validated) {
      await enqueueSyncItem({
        entityType: 'vital',
        entityId: optimisticVital.id,
        operation: 'create',
        payload: { patient_id: input.patientId, ...input },
        lastError: 'Vital response validation failed',
      });
      return optimisticVital;
    }
    const normalizedVital = normalizeVital(validated);
    await upsertVital(normalizedVital);
    return normalizedVital;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.patients.recordVital',
    });
    await enqueueSyncItem({
      entityType: 'vital',
      entityId: optimisticVital.id,
      operation: 'create',
      payload: { patient_id: input.patientId, ...input },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });
    return optimisticVital;
  }
}

export async function addClinicalNote(input: {
  patientId: string;
  noteType: 'progress' | 'assessment' | 'plan' | 'consult' | 'discharge';
  title: string;
  body: string;
}): Promise<PatientClinicalNote> {
  const optimisticNote: PatientClinicalNote = {
    id: `local_${Date.now()}`,
    recordedAt: new Date().toISOString(),
    authorName: null,
    authorId: null,
    noteType: input.noteType,
    title: input.title,
    body: input.body,
  };
  await insertNoteOptimistic(optimisticNote);

  try {
    const result = await mobileStaffTrpcClient.mobile.patients.addClinicalNote.mutate({
      patient_id: input.patientId,
      note_type: input.noteType,
      title: input.title,
      body: input.body,
    });
    const normalizedNote = normalizeClinicalNote(result.data);
    await upsertNote(normalizedNote);
    return normalizedNote;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.patients.addClinicalNote',
    });
    await enqueueSyncItem({
      entityType: 'note',
      entityId: optimisticNote.id,
      operation: 'create',
      payload: { patient_id: input.patientId, ...input },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });
    return optimisticNote;
  }
}

export async function updateClinicalNote(input: {
  id: string;
  patientId: string;
  title: string;
  body: string;
}): Promise<PatientClinicalNote> {
  const optimisticNote = await updateNoteOptimistic(input.id, { title: input.title, body: input.body });

  try {
    const result = await mobileStaffTrpcClient.mobile.patients.updateClinicalNote.mutate({
      id: input.id,
      patient_id: input.patientId,
      title: input.title,
      body: input.body,
    });
    const normalizedNote = normalizeClinicalNote(result.data);
    await upsertNote(normalizedNote);
    return normalizedNote;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.patients.updateClinicalNote',
    });
    await enqueueSyncItem({
      entityType: 'note',
      entityId: input.id,
      operation: 'update',
      payload: { id: input.id, patient_id: input.patientId, title: input.title, body: input.body },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });
    if (optimisticNote) return optimisticNote;
    throw error;
  }
}

// TODO(Phase 10 Wave 2): queueOfflineError for fetchDiagnoses on network failure
export async function fetchDiagnoses(patientId: string): Promise<PatientDiagnosis[]> {
  const cached = await listDiagnoses();
  if (cached.length > 0) {
    return cached;
  }
  const result = await mobileStaffTrpcClient.mobile.patients.listDiagnoses.query({ patient_id: patientId });
  const normalized = result.data.map((d) => normalizeDiagnosis(d));
  await upsertDiagnoses(normalized);
  return normalized;
}

// TODO(Phase 10 Wave 2): queueOfflineError for fetchMedications on network failure
export async function fetchMedications(patientId: string): Promise<PatientMedication[]> {
  const cached = await listMedications();
  if (cached.length > 0) {
    return cached;
  }
  const result = await mobileStaffTrpcClient.mobile.patients.listMedications.query({ patient_id: patientId });
  const normalized = result.data.map((m) => normalizeMedication(m));
  for (const med of normalized) {
    await upsertMedication(med);
  }
  return normalized;
}

export async function markMedicationAdministered(medicationId: string, patientId: string): Promise<PatientMedication> {
  const optimisticMedication = await markMedicationAdministeredOptimistic(medicationId);

  try {
    const result = await mobileStaffTrpcClient.mobile.patients.markMedicationAdministered.mutate({
      id: medicationId,
      patient_id: patientId,
    });
    const normalizedMedication = normalizeMedication(result.data);
    await upsertMedication(normalizedMedication);
    return normalizedMedication;
  } catch (error) {
    await queueOfflineError({
      type: 'api',
      message: error instanceof Error ? error.message : 'Remote update failed',
      endpoint: 'trpc.mobile.patients.markMedicationAdministered',
    });
    await enqueueSyncItem({
      entityType: 'medication',
      entityId: medicationId,
      operation: 'administer',
      payload: { id: medicationId, patient_id: patientId },
      lastError: error instanceof Error ? error.message : 'Remote update failed',
    });
    if (optimisticMedication) return optimisticMedication;
    throw error;
  }
}

export { TokenError } from './auth/token';
