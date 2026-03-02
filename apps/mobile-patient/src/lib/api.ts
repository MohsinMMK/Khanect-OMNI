import {
  getCachedAppointmentById,
  listCachedAppointments,
  markAppointmentSynced,
  saveOptimisticAppointment,
  updateAppointmentStatusOptimistic,
  upsertAppointmentsFromRemote,
  type AppointmentCachePayload,
  type CachedAppointment,
} from '../db/appointmentRepository';
import {
  listMedicalRecords,
  listNotifications,
  type MedicalRecord,
  type NotificationMessage,
} from '../db/contentRepository';
import { enqueueCreateScheduleEventSync, enqueueSetScheduleEventStatusSync } from '../db/syncQueue';
import { mobilePatientTrpcClient } from './trpc/client';

export type ScheduleEventStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

const VALID_STATUSES: ScheduleEventStatus[] = ['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'];

export interface ScheduleEvent {
  id: string;
  providerName: string;
  specialty: string;
  scheduledAt: string;
  status: ScheduleEventStatus;
  reason?: string;
  notes?: string;
}

export interface CreateScheduleEventInput {
  providerId: string;
  scheduledAt: string;
  reason?: string;
  notes?: string;
  durationMinutes?: number;
}

export type { MedicalRecord, NotificationMessage };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isScheduleStatus(value: unknown): value is ScheduleEventStatus {
  return typeof value === 'string' && VALID_STATUSES.includes(value as ScheduleEventStatus);
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function extractEventList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!isRecord(payload)) return [];

  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.events)) return payload.events;

  if (isRecord(payload.data)) {
    if (Array.isArray(payload.data.events)) return payload.data.events;
    if (Array.isArray(payload.data.items)) return payload.data.items;
  }

  return [];
}

function extractSingleEvent(payload: unknown): unknown | null {
  if (isRecord(payload)) {
    if (isRecord(payload.data)) return payload.data;
    if (isRecord(payload.event)) return payload.event;
  }

  if (isRecord(payload)) return payload;
  return null;
}

function normalizeScheduleEvent(rawEvent: unknown, fallbackId: string): ScheduleEvent | null {
  if (!isRecord(rawEvent)) return null;

  const scheduledAt =
    asString(rawEvent.scheduled_at) ||
    asString(rawEvent.scheduledAt) ||
    asString(rawEvent.start_at) ||
    asString(rawEvent.starts_at);

  if (!scheduledAt || Number.isNaN(new Date(scheduledAt).getTime())) {
    return null;
  }

  const provider =
    (isRecord(rawEvent.provider) ? rawEvent.provider : null) ||
    (isRecord(rawEvent.doctor) ? rawEvent.doctor : null);

  const providerName =
    asString(rawEvent.provider_name) ||
    asString(rawEvent.providerName) ||
    (provider ? asString(provider.name) : null) ||
    asString(rawEvent.doctor_name) ||
    asString(rawEvent.doctorName) ||
    'Provider';

  const specialty =
    asString(rawEvent.specialty) ||
    asString(rawEvent.provider_specialty) ||
    (provider ? asString(provider.specialty) : null) ||
    asString(rawEvent.department) ||
    'General Consultation';

  const rawStatus = asString(rawEvent.status);

  return {
    id: asString(rawEvent.id) || fallbackId,
    providerName,
    specialty,
    scheduledAt,
    status: isScheduleStatus(rawStatus) ? rawStatus : 'scheduled',
    reason: asString(rawEvent.reason) || undefined,
    notes: asString(rawEvent.notes) || undefined,
  };
}

function toAppointmentCachePayload(event: ScheduleEvent): AppointmentCachePayload {
  return {
    id: event.id,
    providerName: event.providerName,
    specialty: event.specialty,
    scheduledAt: event.scheduledAt,
    status: event.status,
    reason: event.reason,
    notes: event.notes,
  };
}

function fromCachedAppointment(cachedAppointment: CachedAppointment): ScheduleEvent {
  return {
    id: cachedAppointment.id,
    providerName: cachedAppointment.providerName,
    specialty: cachedAppointment.specialty,
    scheduledAt: cachedAppointment.scheduledAt,
    status: isScheduleStatus(cachedAppointment.status) ? cachedAppointment.status : 'scheduled',
    reason: cachedAppointment.reason,
    notes: cachedAppointment.notes,
  };
}

async function readCachedScheduleEvents(): Promise<ScheduleEvent[]> {
  const cachedAppointments = await listCachedAppointments();
  return cachedAppointments.map((appointment) => fromCachedAppointment(appointment));
}

async function refreshScheduleEventsFromRemote(): Promise<ScheduleEvent[]> {
  const payload = await mobilePatientTrpcClient.mobile.schedule.events.list.query({});
  const events = extractEventList(payload)
    .map((event, index) => normalizeScheduleEvent(event, `event-${index + 1}`))
    .filter((event): event is ScheduleEvent => event !== null);

  if (events.length > 0) {
    await upsertAppointmentsFromRemote(events.map((event) => toAppointmentCachePayload(event)));
  }

  return readCachedScheduleEvents();
}

function buildOptimisticScheduleEvent(input: CreateScheduleEventInput): ScheduleEvent {
  return {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    providerName: 'Provider',
    specialty: 'General Consultation',
    scheduledAt: input.scheduledAt,
    status: 'scheduled',
    reason: input.reason,
    notes: input.notes,
  };
}

export async function fetchScheduleEvents(): Promise<ScheduleEvent[]> {
  const cachedEvents = await readCachedScheduleEvents();

  if (cachedEvents.length > 0) {
    // Keep UI responsive with local data while a background refresh updates persistence.
    void refreshScheduleEventsFromRemote().catch(() => undefined);
    return cachedEvents;
  }

  try {
    return await refreshScheduleEventsFromRemote();
  } catch (error) {
    if (cachedEvents.length > 0) return cachedEvents;
    throw error;
  }
}

export async function createScheduleEvent(input: CreateScheduleEventInput): Promise<ScheduleEvent> {
  const optimisticCachedEvent = await saveOptimisticAppointment(toAppointmentCachePayload(buildOptimisticScheduleEvent(input)));
  const optimisticEvent = fromCachedAppointment(optimisticCachedEvent);

  try {
    const payload = await mobilePatientTrpcClient.mobile.schedule.events.create.mutate({
      provider_id: input.providerId,
      scheduled_at: input.scheduledAt,
      reason: input.reason,
      notes: input.notes,
      duration_minutes: input.durationMinutes ?? 30,
    });

    const createdEvent = normalizeScheduleEvent(extractSingleEvent(payload), optimisticEvent.id) ?? optimisticEvent;
    const syncedAppointment = await markAppointmentSynced(optimisticEvent.id, toAppointmentCachePayload(createdEvent));
    return fromCachedAppointment(syncedAppointment);
  } catch {
    await enqueueCreateScheduleEventSync(optimisticEvent.id, {
      providerId: input.providerId,
      scheduledAt: input.scheduledAt,
      reason: input.reason ?? null,
      notes: input.notes ?? null,
      durationMinutes: input.durationMinutes ?? 30,
    });

    return optimisticEvent;
  }
}

export async function setScheduleEventStatus(
  scheduleEventId: string,
  status: ScheduleEventStatus,
): Promise<ScheduleEvent> {
  const optimisticCached = await updateAppointmentStatusOptimistic(scheduleEventId, status);
  const optimisticEvent = optimisticCached ? fromCachedAppointment(optimisticCached) : null;

  try {
    const payload = await mobilePatientTrpcClient.mobile.schedule.events.setStatus.mutate({
      id: scheduleEventId,
      status,
    });

    const syncedEvent =
      normalizeScheduleEvent(extractSingleEvent(payload), scheduleEventId) ?? optimisticEvent;

    if (!syncedEvent) {
      throw new Error('Unable to reconcile schedule status update');
    }

    const syncedAppointment = await markAppointmentSynced(
      scheduleEventId,
      toAppointmentCachePayload(syncedEvent),
    );
    return fromCachedAppointment(syncedAppointment);
  } catch (error) {
    await enqueueSetScheduleEventStatusSync(scheduleEventId, {
      id: scheduleEventId,
      status,
    });

    if (optimisticEvent) {
      return optimisticEvent;
    }

    const cached = await getCachedAppointmentById(scheduleEventId);
    if (cached) {
      return fromCachedAppointment(cached);
    }

    throw error;
  }
}

export async function fetchMedicalRecords(): Promise<MedicalRecord[]> {
  return listMedicalRecords();
}

export async function fetchNotifications(): Promise<NotificationMessage[]> {
  return listNotifications();
}
