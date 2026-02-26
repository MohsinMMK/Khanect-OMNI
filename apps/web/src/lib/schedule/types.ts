import type { Appointment, AppointmentStatus } from '@khanect/shared'

export interface AppointmentRow extends Omit<Appointment, 'notes' | 'reason'> {
  notes: string | null
  reason: string | null
}

export interface ScheduleAppointmentContract extends Appointment {
  ends_at: string
  notes?: string
  reason?: string
}

export interface TaskRow {
  id: string
  tenant_id: string
  assigned_to: string
  title: string
  description: string | null
  status: string
  priority: string
  due_at: string | null
  created_at: string
  updated_at: string
}

export interface ScheduleTimelineEvent {
  id: string
  kind: 'appointment' | 'task'
  tenant_id: string
  starts_at: string
  ends_at: string
  status: string
  title: string
  notes?: string
  patient_id?: string
  provider_id?: string
  assignee_id?: string
}

export interface ScheduleQueryInput {
  from: string
  to: string
  provider_id?: string
  patient_id?: string
  status?: AppointmentStatus[]
  include_tasks?: boolean
  limit: number
  offset: number
}

export interface CreateScheduleAppointmentInput {
  patient_id: string
  provider_id: string
  scheduled_at: string
  duration_minutes: number
  status: Extract<AppointmentStatus, 'scheduled' | 'confirmed'>
  notes?: string
  reason?: string
}

export interface ScheduleListResult {
  data: ScheduleTimelineEvent[]
  total: number
  from: string
  to: string
  limit: number
  offset: number
}

export interface ScheduleConflictPayload {
  conflict: true
  requested_slot: {
    scheduled_at: string
    ends_at: string
    provider_id: string
    patient_id: string
  }
  conflicting_appointments: ScheduleAppointmentContract[]
}

export interface UpdateScheduleAppointmentInput {
  scheduled_at?: string
  duration_minutes?: number
  status?: AppointmentStatus
  notes?: string
  reason?: string
}
