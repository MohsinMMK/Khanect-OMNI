import { beforeEach, describe, expect, it, vi } from 'vitest'

const secureStore = vi.hoisted(() => ({
  deleteItemAsync: vi.fn(),
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
}))

vi.mock('expo-secure-store', () => secureStore)

describe('token-storage clearTokens', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
  })

  it('clears token keys best-effort when secure storage delete fails', async () => {
    secureStore.deleteItemAsync.mockImplementation((key: string) => {
      if (key === 'auth.refresh_token') {
        return Promise.reject(new Error('storage unavailable'))
      }

      return Promise.resolve()
    })

    const { clearTokens } = await import('./token-storage')

    await expect(clearTokens()).resolves.toBeUndefined()
    expect(secureStore.deleteItemAsync).toHaveBeenCalledTimes(12)
  })

  it('migrates khanect staff legacy session expiry and staff metadata', async () => {
    const expiresAt = Math.floor(Date.now() / 1000) + 3600
    secureStore.getItemAsync
      .mockResolvedValueOnce(null) // atomic bundle
      .mockResolvedValueOnce(null) // auth access
      .mockResolvedValueOnce(null) // auth refresh
      .mockResolvedValueOnce(null) // auth expiry
      .mockResolvedValueOnce(null) // auth issued at
      .mockResolvedValueOnce('legacy-access') // staff access
      .mockResolvedValueOnce('legacy-refresh') // staff refresh
      .mockResolvedValueOnce(JSON.stringify({
        expires_at: expiresAt,
        user: {
          id: 'staff-1',
          app_metadata: { tenant_id: 'tenant-1', role: 'doctor' },
        },
      }))

    const { getStoredTokens } = await import('./token-storage')

    await expect(getStoredTokens()).resolves.toMatchObject({
      accessToken: 'legacy-access',
      refreshToken: 'legacy-refresh',
      expiresAt,
      tenantId: 'tenant-1',
      staffId: 'staff-1',
      role: 'doctor',
    })
  })
})
