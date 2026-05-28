/**
 * Engagement data helpers — proxy to Encore backend.
 */

import { requireEnv } from "@/lib/env";

const ENCORE_API_URL = requireEnv(
  "VITE_ENCORE_API_URL",
  import.meta.env.VITE_ENCORE_API_URL,
  "http://localhost:4000",
);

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

async function encoreFetch(
  path: string,
  options: RequestInit,
  tenantId: string,
  userId: string,
  role: string,
) {
  const response = await fetch(`${ENCORE_API_URL}/api${path}`, {
    ...options,
    headers: {
      ...options.headers,
      "Content-Type": "application/json",
      "X-Tenant-ID": tenantId,
      "X-User-ID": userId,
      "X-User-Role": role,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Service unavailable" }));
    throw new Error(`${path} failed: ${error.message || response.statusText}`);
  }

  return response.json();
}

export async function fetchHealthTimeline(
  patientId: string,
  ctx: { tenantId: string; userId: string; role: string },
): Promise<HealthTimelineResponse> {
  return encoreFetch(
    `/engagement/timeline/${encodeURIComponent(patientId)}`,
    { method: "GET" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function createTimelineEvent(
  data: {
    patient_id: string;
    type: string;
    date: string;
    title: string;
    description?: string;
    provider?: string;
    department?: string;
  },
  ctx: { tenantId: string; userId: string; role: string },
): Promise<HealthTimelineEvent> {
  return encoreFetch(
    "/engagement/timeline",
    { method: "POST", body: JSON.stringify(data) },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function fetchReminders(
  patientId: string,
  ctx: { tenantId: string; userId: string; role: string },
): Promise<ReminderListResponse> {
  return encoreFetch(
    `/engagement/reminders/${encodeURIComponent(patientId)}`,
    { method: "GET" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function createReminder(
  data: {
    patient_id: string;
    appointment_id?: string;
    type: string;
    scheduled_at: string;
    content?: string;
  },
  ctx: { tenantId: string; userId: string; role: string },
): Promise<Reminder> {
  return encoreFetch(
    "/engagement/reminders",
    { method: "POST", body: JSON.stringify(data) },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function updateReminder(
  id: string,
  data: { status: string },
  ctx: { tenantId: string; userId: string; role: string },
): Promise<Reminder> {
  return encoreFetch(
    `/engagement/reminders/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(data) },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function deleteReminder(
  id: string,
  ctx: { tenantId: string; userId: string; role: string },
): Promise<void> {
  await encoreFetch(
    `/engagement/reminders/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function fetchAllReminders(ctx: {
  tenantId: string;
  userId: string;
  role: string;
}): Promise<ReminderListResponse> {
  return encoreFetch(
    "/engagement/reminders",
    { method: "GET" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}

export async function fetchHealthEducation(
  input: { language?: string; category?: string },
  ctx: { tenantId: string; userId: string; role: string },
): Promise<HealthEducationListResponse> {
  const params = new URLSearchParams();
  if (input.language) params.set("language", input.language);
  if (input.category) params.set("category", input.category);
  const qs = params.toString();
  return encoreFetch(
    `/engagement/education${qs ? "?" + qs : ""}`,
    { method: "GET" },
    ctx.tenantId,
    ctx.userId,
    ctx.role,
  );
}
