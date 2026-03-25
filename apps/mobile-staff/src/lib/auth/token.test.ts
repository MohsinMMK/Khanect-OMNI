import { beforeEach, describe, expect, it, vi } from 'vitest'

const clearTokensBaseMock = vi.hoisted(() => vi.fn())
const deleteItemAsyncMock = vi.hoisted(() => vi.fn())

vi.mock('../supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      refreshSession: vi.fn(),
    },
  },
}))

vi.mock('./token-storage', () => ({
  TokenStorageError: class TokenStorageError extends Error {},
  clearTokens: clearTokensBaseMock,
  getAccessToken: vi.fn(),
  getRefreshToken: vi.fn(),
  getSessionData: vi.fn(),
  getStoredTokens: vi.fn(),
  hasValidTokens: vi.fn(),
  shouldRefreshToken: vi.fn(),
  storeSessionData: vi.fn(),
  storeTokens: vi.fn(),
}))

vi.mock('expo-secure-store', () => ({
  deleteItemAsync: deleteItemAsyncMock,
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
}))

describe('token clearTokens', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
  })

  it('does not throw when tenant cleanup fails on web storage', async () => {
    clearTokensBaseMock.mockResolvedValue(undefined)
    deleteItemAsyncMock.mockRejectedValue(new Error('secure storage unavailable'))

    const { clearTokens } = await import('./token')

    await expect(clearTokens()).resolves.toBeUndefined()
    expect(clearTokensBaseMock).toHaveBeenCalledTimes(1)
    expect(deleteItemAsyncMock).toHaveBeenCalledWith('auth.tenant_id')
  })
})
