import { describe, expect, it } from 'vitest'
import type { AppointmentRow } from './types'
import {
  calculateAppointmentEnd,
  findOverlappingAppointments,
  isScheduleWindowOverlapping,
  mapAppointmentRowToScheduleContract,
  mapAppointmentRowToTimelineEvent,
  mapTaskRowToTimelineEvent,
} from './mapper'
import type { TaskRow } from './types'

const baseRow: AppointmentRow = {
  id: 'appointment-1',
  tenant_id: 'tenant-1',
  patient_id: 'patient-1',
  provider_id: 'provider-1',
  scheduled_at: '2026-02-25T10:00:00.000Z',
  duration_minutes: 30,
  status: 'scheduled',
  notes: null,
  reason: null,
  created_at: '2026-02-25T08:00:00.000Z',
  updated_at: '2026-02-25T09:00:00.000Z',
}

describe('schedule mapper', () => {
  it('maps appointment rows to schedule contract and computes end time', () => {
    const mapped = mapAppointmentRowToScheduleContract({
      ...baseRow,
      notes: 'Needs follow-up',
    })

    expect(mapped.ends_at).toBe('2026-02-25T10:30:00.000Z')
    expect(mapped.notes).toBe('Needs follow-up')
    expect(mapped.reason).toBeUndefined()
  })

  it('treats touching boundaries as non-overlapping windows', () => {
    expect(
      isScheduleWindowOverlapping(
        '2026-02-25T10:00:00.000Z',
        '2026-02-25T10:30:00.000Z',
        '2026-02-25T10:30:00.000Z',
        '2026-02-25T11:00:00.000Z'
      )
    ).toBe(false)

    expect(
      isScheduleWindowOverlapping(
        '2026-02-25T10:00:00.000Z',
        '2026-02-25T10:30:00.000Z',
        '2026-02-25T10:15:00.000Z',
        '2026-02-25T10:45:00.000Z'
      )
    ).toBe(true)
  })

  it('finds and sorts overlapping appointments for a candidate slot', () => {
    const rows: AppointmentRow[] = [
      {
        ...baseRow,
        id: 'appointment-2',
        scheduled_at: '2026-02-25T11:00:00.000Z',
      },
      {
        ...baseRow,
        id: 'appointment-3',
        scheduled_at: '2026-02-25T10:20:00.000Z',
      },
      {
        ...baseRow,
        id: 'appointment-4',
        scheduled_at: '2026-02-25T10:55:00.000Z',
      },
    ]

    const conflicts = findOverlappingAppointments(rows, {
      scheduled_at: '2026-02-25T10:30:00.000Z',
      duration_minutes: 30,
    })

    expect(conflicts.map((conflict) => conflict.id)).toEqual([
      'appointment-3',
      'appointment-4',
    ])
  })

  it('throws for invalid duration when computing appointment end', () => {
    expect(() => calculateAppointmentEnd(baseRow.scheduled_at, 0)).toThrow(
      /Duration must be a positive number/
    )
  })

  it('maps appointment and task rows into unified timeline events', () => {
    const appointmentEvent = mapAppointmentRowToTimelineEvent(baseRow)
    expect(appointmentEvent.kind).toBe('appointment')
    expect(appointmentEvent.starts_at).toBe(baseRow.scheduled_at)

    const taskRow: TaskRow = {
      id: 'task-1',
      tenant_id: 'tenant-1',
      assigned_to: 'provider-1',
      title: 'Prepare discharge summary',
      description: 'Finalize summary before noon rounds',
      status: 'pending',
      priority: 'high',
      due_at: '2026-02-25T12:00:00.000Z',
      created_at: '2026-02-25T08:00:00.000Z',
      updated_at: '2026-02-25T09:00:00.000Z',
    }

    const taskEvent = mapTaskRowToTimelineEvent(taskRow)
    expect(taskEvent?.kind).toBe('task')
    expect(taskEvent?.starts_at).toBe(taskRow.due_at)
    expect(taskEvent?.assignee_id).toBe(taskRow.assigned_to)
  })
})
