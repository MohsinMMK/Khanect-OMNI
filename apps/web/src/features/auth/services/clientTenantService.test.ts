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

describe('fetchTenantContext', () => {
  beforeEach(() => {
    vi.resetModules()
    createClientMock.mockReset()
  })

  it('returns null when supabase reports the browser is unauthorized', async () => {
    createClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: {
            name: 'AuthApiError',
            status: 401,
            code: 'unexpected_failure',
            message: 'Unauthorized',
          },
        }),
      },
      from: vi.fn(),
      rpc: vi.fn(),
    })

    const { fetchTenantContext } = await import('./clientTenantService')

    await expect(fetchTenantContext()).resolves.toBeNull()
  })
})
