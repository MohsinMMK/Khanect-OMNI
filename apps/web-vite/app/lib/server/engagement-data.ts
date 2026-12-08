/**
 * Engagement data helpers — proxy to the Encore engagement service.
 *
 * The engagement endpoints are `auth` endpoints: the shared encoreFetch
 * forwards the caller's Supabase bearer token (sent by jwtInterceptorMiddleware)
 * and the backend derives tenant, user and role from that token. No identity is
 * sent in headers. Backend paths are `/engagement/...` (no `/api` prefix).
 */

import type { UpdateReminderInput } from "@khanect/data-layer";
import { encoreFetch } from "./encore-fetch";
import { safeServerError } from "./safe-error";

export interface HealthTimelineEvent {
  id: string;
  tenant_id: string;
  patient_id: string;
  type: string;
  date: string;
  title: string;
  description?: string;
  provider?: string;
  department?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface HealthTimelineResponse {
  patient_id: string;
  events: HealthTimelineEvent[];
}

export interface Reminder {
  id: string;
  tenant_id: string;
  patient_id: string;
  appointment_id?: string;
  type: string;
  status: string;
  scheduled_at: string;
  sent_at?: string;
  content: string;
  created_at: string;
}

export interface ReminderListResponse {
  reminders: Reminder[];
}

export interface HealthEducationArticle {
  id: string;
  tenant_id: string;
  title: string;
  content: string;
  language: string;
  category: string;
  tags?: string[];
  author?: string;
  published_at: string;
  read_time_minutes?: number;
  is_active: boolean;
  created_at: string;
}

export interface HealthEducationListResponse {
  articles: HealthEducationArticle[];
}

async function engagementFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  try {
    return await encoreFetch<T>(path, init);
  } catch (error) {
    throw safeServerError("Engagement request failed", { path, error });
  }
}

export async function fetchHealthTimeline(patientId: string): Promise<HealthTimelineResponse> {
  return engagementFetch(`/engagement/timeline/${encodeURIComponent(patientId)}`, {
    method: "GET",
  });
}

export async function createTimelineEvent(data: {
  patient_id: string;
  type: string;
  date: string;
  title: string;
  description?: string;
  provider?: string;
  department?: string;
}): Promise<HealthTimelineEvent> {
  return engagementFetch("/engagement/timeline", { method: "POST", body: JSON.stringify(data) });
}

export async function fetchReminders(patientId: string): Promise<ReminderListResponse> {
  return engagementFetch(`/engagement/reminders/${encodeURIComponent(patientId)}`, {
    method: "GET",
  });
}

export async function createReminder(data: {
  patient_id: string;
  appointment_id?: string;
  type: string;
  scheduled_at: string;
  content?: string;
}): Promise<Reminder> {
  return engagementFetch("/engagement/reminders", { method: "POST", body: JSON.stringify(data) });
}

export async function updateReminder(id: string, data: UpdateReminderInput): Promise<Reminder> {
  return engagementFetch(`/engagement/reminders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteReminder(id: string): Promise<void> {
  await engagementFetch<unknown>(`/engagement/reminders/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function fetchAllReminders(): Promise<ReminderListResponse> {
  return engagementFetch("/engagement/reminders", { method: "GET" });
}

export async function fetchHealthEducation(input: {
  language?: string;
  category?: string;
}): Promise<HealthEducationListResponse> {
  const params = new URLSearchParams();
  if (input.language) params.set("language", input.language);
  if (input.category) params.set("category", input.category);
  const qs = params.toString();
  return engagementFetch(`/engagement/education${qs ? "?" + qs : ""}`, { method: "GET" });
}
