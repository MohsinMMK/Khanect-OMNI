import { createClient } from '@/lib/supabase/client'
import type { EventType, EventVariant, ScheduleEvent } from '@/features/schedule/components/scheduleTypes'

type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show' | string
type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | string
type TaskPriority = 'low' | 'medium' | 'high' | 'urgent' | string

export interface AppointmentPatientRow {
  first_name: string | null
  last_name: string | null
}

export interface AppointmentRow {
  id: string
  patient_id: string
  provider_id: string
  scheduled_at: string
  duration_minutes: number | null
  status: AppointmentStatus | null
  reason: string | null
  notes: string | null
  patient: AppointmentPatientRow | AppointmentPatientRow[] | null
}

export interface TaskRow {
  id: string
  assigned_to: string
  title: string
  description: string | null
  status: TaskStatus | null
  priority: TaskPriority | null
  due_at: string | null
  created_at: string
}

interface WeekScheduleParams {
  tenantId: string
  profileId: string
  role: string | null | undefined
  weekStart: Date
}

interface ScheduleWindowParams {
  tenantId: string
  profileId: string
  role: string | null | undefined
  from: Date
  to: Date
}

export interface WeekScheduleResult {
  events: ScheduleEvent[]
  warning: string | null
}

export interface ProviderSidebarAppointment {
  id: string
  time: string
  patient: string
  type: string
  status: 'completed' | 'in-progress' | 'upcoming'
}

export interface ProviderSidebarStats {
  seenToday: number
  pending: number
  alerts: number
}

export interface ProviderSidebarResult {
  appointments: ProviderSidebarAppointment[]
  stats: ProviderSidebarStats
  warning: string | null
}

const ADMIN_ROLES = new Set(['admin', 'tenant_admin', 'super_admin'])
const PROVIDER_ROLES = new Set(['provider', 'doctor', 'medical', 'nursing', 'clinician'])
const FULFILLMENT_ROLES = new Set(['fulfillment', 'service', 'pharmacy', 'diagnostic', 'lab'])
const FACILITIES_ROLES = new Set(['facilities', 'housekeeping', 'maintenance', 'security', 'ambulance'])
const PROVIDER_SELECTION_ROLES = new Set(['provider', 'doctor', 'medical', 'nursing', 'clinician', 'admin'])

export function normalizeRole(role: string | null | undefined): string {
  if (!role) return ''
  return role.trim().toLowerCase().replace(/[\s-]+/g, '_')
}

export function startOfDay(date: Date): Date {
  const value = new Date(date)
  value.setHours(0, 0, 0, 0)
  return value
}

export function addDays(date: Date, days: number): Date {
  const value = new Date(date)
  value.setDate(value.getDate() + days)
  return value
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000)
}

export function formatTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

export function toDayIndex(date: Date): number {
  return (date.getDay() + 6) % 7
}

function toIsoRange(startDate: Date, endDate: Date) {
  return {
    startIso: startDate.toISOString(),
    endIso: endDate.toISOString(),
  }
}

export function capitalize(value: string): string {
  if (!value) return value
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function toStatusBadge(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

export function findFirstUrl(text: string): string | undefined {
  const match = text.match(/https?:\/\/[^\s)]+/i)
  return match?.[0]
}

export function extractJoinUrl(reason?: string | null, notes?: string | null): string | undefined {
  return findFirstUrl(`${reason ?? ''} ${notes ?? ''}`)
}

export function getPatientName(patient: AppointmentRow['patient']): string | null {
  if (!patient) return null
  const row = Array.isArray(patient) ? patient[0] : patient
  if (!row) return null

  const first = row.first_name?.trim() ?? ''
  const last = row.last_name?.trim() ?? ''
  const fullName = `${first} ${last}`.trim()
  return fullName || null
}

export function inferEventType(primary?: string | null, secondary?: string | null): EventType {
  const text = `${primary ?? ''} ${secondary ?? ''}`.toLowerCase()
  if (/virtual|online|video|tele/.test(text)) return 'online'
  if (/emergency|urgent|er\b/.test(text)) return 'emergency'
  if (/diagnostic|lab|test|scan|imaging/.test(text)) return 'diagnostic'
  if (/follow/.test(text)) return 'followup'
  if (/plan|handoff|meeting/.test(text)) return 'planning'
  if (/intern/.test(text)) return 'interns'
  if (/result|review/.test(text)) return 'results'
  if (/education|training|lecture/.test(text)) return 'education'
  return 'followup'
}

export function mapAppointmentColor(status: string, isInProgress: boolean): EventVariant {
  if (status === 'completed') return 'neutral'
  if (status === 'cancelled' || status === 'no_show') return 'chart4'
  if (isInProgress) return 'chart2'
  if (status === 'confirmed') return 'chart3'
  return 'chart1'
}

export function mapTaskColor(status: string, priority: string): EventVariant {
  if (status === 'completed') return 'neutral'
  if (status === 'cancelled') return 'chart4'
  if (priority === 'high' || priority === 'urgent') return 'chart2'
  if (status === 'in_progress') return 'chart3'
  return 'chart4'
}

export function hasValidDate(value: string | null | undefined): value is string {
  if (!value) return false
  return !Number.isNaN(new Date(value).getTime())
}

export function isAppointmentInProgress(start: Date, durationMinutes: number, status: string): boolean {
  if (status === 'completed' || status === 'cancelled' || status === 'no_show') {
    return false
  }

  const now = new Date()
  const end = addMinutes(start, durationMinutes)
  return now >= start && now < end
}

export function toScheduleEventFromAppointment(row: AppointmentRow): ScheduleEvent | null {
  if (!hasValidDate(row.scheduled_at)) return null

  const start = new Date(row.scheduled_at)
  const safeDuration = Math.max(15, Math.min(480, row.duration_minutes ?? 30))
  const end = addMinutes(start, safeDuration)
  const status = String(row.status ?? '').toLowerCase()
  const reason = row.reason?.trim() || null
  const inProgress = isAppointmentInProgress(start, safeDuration, status)
  const patientName = getPatientName(row.patient)
  const joinUrl = extractJoinUrl(reason, row.notes)

  return {
    id: `appointment-${row.id}`,
    title: reason || 'Patient appointment',
    startTime: formatTime(start),
    endTime: formatTime(end),
    dayIndex: toDayIndex(start),
    color: mapAppointmentColor(status, inProgress),
    type: inferEventType(reason, row.notes),
    location: patientName ? `Patient: ${patientName}` : undefined,
    badge: inProgress ? 'In progress' : status === 'confirmed' ? 'Confirmed' : undefined,
    joinable: /virtual|online|video|tele/.test(`${reason ?? ''} ${row.notes ?? ''}`.toLowerCase()) || Boolean(joinUrl),
    sourceType: 'appointment',
    sourceId: row.id,
    startsAt: row.scheduled_at,
    endsAt: end.toISOString(),
    status,
    editable: true,
    durationMinutes: safeDuration,
    reason: reason ?? undefined,
    notes: row.notes ?? undefined,
    joinUrl,
  }
}

export function toScheduleEventFromTask(row: TaskRow): ScheduleEvent | null {
  if (!hasValidDate(row.due_at)) return null

  const start = new Date(row.due_at)
  const end = addMinutes(start, 30)
  const status = String(row.status ?? '').toLowerCase()
  const priority = String(row.priority ?? '').toLowerCase()
  const firstDescriptionLine = row.description
    ?.split('\n')
    .map((line) => line.trim())
    .find(Boolean)

  const inferredType = inferEventType(row.title, row.description)

  return {
    id: `task-${row.id}`,
    title: row.title,
    startTime: formatTime(start),
    endTime: formatTime(end),
    dayIndex: toDayIndex(start),
    color: mapTaskColor(status, priority),
    type: inferredType === 'followup' ? 'planning' : inferredType,
    location: firstDescriptionLine && firstDescriptionLine !== row.title ? firstDescriptionLine : undefined,
    tags: priority ? [capitalize(priority)] : undefined,
    badge: status === 'in_progress' || status === 'pending' ? toStatusBadge(status) : undefined,
    sourceType: 'task',
    sourceId: row.id,
    startsAt: row.due_at,
    endsAt: end.toISOString(),
    status,
    editable: false,
    notes: row.description ?? undefined,
  }
}

function isScheduleEvent(value: ScheduleEvent | null): value is ScheduleEvent {
  return value !== null
}

export function eventSortComparator(a: ScheduleEvent, b: ScheduleEvent): number {
  if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex
  return a.startTime.localeCompare(b.startTime)
}

export async function fetchScheduleEventsForWindow({
  tenantId,
  profileId,
  role,
  from,
  to,
}: ScheduleWindowParams): Promise<WeekScheduleResult> {
  try {
    const supabase = createClient()
    const normalizedRole = normalizeRole(role)
    const windowStart = startOfDay(from)
    const windowEnd = new Date(to)
    const { startIso, endIso } = toIsoRange(windowStart, windowEnd)
    const warnings: string[] = []

    let appointmentRows: AppointmentRow[] = []
    const shouldLoadAppointments =
      !FACILITIES_ROLES.has(normalizedRole) &&
      (ADMIN_ROLES.has(normalizedRole) || PROVIDER_ROLES.has(normalizedRole) || FULFILLMENT_ROLES.has(normalizedRole))

    if (shouldLoadAppointments) {
      let appointmentQuery = supabase
        .from('appointments')
        .select('id, patient_id, provider_id, scheduled_at, duration_minutes, status, reason, notes, patient:patients(first_name, last_name)')
        .eq('tenant_id', tenantId)
        .gte('scheduled_at', startIso)
        .lt('scheduled_at', endIso)
        .order('scheduled_at', { ascending: true })
        .limit(300)

      if (PROVIDER_ROLES.has(normalizedRole)) {
        appointmentQuery = appointmentQuery.eq('provider_id', profileId)
      }

      const { data, error } = await appointmentQuery
      if (error) {
        warnings.push('appointments')
      } else {
        appointmentRows = (data ?? []) as AppointmentRow[]
      }
    }

    let taskQuery = supabase
      .from('tasks')
      .select('id, assigned_to, title, description, status, priority, due_at, created_at')
      .eq('tenant_id', tenantId)
      .gte('due_at', startIso)
      .lt('due_at', endIso)
      .order('due_at', { ascending: true })
      .limit(300)

    if (!ADMIN_ROLES.has(normalizedRole)) {
      taskQuery = taskQuery.eq('assigned_to', profileId)
    }

    const { data: taskData, error: taskError } = await taskQuery

    if (taskError) {
      warnings.push('tasks')
    }

    const taskRows = (taskData ?? []) as TaskRow[]
    const events = [
      ...appointmentRows.map(toScheduleEventFromAppointment).filter(isScheduleEvent),
      ...taskRows.map(toScheduleEventFromTask).filter(isScheduleEvent),
    ].sort(eventSortComparator)

    return {
      events,
      warning: warnings.length > 0 ? 'Some schedule data could not be loaded.' : null,
    }
  } catch {
    return {
      events: [],
      warning: 'Failed to load schedule data.',
    }
  }
}

export async function fetchWeekScheduleEvents({
  tenantId,
  profileId,
  role,
  weekStart,
}: WeekScheduleParams): Promise<WeekScheduleResult> {
  const weekStartDate = startOfDay(weekStart)
  const weekEndDate = addDays(weekStartDate, 7)

  return fetchScheduleEventsForWindow({
    tenantId,
    profileId,
    role,
    from: weekStartDate,
    to: weekEndDate,
  })
}

export interface SchedulePatientOption {
  id: string
  label: string
}

export interface ScheduleProviderOption {
  id: string
  label: string
}

export interface ScheduleFormOptionsResult {
  patients: SchedulePatientOption[]
  providers: ScheduleProviderOption[]
  warning: string | null
}

interface SchedulePatientLookupRow {
  id: string
  first_name: string | null
  last_name: string | null
}

interface ScheduleProviderLookupRow {
  id: string
  first_name: string | null
  last_name: string | null
  role_override: string | null
  role: { name: string } | { name: string }[] | null
}

export async function fetchScheduleFormOptions(
  tenantId: string
): Promise<ScheduleFormOptionsResult> {
  try {
    const supabase = createClient()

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
    ])

    const warnings: string[] = []
    if (patientsResult.error) warnings.push('patients')
    if (providersResult.error) warnings.push('providers')

    const patients = ((patientsResult.data ?? []) as SchedulePatientLookupRow[]).map((patient) => {
      const first = patient.first_name?.trim() ?? ''
      const last = patient.last_name?.trim() ?? ''
      const fullName = `${first} ${last}`.trim()
      return {
        id: patient.id,
        label: fullName || `Patient ${patient.id.slice(0, 8)}`,
      }
    })

    const providers = ((providersResult.data ?? []) as ScheduleProviderLookupRow[])
      .filter((provider) => {
        const roleName = Array.isArray(provider.role) ? provider.role[0]?.name : provider.role?.name
        const effectiveRole = normalizeRole(provider.role_override ?? roleName ?? '')
        return PROVIDER_SELECTION_ROLES.has(effectiveRole)
      })
      .map((provider) => {
        const first = provider.first_name?.trim() ?? ''
        const last = provider.last_name?.trim() ?? ''
        const fullName = `${first} ${last}`.trim()
        return {
          id: provider.id,
          label: fullName || `Provider ${provider.id.slice(0, 8)}`,
        }
      })

    return {
      patients,
      providers,
      warning: warnings.length > 0 ? 'Some form options could not be loaded.' : null,
    }
  } catch {
    return {
      patients: [],
      providers: [],
      warning: 'Failed to load schedule form options.',
    }
  }
}

function isSameDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

export async function fetchProviderSidebarData({
  tenantId,
  providerId,
  date,
}: {
  tenantId: string
  providerId: string
  date: Date
}): Promise<ProviderSidebarResult> {
  try {
    const supabase = createClient()
    const dayStart = startOfDay(date)
    const dayEnd = addDays(dayStart, 1)
    const { startIso, endIso } = toIsoRange(dayStart, dayEnd)
    const warnings: string[] = []

    const { data: appointmentData, error: appointmentError } = await supabase
      .from('appointments')
      .select('id, scheduled_at, duration_minutes, status, reason, notes, patient:patients(first_name, last_name)')
      .eq('tenant_id', tenantId)
      .eq('provider_id', providerId)
      .gte('scheduled_at', startIso)
      .lt('scheduled_at', endIso)
      .order('scheduled_at', { ascending: true })
      .limit(50)

    if (appointmentError) {
      warnings.push('appointments')
    }

    const { data: alertData, error: alertError } = await supabase
      .from('tasks')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('assigned_to', providerId)
      .in('status', ['pending', 'in_progress'])
      .in('priority', ['high', 'urgent'])
      .limit(50)

    if (alertError) {
      warnings.push('alerts')
    }

    const appointmentRows = (appointmentData ?? []) as AppointmentRow[]
    const now = new Date()
    const isCurrentDay = isSameDay(date, now)

    const appointments: ProviderSidebarAppointment[] = appointmentRows
      .map((row) => {
        if (!hasValidDate(row.scheduled_at)) return null

        const scheduledAt = new Date(row.scheduled_at)
        const duration = Math.max(15, Math.min(480, row.duration_minutes ?? 30))
        const status = String(row.status ?? '').toLowerCase()
        const isInProgress =
          isCurrentDay &&
          status !== 'completed' &&
          status !== 'cancelled' &&
          status !== 'no_show' &&
          now >= scheduledAt &&
          now < addMinutes(scheduledAt, duration)

        return {
          id: row.id,
          time: formatTime(scheduledAt),
          patient: getPatientName(row.patient) ?? 'Patient',
          type: row.reason?.trim() || 'Appointment',
          status:
            status === 'completed' || status === 'cancelled' || status === 'no_show'
              ? 'completed'
              : isInProgress
              ? 'in-progress'
              : 'upcoming',
        } satisfies ProviderSidebarAppointment
      })
      .filter((value): value is ProviderSidebarAppointment => value !== null)

    const stats: ProviderSidebarStats = {
      seenToday: appointmentRows.filter((row) => String(row.status ?? '').toLowerCase() === 'completed').length,
      pending: appointmentRows.filter((row) => {
        const status = String(row.status ?? '').toLowerCase()
        return status === 'scheduled' || status === 'confirmed'
      }).length,
      alerts: (alertData ?? []).length,
    }

    return {
      appointments,
      stats,
      warning: warnings.length > 0 ? 'Some sidebar data could not be loaded.' : null,
    }
  } catch {
    return {
      appointments: [],
      stats: {
        seenToday: 0,
        pending: 0,
        alerts: 0,
      },
      warning: 'Failed to load sidebar data.',
    }
  }
}

