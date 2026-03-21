import { beforeEach, describe, expect, it, vi } from 'vitest'

const createClientMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/supabase/client', () => ({
  createClient: createClientMock,
}))

describe('fetchActiveTenants', () => {
  beforeEach(() => {
    vi.resetModules()
    createClientMock.mockReset()
  })

  it('loads signup tenants through the public signup RPC', async () => {
    const tenantRows = [
      { id: 'tenant-1', name: 'Khanect Omni Health', slug: 'khanect-omni-health' },
    ]
    const rpc = vi.fn().mockResolvedValue({
      data: tenantRows,
      error: null,
    })
    const from = vi.fn()

    createClientMock.mockReturnValue({
      rpc,
      from,
      auth: {
        getUser: vi.fn(),
      },
    })

    const { fetchActiveTenants } = await import('./clientTenantService')

    await expect(fetchActiveTenants()).resolves.toEqual(tenantRows)
    expect(rpc).toHaveBeenCalledWith('list_signup_tenants')
    expect(from).not.toHaveBeenCalled()
  })
})
