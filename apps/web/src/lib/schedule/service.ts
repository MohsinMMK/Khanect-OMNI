import type { AppointmentStatus } from '@khanect/shared'
import { z } from 'zod'
import { recordOpenFgaTupleSyncFailure } from '@/lib/auth/openfga-tuple-sync-failure'
import { syncAppointmentTupleGraph, syncPatientTupleGraph } from '@/lib/auth/openfga-tuple-sync'
import type { TenantAccessContext } from '@/lib/auth/require-tenant-access'
import { canActAsProvider } from '@/lib/auth/role-capabilities'
import {
  calculateAppointmentEnd,
  findOverlappingAppointments,
  mapAppointmentRowToTimelineEvent,
  mapTaskRowToTimelineEvent,
} from './mapper'
import type {
  AppointmentRow,
  CreateScheduleAppointmentInput,
  ScheduleConflictPayload,
  ScheduleListResult,
  ScheduleQueryInput,
  TaskRow,
  UpdateScheduleAppointmentInput,
} from './types'

const APPOINTMENT_SELECT =
  'id, tenant_id, patient_id, provider_id, scheduled_at, duration_minutes, status, notes, reason, created_at, updated_at'
const TASK_SELECT =
  'id, tenant_id, assigned_to, title, description, status, priority, due_at, created_at, updated_at'

const CONFLICT_STATUS_VALUES: AppointmentStatus[] = ['scheduled', 'confirmed']

const scheduleStatusSchema = z.enum([
  'scheduled',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
])

const scheduleStatusFilterSchema = z.preprocess(
  (value) => {
    if (typeof value !== 'string') return value

    return value
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
  },
  z.array(scheduleStatusSchema).optional()
)

const scheduleBooleanSchema = z.preprocess(
  (value) => {
    if (typeof value === 'boolean') return value
    if (typeof value !== 'string') return value
    const normalized = value.trim().toLowerCase()
    if (normalized === 'true' || normalized === '1') return true
    if (normalized === 'false' || normalized === '0') return false
    return value
  },
  z.boolean().optional()
)

export const scheduleQuerySchema = z
  .object({
    from: z.string().datetime(),
    to: z.string().datetime(),
    provider_id: z.string().uuid().optional(),
    patient_id: z.string().uuid().optional(),
    status: scheduleStatusFilterSchema,
    include_tasks: scheduleBooleanSchema.default(true),
    limit: z.coerce.number().int().min(1).max(200).default(50),
    offset: z.coerce.number().int().min(0).default(0),
  })
  .superRefine((value, ctx) => {
    if (Date.parse(value.to) <= Date.parse(value.from)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['to'],
        message: '`to` must be later than `from`',
      })
    }
  })

const createScheduleAppointmentSchema = z.object({
  patient_id: z.string().uuid(),
  provider_id: z.string().uuid(),
  scheduled_at: z.string().datetime(),
  duration_minutes: z.number().min(5).max(480),
  notes: z.string().max(2000).optional(),
  reason: z.string().max(500).optional(),
  status: z.enum(['scheduled', 'confirmed']).default('scheduled'),
})

const updateScheduleAppointmentSchema = z
  .object({
    scheduled_at: z.string().datetime().optional(),
    duration_minutes: z.number().min(5).max(480).optional(),
    status: scheduleStatusSchema.optional(),
    notes: z.string().max(2000).optional(),
    reason: z.string().max(500).optional(),
  })
  .superRefine((value, ctx) => {
    if (
      !value.scheduled_at &&
      value.duration_minutes === undefined &&
      !value.status &&
      value.notes === undefined &&
      value.reason === undefined
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: 'At least one updatable field is required',
      })
    }
  })

interface ScheduleServiceError {
  status: number
  code: string
  message: string
  details?: Record<string, unknown>
}

type ScheduleResult<T> =
  | { data: T; error: null }
  | { data: null; error: ScheduleServiceError }

export type ParseScheduleQueryResult =
  | { success: true; data: ScheduleQueryInput }
  | { success: false; error: z.ZodIssue[] }

export type ParseCreateScheduleResult =
  | { success: true; data: CreateScheduleAppointmentInput }
  | { success: false; error: z.ZodIssue[] }

export type ParseUpdateScheduleResult =
  | { success: true; data: UpdateScheduleAppointmentInput }
  | { success: false; error: z.ZodIssue[] }

export type CreateScheduleAppointmentResult =
  | { kind: 'created'; appointment: AppointmentRow }
  | { kind: 'conflict'; conflict: ScheduleConflictPayload }
  | { kind: 'error'; error: ScheduleServiceError }

async function syncAppointmentTuplesSafely(
  context: TenantAccessContext,
  appointment: Pick<AppointmentRow, 'id' | 'patient_id' | 'provider_id'>
): Promise<void> {
  try {
    await Promise.all([
      syncAppointmentTupleGraph({
        tenantId: context.tenantId,
        appointmentId: appointment.id,
        patientId: appointment.patient_id,
        assignedProviderId: appointment.provider_id,
      }),
      syncPatientTupleGraph({
        supabase: context.supabase,
        tenantId: context.tenantId,
        patientId: appointment.patient_id,
      }),
    ])
  } catch (error) {
    await recordOpenFgaTupleSyncFailure({
      actorId: context.userId,
      tenantId: context.tenantId,
      patientId: appointment.patient_id,
      resourceType: 'appointment',
      resourceId: appointment.id,
      syncOperation: 'appointment_graph_replace',
      error,
    })
  }
}

function getDefaultScheduleWindow() {
  const from = new Date()
  from.setHours(0, 0, 0, 0)

  const to = new Date(from)
  to.setDate(to.getDate() + 7)

  return {
    from: from.toISOString(),
    to: to.toISOString(),
  }
}

export function parseScheduleQuery(
  searchParams: URLSearchParams
): ParseScheduleQueryResult {
  const defaults = getDefaultScheduleWindow()

  const parsed = scheduleQuerySchema.safeParse({
    from: searchParams.get('from') ?? defaults.from,
    to: searchParams.get('to') ?? defaults.to,
    provider_id: searchParams.get('provider_id') ?? undefined,
    patient_id: searchParams.get('patient_id') ?? undefined,
    status: searchParams.get('status') ?? undefined,
    include_tasks: searchParams.get('include_tasks') ?? undefined,
    limit: searchParams.get('limit') ?? undefined,
    offset: searchParams.get('offset') ?? undefined,
  })

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues }
  }

  return { success: true, data: parsed.data }
}

export function parseCreateScheduleAppointment(
  payload: unknown
): ParseCreateScheduleResult {
  const parsed = createScheduleAppointmentSchema.safeParse(payload)

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues }
  }

  return { success: true, data: parsed.data }
}

export function parseUpdateScheduleAppointment(
  payload: unknown
): ParseUpdateScheduleResult {
  const parsed = updateScheduleAppointmentSchema.safeParse(payload)

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues }
  }

  return { success: true, data: parsed.data }
}

export async function listScheduleAppointments(
  context: TenantAccessContext,
  queryInput: ScheduleQueryInput
): Promise<ScheduleResult<ScheduleListResult>> {
  let scheduleQuery = context.supabase
    .from('appointments')
    .select(APPOINTMENT_SELECT, { count: 'exact' })
    .eq('tenant_id', context.tenantId)
    .gte('scheduled_at', queryInput.from)
    .lt('scheduled_at', queryInput.to)
    .order('scheduled_at', { ascending: true })
    .range(queryInput.offset, queryInput.offset + queryInput.limit - 1)

  if (queryInput.provider_id) {
    scheduleQuery = scheduleQuery.eq('provider_id', queryInput.provider_id)
  }

  if (queryInput.patient_id) {
    scheduleQuery = scheduleQuery.eq('patient_id', queryInput.patient_id)
  }

  if (queryInput.status?.length) {
    scheduleQuery = scheduleQuery.in('status', queryInput.status)
  }

  const { data: appointmentRows, count, error } = await scheduleQuery

  if (error) {
    return {
      data: null,
      error: {
        status: 500,
        code: 'QUERY_ERROR',
        message: error.message,
      },
    }
  }

  let taskRows: TaskRow[] = []
  if (queryInput.include_tasks !== false && !queryInput.patient_id) {
    let tasksQuery = context.supabase
      .from('tasks')
      .select(TASK_SELECT)
      .eq('tenant_id', context.tenantId)
      .not('due_at', 'is', null)
      .gte('due_at', queryInput.from)
      .lt('due_at', queryInput.to)
      .order('due_at', { ascending: true })
      .range(queryInput.offset, queryInput.offset + queryInput.limit - 1)

    if (queryInput.provider_id) {
      tasksQuery = tasksQuery.eq('assigned_to', queryInput.provider_id)
    }

    const { data: rawTaskRows, error: tasksError } = await tasksQuery
    if (tasksError) {
      return {
        data: null,
        error: {
          status: 500,
          code: 'QUERY_ERROR',
          message: tasksError.message,
        },
      }
    }

    taskRows = (rawTaskRows ?? []) as TaskRow[]
  }

  const timelineEvents = [
    ...(appointmentRows ?? []).map((row) => mapAppointmentRowToTimelineEvent(row as AppointmentRow)),
    ...taskRows.map((row) => mapTaskRowToTimelineEvent(row)).filter((row): row is NonNullable<typeof row> => row !== null),
  ].sort((left, right) => Date.parse(left.starts_at) - Date.parse(right.starts_at))

  return {
    data: {
      data: timelineEvents,
      total: (count ?? (appointmentRows ?? []).length) + taskRows.length,
      from: queryInput.from,
      to: queryInput.to,
      limit: queryInput.limit,
      offset: queryInput.offset,
    },
    error: null,
  }
}

export async function createScheduleAppointment(
  context: TenantAccessContext,
  input: CreateScheduleAppointmentInput
): Promise<CreateScheduleAppointmentResult> {
  const [providerLookup, patientLookup] = await Promise.all([
    context.supabase
      .from('users')
      .select('id, role')
      .eq('id', input.provider_id)
      .eq('tenant_id', context.tenantId)
      .single(),
    context.supabase
      .from('patients')
      .select('id')
      .eq('id', input.patient_id)
      .eq('tenant_id', context.tenantId)
      .single(),
  ])

  const provider = providerLookup.data as { id: string; role: string } | null

  if (providerLookup.error || !provider) {
    return {
      kind: 'error',
      error: {
        status: 400,
        code: 'INVALID_PROVIDER',
        message: 'Provider not found for tenant',
      },
    }
  }

  if (!canActAsProvider(provider.role)) {
    return {
      kind: 'error',
      error: {
        status: 400,
        code: 'INVALID_PROVIDER_ROLE',
        message: 'Provider must be a provider or admin user',
      },
    }
  }

  if (patientLookup.error || !patientLookup.data) {
    return {
      kind: 'error',
      error: {
        status: 400,
        code: 'INVALID_PATIENT',
        message: 'Patient not found for tenant',
      },
    }
  }

  const requestedEnd = calculateAppointmentEnd(input.scheduled_at, input.duration_minutes)
  const requestedStart = Date.parse(input.scheduled_at)
  const conflictLookupStart = new Date(requestedStart - 24 * 60 * 60 * 1000).toISOString()

  const conflictSelect = 'id, scheduled_at, duration_minutes, provider_id, patient_id, status'
  const [{ data: providerConflicts }, { data: patientConflicts }] = await Promise.all([
    context.supabase
      .from('appointments')
      .select(conflictSelect)
      .eq('tenant_id', context.tenantId)
      .eq('provider_id', input.provider_id)
      .in('status', CONFLICT_STATUS_VALUES)
      .gte('scheduled_at', conflictLookupStart)
      .lt('scheduled_at', requestedEnd),
    context.supabase
      .from('appointments')
      .select(conflictSelect)
      .eq('tenant_id', context.tenantId)
      .eq('patient_id', input.patient_id)
      .in('status', CONFLICT_STATUS_VALUES)
      .gte('scheduled_at', conflictLookupStart)
      .lt('scheduled_at', requestedEnd),
  ])
  const seenIds = new Set<string>()
  const potentialConflicts = [...(providerConflicts ?? []), ...(patientConflicts ?? [])].filter((c) => {
    if (seenIds.has(c.id)) return false
    seenIds.add(c.id)
    return true
  })

  const overlappingAppointments = findOverlappingAppointments(
    (potentialConflicts ?? []) as AppointmentRow[],
    {
      scheduled_at: input.scheduled_at,
      duration_minutes: input.duration_minutes,
    }
  )

  if (overlappingAppointments.length > 0) {
    return {
      kind: 'conflict',
      conflict: {
        conflict: true,
        requested_slot: {
          scheduled_at: input.scheduled_at,
          ends_at: requestedEnd,
          provider_id: input.provider_id,
          patient_id: input.patient_id,
        },
        conflicting_appointments: overlappingAppointments,
      },
    }
  }

  const { data: createdRow, error: createError } = await context.supabase
    .from('appointments')
    .insert({
      tenant_id: context.tenantId,
      patient_id: input.patient_id,
      provider_id: input.provider_id,
      scheduled_at: input.scheduled_at,
      duration_minutes: input.duration_minutes,
      status: input.status,
      notes: input.notes ?? null,
      reason: input.reason ?? null,
    })
    .select(APPOINTMENT_SELECT)
    .single()

  if (createError || !createdRow) {
    return {
      kind: 'error',
      error: {
        status: 500,
        code: 'CREATE_ERROR',
        message: createError?.message ?? 'Failed to create appointment',
      },
    }
  }

  await syncAppointmentTuplesSafely(context, createdRow as AppointmentRow)
  return { kind: 'created', appointment: createdRow as AppointmentRow }
}

export async function updateScheduleAppointment(
  context: TenantAccessContext,
  appointmentId: string,
  input: UpdateScheduleAppointmentInput
): Promise<ScheduleResult<AppointmentRow>> {
  const { data: currentRow, error: currentError } = await context.supabase
    .from('appointments')
    .select(APPOINTMENT_SELECT)
    .eq('id', appointmentId)
    .eq('tenant_id', context.tenantId)
    .single()

  if (currentError || !currentRow) {
    return {
      data: null,
      error: {
        status: 404,
        code: 'APPOINTMENT_NOT_FOUND',
        message: 'Appointment not found',
      },
    }
  }

  const currentAppointment = currentRow as AppointmentRow
  const nextScheduledAt = input.scheduled_at ?? currentAppointment.scheduled_at
  const nextDuration = input.duration_minutes ?? currentAppointment.duration_minutes

  if (input.scheduled_at || input.duration_minutes) {
    const requestedEnd = calculateAppointmentEnd(nextScheduledAt, nextDuration)
    const requestedStart = Date.parse(nextScheduledAt)
    const conflictLookupStart = new Date(requestedStart - 24 * 60 * 60 * 1000).toISOString()

    const { data: potentialConflicts, error: conflictLookupError } = await context.supabase
      .from('appointments')
      .select(APPOINTMENT_SELECT)
      .eq('tenant_id', context.tenantId)
      .in('status', CONFLICT_STATUS_VALUES)
      .gte('scheduled_at', conflictLookupStart)
      .lt('scheduled_at', requestedEnd)
      .neq('id', appointmentId)
      .or(
        `provider_id.eq.${currentAppointment.provider_id},patient_id.eq.${currentAppointment.patient_id}`
      )

    if (conflictLookupError) {
      return {
        data: null,
        error: {
          status: 500,
          code: 'QUERY_ERROR',
          message: conflictLookupError.message,
        },
      }
    }

    const overlappingAppointments = findOverlappingAppointments(
      (potentialConflicts ?? []) as AppointmentRow[],
      {
        scheduled_at: nextScheduledAt,
        duration_minutes: nextDuration,
      }
    )

    if (overlappingAppointments.length > 0) {
      return {
        data: null,
        error: {
          status: 409,
          code: 'APPOINTMENT_CONFLICT',
          message: 'Requested slot overlaps an existing appointment',
          details: {
            conflict: true,
            requested_slot: {
              scheduled_at: nextScheduledAt,
              ends_at: requestedEnd,
              provider_id: currentAppointment.provider_id,
              patient_id: currentAppointment.patient_id,
            },
            conflicting_appointments: overlappingAppointments,
          },
        },
      }
    }
  }

  const updates: Record<string, string | number | null> = {}
  if (input.scheduled_at) updates.scheduled_at = input.scheduled_at
  if (input.duration_minutes !== undefined) updates.duration_minutes = input.duration_minutes
  if (input.status) updates.status = input.status
  if (input.notes !== undefined) updates.notes = input.notes
  if (input.reason !== undefined) updates.reason = input.reason

  const { data: updatedRow, error: updateError } = await context.supabase
    .from('appointments')
    .update(updates)
    .eq('id', appointmentId)
    .eq('tenant_id', context.tenantId)
    .select(APPOINTMENT_SELECT)
    .single()

  if (updateError || !updatedRow) {
    return {
      data: null,
      error: {
        status: 500,
        code: 'UPDATE_ERROR',
        message: updateError?.message ?? 'Failed to update appointment',
      },
    }
  }

  await syncAppointmentTuplesSafely(context, updatedRow as AppointmentRow)
  return { data: updatedRow as AppointmentRow, error: null }
}
