import { beforeEach, describe, expect, it, vi } from 'vitest'

const deleteItemAsyncMock = vi.hoisted(() => vi.fn())

vi.mock('expo-secure-store', () => ({
  deleteItemAsync: deleteItemAsyncMock,
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
}))

describe('token-storage clearTokens', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
  })

  it('clears token keys best-effort when secure storage delete fails', async () => {
    deleteItemAsyncMock.mockImplementation((key: string) => {
      if (key === 'auth.refresh_token') {
        return Promise.reject(new Error('storage unavailable'))
      }

      return Promise.resolve()
    })

    const { clearTokens } = await import('./token-storage')

    await expect(clearTokens()).resolves.toBeUndefined()
    expect(deleteItemAsyncMock).toHaveBeenCalledTimes(5)
  })
})
