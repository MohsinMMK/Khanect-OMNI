import { beforeEach, describe, expect, it, vi } from 'vitest'

const createClientMock = vi.hoisted(() => vi.fn())
const createServiceRoleClientMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))

vi.mock('@/lib/supabase/service-role', () => ({
  createServiceRoleClient: createServiceRoleClientMock,
}))

import { verifyPatientClinicalSummaryConsent } from './consent-manager'

describe('verifyPatientClinicalSummaryConsent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    createServiceRoleClientMock.mockReturnValue(null)
  })

  it('returns the first valid treatment consent for patient self-read', async () => {
    const listBuilder = {
      select: vi.fn(() => listBuilder),
      eq: vi.fn(() => listBuilder),
      order: vi.fn(() => listBuilder),
      limit: vi.fn().mockResolvedValue({
        data: [{ id: 'consent-1' }],
        error: null,
      }),
    }

    const verifyBuilder = {
      select: vi.fn(() => verifyBuilder),
      eq: vi.fn(() => verifyBuilder),
      single: vi.fn().mockResolvedValue({
        data: {
          id: 'consent-1',
          status: 'active',
          valid_until: '2099-01-01T00:00:00.000Z',
          data_categories: ['demographic', 'clinical', 'diagnostic'],
          access_level: 'view',
        },
      }),
      update: vi.fn(() => verifyBuilder),
    }

    createClientMock
      .mockResolvedValueOnce({
        from: vi.fn(() => listBuilder),
      })
      .mockResolvedValueOnce({
        from: vi.fn(() => verifyBuilder),
      })

    const result = await verifyPatientClinicalSummaryConsent('tenant-1', 'patient-1', 'user-1')

    expect(result).toEqual(
      expect.objectContaining({
        valid: true,
        consent_id: 'consent-1',
      })
    )
  })

  it('returns invalid when no active treatment consent exists', async () => {
    const listBuilder = {
      select: vi.fn(() => listBuilder),
      eq: vi.fn(() => listBuilder),
      order: vi.fn(() => listBuilder),
      limit: vi.fn().mockResolvedValue({
        data: [],
        error: null,
      }),
    }

    createClientMock.mockResolvedValue({
      from: vi.fn(() => listBuilder),
    })

    const result = await verifyPatientClinicalSummaryConsent('tenant-1', 'patient-1', 'user-1')

    expect(result).toEqual({ valid: false })
  })
})
