import { beforeEach, describe, expect, it, vi } from 'vitest'

const getSessionMock = vi.hoisted(() => vi.fn())
const onAuthStateChangeMock = vi.hoisted(() => vi.fn())
const refreshSessionMock = vi.hoisted(() => vi.fn())
const signInWithPasswordMock = vi.hoisted(() => vi.fn())
const signOutMock = vi.hoisted(() => vi.fn())
const storeGatewayTokensMock = vi.hoisted(() => vi.fn())
const clearGatewayTokensMock = vi.hoisted(() => vi.fn())

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: getSessionMock,
      onAuthStateChange: onAuthStateChangeMock,
      refreshSession: refreshSessionMock,
      signInWithPassword: signInWithPasswordMock,
      signOut: signOutMock,
    },
  },
}))

vi.mock('../lib/auth/token', () => ({
  clearTokens: clearGatewayTokensMock,
  storeGatewayTokens: storeGatewayTokensMock,
  decodeJwtRole: vi.fn(() => 'provider'),
  decodeJwtStaffId: vi.fn(() => 'staff-1'),
}))

function createSession() {
  return {
    access_token: 'access-token',
    refresh_token: 'refresh-token',
    expires_at: 4_242_424_242,
    user: {
      id: 'user-1',
      user_metadata: {
        tenant_id: 'tenant-1',
      },
    },
  }
}

async function loadStore() {
  const module = await import('./authStore')
  return module.useAuthStore
}

describe('useAuthStore', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    onAuthStateChangeMock.mockReturnValue({
      data: {
        subscription: {
          unsubscribe: vi.fn(),
        },
      },
    })
  })

  it('stores gateway tokens after sign-in succeeds', async () => {
    const session = createSession()
    signInWithPasswordMock.mockResolvedValue({
      data: {
        session,
        user: session.user,
      },
      error: null,
    })

    const useAuthStore = await loadStore()

    await useAuthStore.getState().signIn('khanectteam@gmail.com', 'khanect@5')

    expect(storeGatewayTokensMock).toHaveBeenCalledWith({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      expiresAt: 4_242_424_242,
      issuedAt: expect.any(Number),
      tenantId: 'tenant-1',
      staffId: 'staff-1',
      role: 'provider',
    })
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().role).toBe('provider')
    expect(useAuthStore.getState().staffId).toBe('staff-1')
  })

  it('hydrates gateway tokens from an existing session during initialization', async () => {
    const session = createSession()
    getSessionMock.mockResolvedValue({
      data: {
        session,
      },
    })

    const useAuthStore = await loadStore()

    await useAuthStore.getState().initializeAuth()

    expect(storeGatewayTokensMock).toHaveBeenCalledWith({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      expiresAt: 4_242_424_242,
      issuedAt: expect.any(Number),
      tenantId: 'tenant-1',
      staffId: 'staff-1',
      role: 'provider',
    })
    expect(useAuthStore.getState().session).toBe(session)
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().role).toBe('provider')
    expect(useAuthStore.getState().staffId).toBe('staff-1')
  })

  it('clears gateway tokens on sign-out', async () => {
    signOutMock.mockResolvedValue(undefined)

    const useAuthStore = await loadStore()
    useAuthStore.setState({
      user: { id: 'user-1' } as never,
      session: createSession() as never,
      isAuthenticated: true,
      isLoading: false,
    })

    await useAuthStore.getState().signOut()

    expect(clearGatewayTokensMock).toHaveBeenCalledTimes(1)
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
    expect(useAuthStore.getState().session).toBeNull()
    expect(useAuthStore.getState().role).toBeNull()
    expect(useAuthStore.getState().staffId).toBeNull()
    expect(useAuthStore.getState().biometricEnabled).toBe(false)
  })
})
