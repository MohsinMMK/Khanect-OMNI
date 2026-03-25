import { describe, expect, it, vi } from 'vitest'

import { listWards } from './service'

describe('listWards', () => {
  it('returns an empty ward payload when ward schema objects are not deployed', async () => {
    const bedsBuilder = {
      select: vi.fn(() => bedsBuilder),
      eq: vi.fn().mockResolvedValue({
        data: null,
        error: {
          code: '42P01',
          message: 'relation "public.beds" does not exist',
        },
      }),
    }

    const supabase = {
      rpc: vi.fn().mockResolvedValue({
        data: null,
        error: {
          message:
            'Could not find the function public.aggregate_ward_beds(p_tenant_id) in the schema cache',
        },
      }),
      from: vi.fn((table: string) => {
        if (table !== 'beds') {
          throw new Error(`Unexpected table: ${table}`)
        }

        return bedsBuilder
      }),
    }

    await expect(listWards(supabase as never, 'tenant-1')).resolves.toEqual({
      data: [],
      totalBeds: 0,
      occupiedBeds: 0,
      availableBeds: 0,
    })
  })
})
