import { describe, expect, it } from 'vitest'

import {
  MOBILE_SCHEDULE_MUTATION_ROLES,
  MOBILE_SCHEDULE_VIEW_ROLES,
  getAppointmentAuthorizationContext,
} from './authorization'

function createAppointmentLookupSupabase(appointment: {
  id: string
  patient_id: string
  provider_id: string
}) {
  const builder = {
    select: () => builder,
    eq: () => builder,
    single: async () => ({ data: appointment, error: null }),
  }

  return {
    from: () => builder,
  }
}

describe('schedule authorization role sets', () => {
  it('keeps fulfillment access on schedule views but not on mutations', () => {
    expect(MOBILE_SCHEDULE_VIEW_ROLES).toContain('fulfillment')
    expect(MOBILE_SCHEDULE_VIEW_ROLES).toContain('facilities')
    expect(MOBILE_SCHEDULE_MUTATION_ROLES).toContain('patient')
    expect(MOBILE_SCHEDULE_MUTATION_ROLES).not.toContain('fulfillment')
    expect(MOBILE_SCHEDULE_MUTATION_ROLES).not.toContain('facilities')
  })
})

describe('getAppointmentAuthorizationContext', () => {
  it('loads patient ownership and provider assignment context for appointment authorization', async () => {
    const context = await getAppointmentAuthorizationContext({
      supabase: createAppointmentLookupSupabase({
        id: 'appointment-1',
        patient_id: 'patient-1',
        provider_id: 'provider-1',
      }) as never,
      tenantId: 'tenant-1',
      appointmentId: 'appointment-1',
      userId: 'provider-1',
      selfPatientId: 'patient-1',
    })

    expect(context).toEqual({
      appointmentId: 'appointment-1',
      patientId: 'patient-1',
      isPatientSelf: true,
      isAssignedProvider: true,
    })
  })
})
