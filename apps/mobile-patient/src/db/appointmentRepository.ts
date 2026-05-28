import { initializePatientDatabase } from './database';
import {
  getEncryptedOfflineItem,
  purgeLegacyPlaintextKey,
  setEncryptedOfflineItem,
} from './encryptedOfflineStore';

const APPOINTMENTS_STORAGE_KEY = '@mobile-patient/db/appointments/v1';

const VALID_SYNC_STATES = ['synced', 'pending_create', 'pending_status_update'] as const;

export type AppointmentSyncState = (typeof VALID_SYNC_STATES)[number];

export interface AppointmentCachePayload {
  id: string;
  providerName: string;
  specialty: string;
  scheduledAt: string;
  status: string;
  reason?: string;
  notes?: string;
}

export interface CachedAppointment extends AppointmentCachePayload {
  syncState: AppointmentSyncState;
  createdAt: number;
  updatedAt: number;
}

let hasBootstrappedDatabase = false;
let memoryAppointments: CachedAppointment[] = [];

function bootstrapDatabase(): void {
  if (hasBootstrappedDatabase) return;
  hasBootstrappedDatabase = true;
  initializePatientDatabase();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function asOptionalString(value: unknown): string | undefined {
  const parsed = asString(value);
  return parsed ?? undefined;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function isSyncState(value: unknown): value is AppointmentSyncState {
  return typeof value === 'string' && VALID_SYNC_STATES.includes(value as AppointmentSyncState);
}

function normalizeCachedAppointment(raw: unknown): CachedAppointment | null {
  if (!isRecord(raw)) return null;

  const id = asString(raw.id);
  const providerName = asString(raw.providerName);
  const specialty = asString(raw.specialty);
  const scheduledAt = asString(raw.scheduledAt);
  const status = asString(raw.status);

  if (!id || !providerName || !specialty || !scheduledAt || !status) {
    return null;
  }

  return {
    id,
    providerName,
    specialty,
    scheduledAt,
    status,
    reason: asOptionalString(raw.reason),
    notes: asOptionalString(raw.notes),
    syncState: isSyncState(raw.syncState) ? raw.syncState : 'synced',
    createdAt: asNumber(raw.createdAt, Date.now()),
    updatedAt: asNumber(raw.updatedAt, Date.now()),
  };
}

async function readCachedAppointments(): Promise<CachedAppointment[]> {
  bootstrapDatabase();
  await purgeLegacyPlaintextKey(APPOINTMENTS_STORAGE_KEY);

  const encrypted = await getEncryptedOfflineItem(APPOINTMENTS_STORAGE_KEY);
  if (!encrypted) return [...memoryAppointments];

  try {
    const parsed = JSON.parse(encrypted);
    if (!Array.isArray(parsed)) return [...memoryAppointments];
    const normalized = parsed.map(normalizeCachedAppointment).filter((entry): entry is CachedAppointment => !!entry);
    memoryAppointments = normalized;
    return normalized;
  } catch {
    return [...memoryAppointments];
  }
}

async function writeCachedAppointments(appointments: CachedAppointment[]): Promise<void> {
  memoryAppointments = [...appointments];
  await purgeLegacyPlaintextKey(APPOINTMENTS_STORAGE_KEY);
  await setEncryptedOfflineItem(APPOINTMENTS_STORAGE_KEY, JSON.stringify(appointments));
}

function sortByScheduledAt(appointments: CachedAppointment[]): CachedAppointment[] {
  return [...appointments].sort((a, b) => {
    const lhs = new Date(a.scheduledAt).getTime();
    const rhs = new Date(b.scheduledAt).getTime();

    if (Number.isNaN(lhs) && Number.isNaN(rhs)) return b.updatedAt - a.updatedAt;
    if (Number.isNaN(lhs)) return 1;
    if (Number.isNaN(rhs)) return -1;
    return lhs - rhs;
  });
}

function upsertById(appointments: CachedAppointment[], next: CachedAppointment): CachedAppointment[] {
  const nextAppointments = [...appointments];
  const index = nextAppointments.findIndex((appointment) => appointment.id === next.id);

  if (index === -1) {
    nextAppointments.push(next);
  } else {
    nextAppointments[index] = next;
  }

  return nextAppointments;
}

export async function listCachedAppointments(): Promise<CachedAppointment[]> {
  return sortByScheduledAt(await readCachedAppointments());
}

export async function getCachedAppointmentById(appointmentId: string): Promise<CachedAppointment | null> {
  const appointments = await readCachedAppointments();
  return appointments.find((appointment) => appointment.id === appointmentId) ?? null;
}

export async function upsertAppointmentsFromRemote(appointments: AppointmentCachePayload[]): Promise<void> {
  const current = await readCachedAppointments();
  const now = Date.now();
  let next = [...current];

  for (const appointment of appointments) {
    const existing = next.find((entry) => entry.id === appointment.id);
    const persisted: CachedAppointment = {
      ...appointment,
      syncState: 'synced',
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    next = upsertById(next, persisted);
  }

  await writeCachedAppointments(next);
}

export async function saveOptimisticAppointment(appointment: AppointmentCachePayload): Promise<CachedAppointment> {
  const current = await readCachedAppointments();
  const now = Date.now();
  const optimistic: CachedAppointment = {
    ...appointment,
    syncState: 'pending_create',
    createdAt: now,
    updatedAt: now,
  };

  await writeCachedAppointments(upsertById(current, optimistic));
  return optimistic;
}

export async function markAppointmentSynced(
  localAppointmentId: string,
  syncedAppointment: AppointmentCachePayload,
): Promise<CachedAppointment> {
  const current = await readCachedAppointments();
  const now = Date.now();
  const existingLocal = current.find((entry) => entry.id === localAppointmentId);
  const deduped = current.filter(
    (entry) => !(entry.id === syncedAppointment.id && syncedAppointment.id !== localAppointmentId),
  );
  const synchronized: CachedAppointment = {
    ...syncedAppointment,
    syncState: 'synced',
    createdAt: existingLocal?.createdAt ?? now,
    updatedAt: now,
  };

  const localIndex = deduped.findIndex((entry) => entry.id === localAppointmentId);
  let next = [...deduped];

  if (localIndex === -1) {
    next = upsertById(next, synchronized);
  } else {
    next[localIndex] = synchronized;
  }

  await writeCachedAppointments(next);
  return synchronized;
}

export async function updateAppointmentStatusOptimistic(
  appointmentId: string,
  status: string,
): Promise<CachedAppointment | null> {
  const current = await readCachedAppointments();
  const index = current.findIndex((appointment) => appointment.id === appointmentId);
  if (index === -1) {
    return null;
  }

  const now = Date.now();
  const existing = current[index];
  const nextState: AppointmentSyncState =
    existing.syncState === 'pending_create' ? 'pending_create' : 'pending_status_update';

  const optimistic: CachedAppointment = {
    ...existing,
    status,
    syncState: nextState,
    updatedAt: now,
  };

  const next = [...current];
  next[index] = optimistic;
  await writeCachedAppointments(next);
  return optimistic;
}
