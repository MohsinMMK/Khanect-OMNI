import { describe, expect, it } from 'vitest'
import { safeParse } from 'valibot'
import {
  ScheduleEventSchema,
  ScheduleWindowInputSchema,
  parseScheduleWindowInput,
} from '../contracts/schedule.js'
import { TenantSessionSchema, parseTenantSession } from '../contracts/tenant.js'

const validTenantSession = {
  tenantId: '11111111-1111-4111-8111-111111111111',
  userId: '22222222-2222-4222-8222-222222222222',
  tenant: {
    id: '33333333-3333-4333-8333-333333333333',
    name: 'Khanect Omni',
    slug: 'khanect-omni',
  },
  profile: {
    id: '44444444-4444-4444-8444-444444444444',
    fullName: 'Dr Example',
    role: 'provider',
    isSuperAdmin: false,
  },
}

describe('tenant contracts', () => {
  it('parses a valid tenant session payload', () => {
    expect(parseTenantSession(validTenantSession)).toEqual(validTenantSession)
  })

  it('rejects invalid tenant UUID payloads', () => {
    const result = safeParse(TenantSessionSchema, {
      ...validTenantSession,
      tenantId: 'not-a-uuid',
    })

    expect(result.success).toBe(false)
  })
})

describe('schedule contracts', () => {
  it('parses a valid schedule window payload', () => {
    const payload = {
      from: '2026-03-26T09:00:00Z',
      to: '2026-03-26T17:00:00Z',
      providerId: '55555555-5555-4555-8555-555555555555',
      status: ['scheduled', 'confirmed'],
      limit: 50,
      offset: 0,
    }

    expect(parseScheduleWindowInput(payload)).toEqual(payload)
  })

  it('rejects invalid schedule date payloads', () => {
    const result = safeParse(ScheduleWindowInputSchema, {
      from: '03/26/2026 09:00',
      to: '2026-03-26T17:00:00Z',
    })

    expect(result.success).toBe(false)
  })

  it('parses schedule events with valid identifiers', () => {
    const result = safeParse(ScheduleEventSchema, {
      id: '66666666-6666-4666-8666-666666666666',
      patientId: '77777777-7777-4777-8777-777777777777',
      providerId: '88888888-8888-4888-8888-888888888888',
      scheduledAt: '2026-03-26T10:30:00Z',
      durationMinutes: 30,
      status: 'scheduled',
      reason: 'Follow-up',
    })

    expect(result.success).toBe(true)
  })
})
