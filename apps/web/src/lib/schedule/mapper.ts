import type {
  AppointmentRow,
  CreateScheduleAppointmentInput,
  ScheduleAppointmentContract,
  ScheduleTimelineEvent,
  TaskRow,
} from './types'

const ONE_MINUTE_MS = 60 * 1000

function toTimestamp(isoValue: string): number {
  const timestamp = Date.parse(isoValue)

  if (Number.isNaN(timestamp)) {
    throw new Error(`Invalid ISO datetime value: ${isoValue}`)
  }

  return timestamp
}

export function calculateAppointmentEnd(scheduledAt: string, durationMinutes: number): string {
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    throw new Error(`Duration must be a positive number of minutes: ${durationMinutes}`)
  }

  const endTime = toTimestamp(scheduledAt) + durationMinutes * ONE_MINUTE_MS
  return new Date(endTime).toISOString()
}

export function mapAppointmentRowToScheduleContract(
  row: AppointmentRow
): ScheduleAppointmentContract {
  return {
    ...row,
    notes: row.notes ?? undefined,
    reason: row.reason ?? undefined,
    ends_at: calculateAppointmentEnd(row.scheduled_at, row.duration_minutes),
  }
}

export function mapAppointmentRowToTimelineEvent(
  row: AppointmentRow
): ScheduleTimelineEvent {
  return {
    id: `appointment-${row.id}`,
    kind: 'appointment',
    tenant_id: row.tenant_id,
    starts_at: row.scheduled_at,
    ends_at: calculateAppointmentEnd(row.scheduled_at, row.duration_minutes),
    status: row.status,
    title: row.reason ?? 'Appointment',
    notes: row.notes ?? undefined,
    patient_id: row.patient_id,
    provider_id: row.provider_id,
  }
}

export function mapTaskRowToTimelineEvent(row: TaskRow): ScheduleTimelineEvent | null {
  if (!row.due_at) {
    return null
  }

  return {
    id: `task-${row.id}`,
    kind: 'task',
    tenant_id: row.tenant_id,
    starts_at: row.due_at,
    ends_at: calculateAppointmentEnd(row.due_at, 30),
    status: row.status,
    title: row.title,
    notes: row.description ?? undefined,
    assignee_id: row.assigned_to,
  }
}

export function isScheduleWindowOverlapping(
  leftStart: string,
  leftEnd: string,
  rightStart: string,
  rightEnd: string
): boolean {
  const leftStartTs = toTimestamp(leftStart)
  const leftEndTs = toTimestamp(leftEnd)
  const rightStartTs = toTimestamp(rightStart)
  const rightEndTs = toTimestamp(rightEnd)

  return leftStartTs < rightEndTs && leftEndTs > rightStartTs
}

export function findOverlappingAppointments(
  rows: AppointmentRow[],
  candidate: Pick<CreateScheduleAppointmentInput, 'scheduled_at' | 'duration_minutes'>
): ScheduleAppointmentContract[] {
  const candidateEnd = calculateAppointmentEnd(
    candidate.scheduled_at,
    candidate.duration_minutes
  )

  return rows
    .filter((row) => {
      const rowEnd = calculateAppointmentEnd(row.scheduled_at, row.duration_minutes)
      return isScheduleWindowOverlapping(
        row.scheduled_at,
        rowEnd,
        candidate.scheduled_at,
        candidateEnd
      )
    })
    .map(mapAppointmentRowToScheduleContract)
    .sort((left, right) => Date.parse(left.scheduled_at) - Date.parse(right.scheduled_at))
}
