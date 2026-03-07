import { beforeEach, describe, expect, it, vi } from 'vitest'

const createSupabaseClientMock = vi.hoisted(() => vi.fn())

vi.mock('@supabase/supabase-js', () => ({
  createClient: createSupabaseClientMock,
}))

describe('legacy auth token client', () => {
  beforeEach(() => {
    vi.resetModules()
    createSupabaseClientMock.mockReset()
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key'
  })

  it('clears the local session instead of surfacing missing refresh token errors', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const signOut = vi.fn().mockResolvedValue({ error: null })
    const getSession = vi.fn().mockResolvedValue({
      data: { session: null },
      error: {
        code: 'refresh_token_not_found',
        message: 'Invalid Refresh Token: Refresh Token Not Found',
      },
    })

    createSupabaseClientMock.mockReturnValue({
      auth: {
        getSession,
        signOut,
      },
    })

    const { supabase } = await import('./token')
    const result = await supabase.auth.getSession()

    expect(result).toEqual({
      data: { session: null },
      error: null,
    })
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' })
    expect(consoleErrorSpy).not.toHaveBeenCalled()
  })
})
