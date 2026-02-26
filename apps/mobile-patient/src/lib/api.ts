import { supabase } from './supabase';
import { useAuthStore } from '../stores/authStore';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1/mobile';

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isScheduleStatus(value: unknown): value is ScheduleEventStatus {
  return typeof value === 'string' && VALID_STATUSES.includes(value as ScheduleEventStatus);
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function extractErrorMessage(payload: unknown): string | null {
  if (!isRecord(payload)) return null;

  const error = payload.error;
  if (!isRecord(error)) return null;

  const message = error.message;
  return typeof message === 'string' && message.trim().length > 0 ? message : null;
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

async function getAccessToken(): Promise<string> {
  const sessionInStore = useAuthStore.getState().session;
  if (sessionInStore?.access_token) {
    return sessionInStore.access_token;
  }

  const { data } = await supabase.auth.getSession();
  if (data.session?.access_token) {
    return data.session.access_token;
  }

  throw new Error('Authentication required');
}

async function request(path: string, options?: RequestInit): Promise<unknown> {
  const accessToken = await getAccessToken();

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...options?.headers,
    },
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(extractErrorMessage(payload) || 'Schedule request failed');
  }

  return payload;
}

export async function fetchScheduleEvents(): Promise<ScheduleEvent[]> {
  const payload = await request('/schedule/events');
  const events = extractEventList(payload)
    .map((event, index) => normalizeScheduleEvent(event, `event-${index + 1}`))
    .filter((event): event is ScheduleEvent => event !== null);

  return events;
}

export async function createScheduleEvent(input: CreateScheduleEventInput): Promise<ScheduleEvent> {
  const payload = await request('/schedule/events', {
    method: 'POST',
    body: JSON.stringify({
      provider_id: input.providerId,
      scheduled_at: input.scheduledAt,
      reason: input.reason,
      notes: input.notes,
      duration_minutes: input.durationMinutes ?? 30,
    }),
  });

  const createdEvent = normalizeScheduleEvent(extractSingleEvent(payload), `event-${Date.now()}`);

  if (createdEvent) {
    return createdEvent;
  }

  return {
    id: `event-${Date.now()}`,
    providerName: 'Provider',
    specialty: 'General Consultation',
    scheduledAt: input.scheduledAt,
    status: 'scheduled',
    reason: input.reason,
    notes: input.notes,
  };
}
