import { beforeEach, describe, expect, it, vi } from 'vitest'

const authorizeAccessMock = vi.hoisted(() => vi.fn())
const parseCreateScheduleAppointmentMock = vi.hoisted(() => vi.fn())
const parseUpdateScheduleAppointmentMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/auth/openfga', () => ({
  authorizeAccess: authorizeAccessMock,
}))

vi.mock('@/lib/schedule/service', () => ({
  listScheduleAppointments: vi.fn(),
  createScheduleAppointment: vi.fn(),
  updateScheduleAppointment: vi.fn(),
  parseCreateScheduleAppointment: parseCreateScheduleAppointmentMock,
  parseUpdateScheduleAppointment: parseUpdateScheduleAppointmentMock,
}))

vi.mock('@/lib/schedule/mapper', () => ({
  mapAppointmentRowToScheduleContract: vi.fn((value) => value),
}))

import { getPatient } from '@/lib/mobile/patients/service'
import { createScheduleEvent, updateScheduleEvent } from '@/lib/mobile/schedule/service'
import { lookupScan } from '@/lib/mobile/scan/service'

function createAppointmentsLimitSupabase(data: unknown[]) {
  const builder = {
    select: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    limit: vi.fn().mockResolvedValue({ data, error: null }),
  }

  return {
    from: vi.fn(() => builder),
  }
}

function createAppointmentsSingleSupabase(appointment: { id: string; patient_id: string; provider_id: string }) {
  const builder = {
    select: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    single: vi.fn().mockResolvedValue({ data: appointment, error: null }),
  }

  return {
    from: vi.fn(() => builder),
  }
}

describe('mobile OpenFGA caller context', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authorizeAccessMock.mockResolvedValue({
      allowed: false,
      mode: 'enforce',
      source: 'openfga',
      reason: 'openfga_denied',
    })
    parseCreateScheduleAppointmentMock.mockReturnValue({
      success: true,
      data: {
        patient_id: 'patient-1',
        provider_id: 'provider-9',
      },
    })
    parseUpdateScheduleAppointmentMock.mockReturnValue({
      success: true,
      data: { status: 'confirmed' },
    })
  })

  it('passes self and assigned-provider context from patient detail reads', async () => {
    const supabase = createAppointmentsLimitSupabase([{ id: 'appt-1' }])

    await expect(
      getPatient(
        supabase as never,
        'tenant-1',
        'provider-1',
        'provider',
        'patient-1',
        'patient-1'
      )
    ).rejects.toThrow('FORBIDDEN:Access denied by authorization policy')

    expect(authorizeAccessMock).toHaveBeenCalledWith({
      action: 'patient.read',
      userId: 'provider-1',
      tenantId: 'tenant-1',
      role: 'provider',
      patientId: 'patient-1',
      isPatientSelf: true,
      isAssignedProvider: true,
    })
  })

  it('passes patient-self booking context for mobile patient scheduling', async () => {
    await expect(
      createScheduleEvent(
        {} as never,
        'tenant-1',
        'user-1',
        'patient',
        'patient-1',
        {
          scheduled_at: '2026-03-25T10:00:00.000Z',
          duration_minutes: 30,
        }
      )
    ).rejects.toThrow('FORBIDDEN:Access denied by authorization policy')

    expect(authorizeAccessMock).toHaveBeenCalledWith({
      action: 'appointment.book',
      userId: 'user-1',
      tenantId: 'tenant-1',
      role: 'patient',
      patientId: 'patient-1',
      isPatientSelf: true,
      isAssignedProvider: false,
    })
  })

  it('passes ownership context for appointment updates', async () => {
    const supabase = createAppointmentsSingleSupabase({
      id: 'appointment-1',
      patient_id: 'patient-1',
      provider_id: 'provider-1',
    })

    await expect(
      updateScheduleEvent(
        supabase as never,
        'tenant-1',
        'provider-1',
        'provider',
        null,
        'appointment-1',
        { status: 'confirmed' }
      )
    ).rejects.toThrow('FORBIDDEN:Access denied by authorization policy')

    expect(authorizeAccessMock).toHaveBeenCalledWith({
      action: 'appointment.update',
      userId: 'provider-1',
      tenantId: 'tenant-1',
      role: 'provider',
      appointmentId: 'appointment-1',
      patientId: 'patient-1',
      isPatientSelf: false,
      isAssignedProvider: true,
    })
  })

  it('passes scanned patient self context into scan lookups', async () => {
    await expect(
      lookupScan(
        {} as never,
        'tenant-1',
        'user-1',
        'patient',
        'patient-1',
        { barcode: 'PAT-patient-1' }
      )
    ).rejects.toThrow('FORBIDDEN:Access denied by authorization policy')

    expect(authorizeAccessMock).toHaveBeenCalledWith({
      action: 'scan.lookup',
      userId: 'user-1',
      tenantId: 'tenant-1',
      role: 'patient',
      patientId: 'patient-1',
      isPatientSelf: true,
    })
  })
})
