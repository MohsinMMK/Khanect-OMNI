import { afterEach, describe, expect, it, vi } from 'vitest'
import { authorizeAccess } from '@/lib/auth/openfga'

const OPENFGA_ENV_KEYS = [
  'OPENFGA_ENFORCEMENT_MODE',
  'OPENFGA_API_URL',
  'OPENFGA_STORE_ID',
  'OPENFGA_AUTHORIZATION_MODEL_ID',
  'OPENFGA_API_TOKEN',
] as const

const ORIGINAL_ENV = Object.fromEntries(
  OPENFGA_ENV_KEYS.map((key) => [key, process.env[key]])
) as Record<(typeof OPENFGA_ENV_KEYS)[number], string | undefined>

function clearOpenFgaEnv() {
  for (const key of OPENFGA_ENV_KEYS) {
    delete process.env[key]
  }
}

function restoreOpenFgaEnv() {
  for (const key of OPENFGA_ENV_KEYS) {
    const value = ORIGINAL_ENV[key]
    if (value === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = value
    }
  }
}

function configureOpenFga(mode: 'disabled' | 'shadow' | 'enforce' = 'shadow') {
  process.env.OPENFGA_ENFORCEMENT_MODE = mode
  process.env.OPENFGA_API_URL = 'http://openfga.local'
  process.env.OPENFGA_STORE_ID = 'store_123'
  process.env.OPENFGA_AUTHORIZATION_MODEL_ID = 'model_123'
}

function createInput(overrides: Partial<Parameters<typeof authorizeAccess>[0]> = {}) {
  return {
    action: 'patient.read' as const,
    userId: 'user_1',
    tenantId: 'tenant_1',
    role: 'admin',
    ...overrides,
  }
}

function mockOpenFgaCheck(allowed: boolean) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ allowed }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  )
}

describe('authorizeAccess', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    restoreOpenFgaEnv()
  })

  it('returns fallback allow when mode is disabled', async () => {
    clearOpenFgaEnv()
    process.env.OPENFGA_ENFORCEMENT_MODE = 'disabled'
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    const decision = await authorizeAccess(createInput())

    expect(decision).toEqual({
      allowed: true,
      mode: 'disabled',
      source: 'fallback',
      reason: 'openfga_disabled',
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('fails closed in enforce mode when OpenFGA is not configured', async () => {
    clearOpenFgaEnv()
    process.env.OPENFGA_ENFORCEMENT_MODE = 'enforce'
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    const decision = await authorizeAccess(createInput())

    expect(decision).toEqual({
      allowed: false,
      mode: 'enforce',
      source: 'fallback',
      reason: 'openfga_not_configured',
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('keeps shadow mode fail-open when OpenFGA is not configured', async () => {
    clearOpenFgaEnv()
    process.env.OPENFGA_ENFORCEMENT_MODE = 'shadow'
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    const decision = await authorizeAccess(createInput())

    expect(decision).toEqual({
      allowed: true,
      mode: 'shadow',
      source: 'fallback',
      reason: 'openfga_not_configured',
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('allows in shadow mode when OpenFGA denies', async () => {
    configureOpenFga('shadow')
    mockOpenFgaCheck(false)

    const decision = await authorizeAccess(createInput())

    expect(decision).toEqual({
      allowed: true,
      mode: 'shadow',
      source: 'openfga',
      reason: 'shadow_mode_denied',
    })
  })

  it('denies in enforce mode when OpenFGA denies', async () => {
    configureOpenFga('enforce')
    mockOpenFgaCheck(false)

    const decision = await authorizeAccess(createInput())

    expect(decision).toEqual({
      allowed: false,
      mode: 'enforce',
      source: 'openfga',
      reason: 'openfga_denied',
    })
  })

  it('maps facilities roles into contextual tenant tuples for compatibility', async () => {
    configureOpenFga('shadow')
    const fetchSpy = mockOpenFgaCheck(true)

    await authorizeAccess(
      createInput({
        role: 'facilities',
        patientId: 'patient_1',
      })
    )

    expect(fetchSpy).toHaveBeenCalledOnce()

    const requestInit = fetchSpy.mock.calls[0]?.[1]
    const body = JSON.parse((requestInit?.body as string) ?? '{}') as {
      contextual_tuples?: { tuple_keys?: Array<{ user: string; relation: string; object: string }> }
    }

    expect(body.contextual_tuples?.tuple_keys).toContainEqual({
      user: 'user:user_1',
      relation: 'fulfillment',
      object: 'tenant:tenant_1',
    })
  })
})
