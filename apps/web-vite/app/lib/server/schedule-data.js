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
import { createSupabaseServerClient } from '../supabase/server';
// ---------------------------------------------------------------------------
// Shared utilities
// ---------------------------------------------------------------------------
const ADMIN_ROLES = new Set(['admin', 'tenant_admin', 'super_admin']);
const PROVIDER_ROLES = new Set(['provider', 'doctor', 'medical', 'nursing', 'clinician']);
const FULFILLMENT_ROLES = new Set(['fulfillment', 'service', 'pharmacy', 'diagnostic', 'lab']);
const FACILITIES_ROLES = new Set(['facilities', 'housekeeping', 'maintenance', 'security', 'ambulance']);
const PROVIDER_SELECTION_ROLES = new Set(['provider', 'doctor', 'medical', 'nursing', 'clinician', 'admin']);
function normalizeRole(role) {
    if (!role)
        return '';
    return role.trim().toLowerCase().replace(/[\s-]+/g, '_');
}
function startOfDay(date) {
    const value = new Date(date);
    value.setHours(0, 0, 0, 0);
    return value;
}
function addMinutes(date, minutes) {
    return new Date(date.getTime() + minutes * 60_000);
}
function formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}
function toDayIndex(date) {
    return (date.getDay() + 6) % 7;
}
function hasValidDate(value) {
    if (!value)
        return false;
    return !Number.isNaN(new Date(value).getTime());
}
function getPatientName(patient) {
    if (!patient)
        return null;
    const row = Array.isArray(patient) ? patient[0] : patient;
    if (!row)
        return null;
    const first = row.first_name?.trim() ?? '';
    const last = row.last_name?.trim() ?? '';
    const fullName = `${first} ${last}`.trim();
    return fullName || null;
}
// ---------------------------------------------------------------------------
// fetchTenantScheduleWindow
// ---------------------------------------------------------------------------
/**
 * Returns schedule events (appointments + tasks) for a time window,
 * explicitly scoped to `tenantId`.
 *
 * Throws if `tenantId` is empty — callers must supply a resolved tenant context.
 */
export async function fetchTenantScheduleWindow({ tenantId, profileId, role, from, to, }) {
    if (!tenantId) {
        throw new Error('tenantId is required for schedule queries');
    }
    const supabase = createSupabaseServerClient();
    const normalizedRole = normalizeRole(role);
    const windowStart = startOfDay(from);
    const windowEnd = new Date(to);
    const startIso = windowStart.toISOString();
    const endIso = windowEnd.toISOString();
    const warnings = [];
    let appointmentRows = [];
    const shouldLoadAppointments = !FACILITIES_ROLES.has(normalizedRole) &&
        (ADMIN_ROLES.has(normalizedRole) ||
            PROVIDER_ROLES.has(normalizedRole) ||
            FULFILLMENT_ROLES.has(normalizedRole));
    if (shouldLoadAppointments) {
        let appointmentQuery = supabase
            .from('appointments')
            .select('id, patient_id, provider_id, scheduled_at, duration_minutes, status, reason, notes, patient:patients(first_name, last_name)')
            .eq('tenant_id', tenantId)
            .gte('scheduled_at', startIso)
            .lt('scheduled_at', endIso)
            .order('scheduled_at', { ascending: true })
            .limit(300);
        if (PROVIDER_ROLES.has(normalizedRole)) {
            appointmentQuery = appointmentQuery.eq('provider_id', profileId);
        }
        const { data, error } = await appointmentQuery;
        if (error) {
            warnings.push('appointments');
        }
        else {
            appointmentRows = (data ?? []);
        }
    }
    let taskQuery = supabase
        .from('tasks')
        .select('id, assigned_to, title, description, status, priority, due_at, created_at')
        .eq('tenant_id', tenantId)
        .gte('due_at', startIso)
        .lt('due_at', endIso)
        .order('due_at', { ascending: true })
        .limit(300);
    if (!ADMIN_ROLES.has(normalizedRole)) {
        taskQuery = taskQuery.eq('assigned_to', profileId);
    }
    const { data: taskData, error: taskError } = await taskQuery;
    if (taskError) {
        warnings.push('tasks');
    }
    const taskRows = (taskData ?? []);
    const events = [];
    for (const row of appointmentRows) {
        if (!hasValidDate(row.scheduled_at))
            continue;
        const start = new Date(row.scheduled_at);
        const safeDuration = Math.max(15, Math.min(480, row.duration_minutes ?? 30));
        const end = addMinutes(start, safeDuration);
        events.push({
            id: `appointment-${row.id}`,
            providerId: row.provider_id,
            patientId: row.patient_id ?? null,
            scheduledAt: row.scheduled_at,
            durationMinutes: safeDuration,
            status: String(row.status ?? '').toLowerCase(),
            reason: row.reason ?? null,
            notes: row.notes ?? null,
            patientName: getPatientName(row.patient),
            startTime: formatTime(start),
            endTime: formatTime(end),
            dayIndex: toDayIndex(start),
        });
    }
    for (const row of taskRows) {
        if (!hasValidDate(row.due_at))
            continue;
        const start = new Date(row.due_at);
        const end = addMinutes(start, 30);
        events.push({
            id: `task-${row.id}`,
            providerId: row.assigned_to,
            patientId: null,
            scheduledAt: row.due_at,
            durationMinutes: 30,
            status: String(row.status ?? '').toLowerCase(),
            reason: row.title,
            notes: row.description ?? null,
            patientName: null,
            startTime: formatTime(start),
            endTime: formatTime(end),
            dayIndex: toDayIndex(start),
        });
    }
    events.sort((a, b) => {
        if (a.dayIndex !== b.dayIndex)
            return a.dayIndex - b.dayIndex;
        return a.startTime.localeCompare(b.startTime);
    });
    return {
        events,
        warning: warnings.length > 0 ? 'Some schedule data could not be loaded.' : null,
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
export async function fetchTenantScheduleFormOptions(tenantId) {
    if (!tenantId) {
        throw new Error('tenantId is required for schedule form options');
    }
    const supabase = createSupabaseServerClient();
    const [patientsResult, providersResult] = await Promise.all([
        supabase
            .from('patients')
            .select('id, first_name, last_name')
            .eq('tenant_id', tenantId)
            .order('first_name', { ascending: true })
            .limit(300),
        supabase
            .from('users')
            .select('id, first_name, last_name, role_override, role:roles(name)')
            .eq('tenant_id', tenantId)
            .order('first_name', { ascending: true })
            .limit(300),
    ]);
    const warnings = [];
    if (patientsResult.error)
        warnings.push('patients');
    if (providersResult.error)
        warnings.push('providers');
    const patients = (patientsResult.data ?? []).map((p) => {
        const first = p.first_name?.trim() ?? '';
        const last = p.last_name?.trim() ?? '';
        return {
            id: p.id,
            label: `${first} ${last}`.trim() || `Patient ${p.id.slice(0, 8)}`,
        };
    });
    const providers = (providersResult.data ?? [])
        .filter((p) => {
        const roleName = Array.isArray(p.role) ? p.role[0]?.name : p.role?.name;
        return PROVIDER_SELECTION_ROLES.has(normalizeRole(p.role_override ?? roleName ?? ''));
    })
        .map((p) => {
        const first = p.first_name?.trim() ?? '';
        const last = p.last_name?.trim() ?? '';
        return {
            id: p.id,
            label: `${first} ${last}`.trim() || `Provider ${p.id.slice(0, 8)}`,
        };
    });
    return {
        patients,
        providers,
        warning: warnings.length > 0 ? 'Some form options could not be loaded.' : null,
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
export async function setTenantScheduleEventStatus({ tenantId, id, status, }) {
    if (!tenantId) {
        throw new Error('tenantId is required for schedule mutations');
    }
    if (!id) {
        throw new Error('event id is required for schedule mutations');
    }
    const supabase = createSupabaseServerClient();
    // Supabase JS without a typed schema treats the update payload as 'never' —
    // cast through unknown to allow arbitrary update data while preserving runtime correctness.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('tenant_id', tenantId)
        .eq('id', id)
        .select();
    if (error) {
        throw new Error(`Failed to update appointment status: ${error.message}`);
    }
}
