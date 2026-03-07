import { beforeEach, describe, expect, it, vi } from 'vitest'

const createBrowserClientMock = vi.hoisted(() => vi.fn())

vi.mock('@supabase/ssr', () => ({
  createBrowserClient: createBrowserClientMock,
}))

vi.mock('@/lib/config/env', () => ({
  env: {
    supabaseUrl: 'https://example.supabase.co',
    supabaseAnonKey: 'anon-key',
  },
}))

describe('createClient', () => {
  beforeEach(() => {
    vi.resetModules()
    createBrowserClientMock.mockReset()
  })

  it('clears the local session when Supabase reports a missing refresh token', async () => {
    const signOut = vi.fn().mockResolvedValue({ error: null })
    const getUser = vi.fn().mockResolvedValue({
      data: { user: null },
      error: {
        code: 'refresh_token_not_found',
        message: 'Invalid Refresh Token: Refresh Token Not Found',
      },
    })

    createBrowserClientMock.mockReturnValue({
      auth: {
        getUser,
        signOut,
      },
    })

    const { createClient } = await import('./client')
    const supabase = createClient()
    const result = await supabase.auth.getUser()

    expect(result).toEqual({
      data: { user: null },
      error: null,
    })
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' })
  })
})
