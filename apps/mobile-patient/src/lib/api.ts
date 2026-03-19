import type {
  MobilePatientClinicalSummary as RemotePatientClinicalSummary,
  MobileScheduleEvent as RemoteScheduleAppointment,
  MobileScheduleTimelineEvent as RemoteScheduleTimelineEvent,
  ScheduleEventCreateInput as RemoteScheduleEventCreateInput,
  ScheduleEventSetStatusInput as RemoteScheduleEventSetStatusInput,
} from '@khanect/api-client';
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

export type { MedicalRecord, NotificationMessage, RemotePatientClinicalSummary as PatientClinicalSummary };

function isScheduleStatus(value: unknown): value is ScheduleEventStatus {
  return typeof value === 'string' && VALID_STATUSES.includes(value as ScheduleEventStatus);
}

function toOptionalString(value: string | null | undefined): string | undefined {
  return value ?? undefined;
}

function normalizeTimelineEvent(event: RemoteScheduleTimelineEvent): ScheduleEvent | null {
  if (event.kind !== 'appointment') {
    return null;
  }

  if (Number.isNaN(new Date(event.starts_at).getTime())) {
    return null;
  }

  return {
    id: event.id,
    providerName: 'Provider',
    specialty: 'General Consultation',
    scheduledAt: event.starts_at,
    status: isScheduleStatus(event.status) ? event.status : 'scheduled',
    reason: event.title,
    notes: toOptionalString(event.notes),
  };
}

function normalizeAppointmentResponse(
  event: RemoteScheduleAppointment,
  fallbackId: string,
): ScheduleEvent | null {
  if (Number.isNaN(new Date(event.scheduled_at).getTime())) {
    return null;
  }

  return {
    id: event.id || fallbackId,
    providerName: 'Provider',
    specialty: 'General Consultation',
    scheduledAt: event.scheduled_at,
    status: isScheduleStatus(event.status) ? event.status : 'scheduled',
    reason: toOptionalString(event.reason),
    notes: toOptionalString(event.notes),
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
  const result = await mobilePatientTrpcClient.mobile.schedule.events.list.query({});
  const events = result.data
    .map((event) => normalizeTimelineEvent(event))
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
    const payload: RemoteScheduleEventCreateInput = {
      provider_id: input.providerId,
      scheduled_at: input.scheduledAt,
      reason: input.reason,
      notes: input.notes,
      duration_minutes: input.durationMinutes ?? 30,
    };
    const result = await mobilePatientTrpcClient.mobile.schedule.events.create.mutate(payload);

    const createdEvent = normalizeAppointmentResponse(result.data, optimisticEvent.id) ?? optimisticEvent;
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
    const payload: RemoteScheduleEventSetStatusInput = {
      id: scheduleEventId,
      status,
    };
    const result = await mobilePatientTrpcClient.mobile.schedule.events.setStatus.mutate(payload);

    const syncedEvent = normalizeAppointmentResponse(result.data, scheduleEventId) ?? optimisticEvent;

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

export async function fetchPatientClinicalSummary(patientId: string): Promise<RemotePatientClinicalSummary> {
  const result = await mobilePatientTrpcClient.mobile.patients.clinicalSummary.query({ id: patientId });
  return result.data;
}

export async function fetchMedicalRecords(): Promise<MedicalRecord[]> {
  return listMedicalRecords();
}

export async function fetchNotifications(): Promise<NotificationMessage[]> {
  return listNotifications();
}
