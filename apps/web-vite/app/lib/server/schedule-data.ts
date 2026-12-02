/**
 * Server-only schedule data helpers for web-vite (TanStack Start).
 *
 * Adapted from apps/web/src/features/schedule/lib/scheduleData.ts.
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { safeServerError } from "./safe-error";
import type { ScheduleWindowInput } from "@khanect/data-layer";

// ---------------------------------------------------------------------------
// Row types (internal)
// ---------------------------------------------------------------------------

interface AppointmentPatientRow {
  first_name: string | null;
  last_name: string | null;
}

interface AppointmentRow {
  id: string;
  patient_id: string;
  provider_id: string;
  scheduled_at: string;
  duration_minutes: number | null;
  status: string | null;
  reason: string | null;
  notes: string | null;
  patient: AppointmentPatientRow | AppointmentPatientRow[] | null;
}

interface TaskRow {
  id: string;
  assigned_to: string;
  title: string;
  description: string | null;
  status: string | null;
  priority: string | null;
  due_at: string | null;
  created_at: string;
}

interface SchedulePatientLookupRow {
  id: string;
  first_name: string | null;
  last_name: string | null;
}

interface ScheduleProviderLookupRow {
  id: string;
  first_name: string | null;
  last_name: string | null;
  role_override: string | null;
  role: { name: string } | { name: string }[] | null;
}

// ---------------------------------------------------------------------------
// Shared utilities
// ---------------------------------------------------------------------------

const ADMIN_ROLES = new Set(["admin", "tenant_admin", "super_admin"]);
const PROVIDER_ROLES = new Set(["provider", "doctor", "medical", "nursing", "clinician"]);
const FULFILLMENT_ROLES = new Set(["fulfillment", "service", "pharmacy", "diagnostic", "lab"]);
const FACILITIES_ROLES = new Set([
  "facilities",
  "housekeeping",
  "maintenance",
  "security",
  "ambulance",
]);
const PROVIDER_SELECTION_ROLES = new Set([
  "provider",
  "doctor",
  "medical",
  "nursing",
  "clinician",
  "admin",
]);

function normalizeRole(role: string | null | undefined): string {
  if (!role) return "";
  return role
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

function formatTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function toDayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

function hasValidDate(value: string | null | undefined): value is string {
  if (!value) return false;
  return !Number.isNaN(new Date(value).getTime());
}

function getPatientName(patient: AppointmentRow["patient"]): string | null {
  if (!patient) return null;
  const row = Array.isArray(patient) ? patient[0] : patient;
  if (!row) return null;
  const first = row.first_name?.trim() ?? "";
  const last = row.last_name?.trim() ?? "";
  const fullName = `${first} ${last}`.trim();
  return fullName || null;
}

function normalizeAppointmentStatus(status: string | null | undefined): string {
  const value = normalizeRole(status);
  if (
    value === "scheduled" ||
    value === "confirmed" ||
    value === "completed" ||
    value === "cancelled" ||
    value === "no_show"
  ) {
    return value;
  }
  return "scheduled";
}

function normalizeTaskStatus(status: string | null | undefined): string {
  const value = normalizeRole(status);
  if (value === "completed") return "completed";
  if (value === "cancelled") return "cancelled";
  if (value === "in_progress") return "confirmed";
  return "scheduled";
}

// ---------------------------------------------------------------------------
// Public result types
// ---------------------------------------------------------------------------

export interface ScheduleEventItem {
  id: string;
  kind: "appointment" | "task";
  providerId: string;
  patientId: string | null;
  scheduledAt: string;
  durationMinutes: number;
  status: string;
  reason: string | null;
  notes: string | null;
  patientName: string | null;
  startTime: string;
  endTime: string;
  dayIndex: number;
}

export interface ScheduleWindowResult {
  events: ScheduleEventItem[];
  warning: string | null;
  /**
   * True when the window holds more events than were returned: a table hit its row cap or the
   * page `limit` cut the list. The UI must say so instead of showing a silently partial calendar.
   */
  truncated: boolean;
}

export interface ScheduleOptionItem {
  id: string;
  label: string;
}

export interface ScheduleFormOptionsResult {
  patients: ScheduleOptionItem[];
  providers: ScheduleOptionItem[];
  warning: string | null;
}

// ---------------------------------------------------------------------------
// Query params
// ---------------------------------------------------------------------------

export interface ScheduleWindowParams {
  tenantId: string;
  profileId: string;
  role: string | null | undefined;
  input: ScheduleWindowInput;
}

export interface SetScheduleEventStatusParams {
  tenantId: string;
  profileId?: string;
  role?: string | null | undefined;
  id: string;
  status: string;
}

// ---------------------------------------------------------------------------
// fetchTenantScheduleWindow
// ---------------------------------------------------------------------------

/** Rows read per table for one window (and the default page size). */
export const SCHEDULE_ROW_CAP = 300;

/**
 * Asks for one row past the cap so a full window can be told apart from a cut one, then drops it.
 * Returns the rows to use and whether more existed.
 */
function capRows<T>(rows: readonly T[]): { rows: T[]; capped: boolean } {
  return { rows: rows.slice(0, SCHEDULE_ROW_CAP), capped: rows.length > SCHEDULE_ROW_CAP };
}

/**
 * Returns schedule events (appointments + tasks) for a time window,
 * explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty — callers must supply a resolved tenant context.
 */
export async function fetchTenantScheduleWindow({
  tenantId,
  profileId,
  role,
  input,
}: ScheduleWindowParams): Promise<ScheduleWindowResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for schedule queries");
  }

  const supabase = await createRequestSupabaseServerClient();
  const normalizedRole = normalizeRole(role);
  // The client sends the exact window it draws (IST midnights, `to` exclusive). Rounding `from` to
  // the server's own midnight would pull in up to a day of earlier events on a UTC host.
  const startIso = new Date(input.from).toISOString();
  const endIso = new Date(input.to).toISOString();
  const search = input.search?.trim().toLowerCase() ?? "";
  const sortBy = input.sortBy ?? "scheduledAt";
  const sortDirection = input.sortDirection ?? "asc";
  const limit = input.limit ?? SCHEDULE_ROW_CAP;
  const offset = input.offset ?? 0;
  const statusFilter = input.status as readonly string[] | undefined;
  const warnings: string[] = [];
  let rowsCapped = false;

  let appointmentRows: AppointmentRow[] = [];

  const shouldLoadAppointments =
    !FACILITIES_ROLES.has(normalizedRole) &&
    (ADMIN_ROLES.has(normalizedRole) ||
      PROVIDER_ROLES.has(normalizedRole) ||
      FULFILLMENT_ROLES.has(normalizedRole));

  if (shouldLoadAppointments) {
    let appointmentQuery = supabase
      .from("appointments")
      .select(
        "id, patient_id, provider_id, scheduled_at, duration_minutes, status, reason, notes, patient:patients(first_name, last_name)",
      )
      .eq("tenant_id", tenantId)
      .gte("scheduled_at", startIso)
      .lt("scheduled_at", endIso)
      .order("scheduled_at", { ascending: true });

    if (PROVIDER_ROLES.has(normalizedRole)) {
      appointmentQuery = appointmentQuery.eq("provider_id", profileId);
    }

    appointmentQuery = appointmentQuery.limit(SCHEDULE_ROW_CAP + 1);

    const { data, error } = await appointmentQuery;
    if (error) {
      warnings.push("appointments");
    } else {
      const capped = capRows((data ?? []) as AppointmentRow[]);
      appointmentRows = capped.rows;
      rowsCapped ||= capped.capped;
    }
  }

  let taskQuery = supabase
    .from("tasks")
    .select("id, assigned_to, title, description, status, priority, due_at, created_at")
    .eq("tenant_id", tenantId)
    .gte("due_at", startIso)
    .lt("due_at", endIso)
    .order("due_at", { ascending: true });

  if (!ADMIN_ROLES.has(normalizedRole)) {
    taskQuery = taskQuery.eq("assigned_to", profileId);
  }

  taskQuery = taskQuery.limit(SCHEDULE_ROW_CAP + 1);

  const { data: taskData, error: taskError } = await taskQuery;
  if (taskError) {
    warnings.push("tasks");
  }

  const cappedTasks = capRows((taskData ?? []) as TaskRow[]);
  const taskRows = cappedTasks.rows;
  rowsCapped ||= cappedTasks.capped;

  const events: ScheduleEventItem[] = [];

  for (const row of appointmentRows) {
    if (!hasValidDate(row.scheduled_at)) continue;
    const start = new Date(row.scheduled_at);
    const safeDuration = Math.max(15, Math.min(480, row.duration_minutes ?? 30));
    const end = addMinutes(start, safeDuration);
    events.push({
      id: row.id,
      kind: "appointment",
      providerId: row.provider_id,
      patientId: row.patient_id ?? null,
      scheduledAt: row.scheduled_at,
      durationMinutes: safeDuration,
      status: normalizeAppointmentStatus(row.status),
      reason: row.reason ?? null,
      notes: row.notes ?? null,
      patientName: getPatientName(row.patient),
      startTime: formatTime(start),
      endTime: formatTime(end),
      dayIndex: toDayIndex(start),
    });
  }

  for (const row of taskRows) {
    if (!hasValidDate(row.due_at)) continue;
    const start = new Date(row.due_at!);
    const end = addMinutes(start, 30);
    events.push({
      id: row.id,
      kind: "task",
      providerId: row.assigned_to,
      patientId: null,
      scheduledAt: row.due_at!,
      durationMinutes: 30,
      status: normalizeTaskStatus(row.status),
      reason: row.title,
      notes: row.description ?? null,
      patientName: null,
      startTime: formatTime(start),
      endTime: formatTime(end),
      dayIndex: toDayIndex(start),
    });
  }

  events.sort((a, b) => {
    if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
    return a.startTime.localeCompare(b.startTime);
  });

  const filteredEvents = events.filter((event) => {
    if (input.providerId && event.providerId !== input.providerId) return false;
    if (input.patientId && event.patientId !== input.patientId) return false;
    if (statusFilter?.length && !statusFilter.includes(event.status)) return false;
    if (!search) return true;
    return [event.patientName ?? "", event.reason ?? "", event.notes ?? ""]
      .map((value) => value.toLowerCase())
      .some((value) => value.includes(search));
  });

  const sortedEvents = [...filteredEvents].sort((a, b) => {
    const direction = sortDirection === "desc" ? -1 : 1;
    const left =
      sortBy === "status"
        ? a.status
        : sortBy === "patientName"
          ? (a.patientName ?? "")
          : sortBy === "reason"
            ? (a.reason ?? "")
            : a.scheduledAt;
    const right =
      sortBy === "status"
        ? b.status
        : sortBy === "patientName"
          ? (b.patientName ?? "")
          : sortBy === "reason"
            ? (b.reason ?? "")
            : b.scheduledAt;
    return left.localeCompare(right) * direction;
  });

  const pagedEvents = sortedEvents.slice(offset, offset + limit);

  return {
    events: pagedEvents,
    warning: warnings.length > 0 ? "Some schedule data could not be loaded." : null,
    truncated: rowsCapped || sortedEvents.length > offset + limit,
  };
}

// ---------------------------------------------------------------------------
// fetchTenantScheduleFormOptions
// ---------------------------------------------------------------------------

/**
 * Returns patient and provider options for schedule forms,
 * scoped to the given tenantId.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantScheduleFormOptions(
  tenantId: string,
): Promise<ScheduleFormOptionsResult> {
  if (!tenantId) {
    throw new Error("tenantId is required for schedule form options");
  }

  const supabase = await createRequestSupabaseServerClient();

  const patientsResult = await supabase
    .from("patients")
    .select("id, first_name, last_name")
    .eq("tenant_id", tenantId)
    .order("first_name", { ascending: true })
    .limit(300);

  const providersResult = await supabase
    .from("users")
    .select("id, first_name, last_name, role_override, role:roles(name)")
    .eq("tenant_id", tenantId)
    .order("first_name", { ascending: true })
    .limit(300);

  const warnings: string[] = [];
  if (patientsResult.error) warnings.push("patients");
  if (providersResult.error) warnings.push("providers");

  const patients = ((patientsResult.data ?? []) as SchedulePatientLookupRow[]).map((p) => {
    const first = p.first_name?.trim() ?? "";
    const last = p.last_name?.trim() ?? "";
    return {
      id: p.id,
      label: `${first} ${last}`.trim() || `Patient ${p.id.slice(0, 8)}`,
    };
  });

  const providers = ((providersResult.data ?? []) as ScheduleProviderLookupRow[])
    .filter((p) => {
      const roleName = Array.isArray(p.role) ? p.role[0]?.name : p.role?.name;
      return PROVIDER_SELECTION_ROLES.has(normalizeRole(p.role_override ?? roleName ?? ""));
    })
    .map((p) => {
      const first = p.first_name?.trim() ?? "";
      const last = p.last_name?.trim() ?? "";
      return {
        id: p.id,
        label: `${first} ${last}`.trim() || `Provider ${p.id.slice(0, 8)}`,
      };
    });

  return {
    patients,
    providers,
    warning: warnings.length > 0 ? "Some form options could not be loaded." : null,
  };
}

// ---------------------------------------------------------------------------
// setTenantScheduleEventStatus
// ---------------------------------------------------------------------------

/**
 * Updates the status of a schedule event, applying explicit tenant_id and
 * event id filters to prevent cross-tenant mutations.
 *
 * Throws if `tenantId` or `id` is empty.
 */
export async function setTenantScheduleEventStatus({
  tenantId,
  profileId,
  role,
  id,
  status,
}: SetScheduleEventStatusParams): Promise<void> {
  if (!tenantId) {
    throw new Error("tenantId is required for schedule mutations");
  }
  if (!id) {
    throw new Error("event id is required for schedule mutations");
  }

  const supabase = await createRequestSupabaseServerClient();

  // Supabase JS without a typed schema treats the update payload as 'never' —
  // cast through unknown to allow arbitrary update data while preserving runtime correctness.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (supabase as any)
    .from("appointments")
    .update({ status })
    .eq("tenant_id", tenantId)
    .eq("id", id);

  if (PROVIDER_ROLES.has(normalizeRole(role))) {
    query = query.eq("provider_id", profileId ?? "");
  }

  const { error } = await query.select();

  if (error) {
    throw safeServerError("Failed to update appointment status", error);
  }
}
