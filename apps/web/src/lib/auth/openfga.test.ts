import { afterEach, describe, expect, it, vi } from 'vitest'

const logAuditEventMock = vi.hoisted(() => vi.fn().mockResolvedValue(undefined))
const getCorrelationIdMock = vi.hoisted(() => vi.fn(() => 'corr_1740743605123_test1234'))

vi.mock('@/lib/compliance/audit/audit-logger', () => ({
  logAuditEvent: logAuditEventMock,
}))

vi.mock('@/lib/errors/correlation', () => ({
  getCorrelationId: getCorrelationIdMock,
}))

import { authorizeAccess } from '@/lib/auth/openfga'

const OPENFGA_ENV_KEYS = [
  'OPENFGA_ENFORCEMENT_MODE',
  'OPENFGA_API_URL',
  'OPENFGA_STORE_ID',
  'OPENFGA_AUTHORIZATION_MODEL_ID',
  'OPENFGA_API_TOKEN',
  'OPENFGA_REQUEST_TIMEOUT_MS',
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

function mockOpenFgaTimeoutCheck() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((_url, init) => {
    const signal = init?.signal as AbortSignal | undefined

    return new Promise<Response>((_, reject) => {
      const rejectWithAbortError = () => {
        reject(new DOMException('The operation was aborted.', 'AbortError'))
      }

      if (signal?.aborted) {
        rejectWithAbortError()
        return
      }

      signal?.addEventListener('abort', rejectWithAbortError, { once: true })
    })
  })
}

describe('authorizeAccess', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
    logAuditEventMock.mockClear()
    getCorrelationIdMock.mockClear()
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
    expect(logAuditEventMock).not.toHaveBeenCalled()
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
    expect(logAuditEventMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'openfga.fallback',
        reason: 'openfga_not_configured',
        resource_id: 'tenant_1',
        resource_type: 'tenant',
      })
    )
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
    expect(logAuditEventMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'openfga.fallback',
        reason: 'openfga_not_configured',
      })
    )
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
    expect(logAuditEventMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'openfga.shadow_deny',
        patient_id: undefined,
        resource_id: 'tenant_1',
        resource_type: 'tenant',
        metadata: expect.objectContaining({
          authorization_action: 'patient.read',
          authorization_action_domain: 'patient',
          authorization_rollout_context: 'shadow_deny',
          authorization_rollout_surface: 'patient.read',
          openfga_rollout_mode: 'shadow',
        }),
      })
    )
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
    expect(logAuditEventMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'openfga.denied',
        reason: 'openfga_denied',
        metadata: expect.objectContaining({
          authorization_action: 'patient.read',
          authorization_action_domain: 'patient',
          authorization_rollout_context: 'enforce_deny',
          openfga_rollout_mode: 'enforce',
        }),
      })
    )
  })

  it('does not rebuild durable tenant and provider tuples contextually', async () => {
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
    const headers = requestInit?.headers as Record<string, string> | undefined
    const body = JSON.parse((requestInit?.body as string) ?? '{}') as {
      contextual_tuples?: { tuple_keys?: Array<{ user: string; relation: string; object: string }> }
    }

    expect(requestInit?.cache).toBe('no-store')
    expect(requestInit?.credentials).toBe('omit')
    expect(requestInit?.redirect).toBe('error')
    expect(requestInit?.signal).toBeInstanceOf(AbortSignal)
    expect(headers?.['Cache-Control']).toBe('no-cache, no-store, max-age=0, must-revalidate')
    expect(headers?.Pragma).toBe('no-cache')
    expect(body.contextual_tuples?.tuple_keys).toEqual([])
    expect(logAuditEventMock).not.toHaveBeenCalled()
  })

  it('uses patient-scoped booking tuples for patient self-booking', async () => {
    configureOpenFga('shadow')
    const fetchSpy = mockOpenFgaCheck(true)

    await authorizeAccess(
      createInput({
        action: 'appointment.book',
        role: 'patient',
        patientId: 'patient_1',
        isPatientSelf: true,
      })
    )

    expect(fetchSpy).toHaveBeenCalledOnce()

    const requestInit = fetchSpy.mock.calls[0]?.[1]
    const body = JSON.parse((requestInit?.body as string) ?? '{}') as {
      tuple_key?: { user: string; relation: string; object: string }
      contextual_tuples?: { tuple_keys?: Array<{ user: string; relation: string; object: string }> }
    }

    expect(body.tuple_key).toEqual({
      user: 'user:user_1',
      relation: 'can_book_appointment',
      object: 'patient:patient_1',
    })
    expect(body.contextual_tuples?.tuple_keys).toContainEqual({
      user: 'user:user_1',
      relation: 'self_user',
      object: 'patient:patient_1',
    })
    expect(body.contextual_tuples?.tuple_keys).toHaveLength(1)
  })

  it('records runtime failures with correlation metadata', async () => {
    configureOpenFga('shadow')
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network_unavailable'))

    const decision = await authorizeAccess(
      createInput({
        patientId: 'patient_1',
        isPatientSelf: true,
      })
    )

    expect(decision).toEqual({
      allowed: true,
      mode: 'shadow',
      source: 'fallback',
      reason: 'network_unavailable',
    })
    expect(logAuditEventMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'openfga.fallback',
        patient_id: 'patient_1',
        resource_id: 'patient_1',
        resource_type: 'patient',
        metadata: expect.objectContaining({
          authorization_action: 'patient.read',
          authorization_action_domain: 'patient',
          authorization_rollout_context: 'shadow_fallback',
          authorization_rollout_surface: 'patient.read',
          correlation_id: 'corr_1740743605123_test1234',
          enforcement_mode: 'shadow',
          is_patient_self: true,
          openfga_reason: 'network_unavailable',
          openfga_rollout_mode: 'shadow',
          openfga_source: 'fallback',
        }),
      })
    )
  })

  it('falls back in shadow mode when the live OpenFGA request times out', async () => {
    configureOpenFga('shadow')
    process.env.OPENFGA_REQUEST_TIMEOUT_MS = '25'
    const fetchSpy = mockOpenFgaTimeoutCheck()
    vi.useFakeTimers()

    const decisionPromise = authorizeAccess(createInput())
    await vi.advanceTimersByTimeAsync(25)
    const decision = await decisionPromise

    expect(decision).toEqual({
      allowed: true,
      mode: 'shadow',
      source: 'fallback',
      reason: 'openfga_timeout',
    })
    expect(fetchSpy).toHaveBeenCalledOnce()
    expect(logAuditEventMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'openfga.fallback',
        reason: 'openfga_timeout',
        metadata: expect.objectContaining({
          authorization_action: 'patient.read',
          authorization_rollout_context: 'shadow_fallback',
          openfga_reason: 'openfga_timeout',
          openfga_rollout_mode: 'shadow',
        }),
      })
    )
  })

  it('returns the computed decision even when audit logging fails', async () => {
    configureOpenFga('shadow')
    mockOpenFgaCheck(false)
    logAuditEventMock.mockRejectedValueOnce(new Error('audit_sink_down'))

    await expect(authorizeAccess(createInput())).resolves.toEqual({
      allowed: true,
      mode: 'shadow',
      source: 'openfga',
      reason: 'shadow_mode_denied',
    })
  })

  it('normalizes padded resource ids before building tuple and audit payloads', async () => {
    configureOpenFga('shadow')
    const fetchSpy = mockOpenFgaCheck(true)

    await authorizeAccess(
      createInput({
        patientId: '  patient_1  ',
        appointmentId: '  appointment_1  ',
        isAssignedProvider: true,
      })
    )

    const requestInit = fetchSpy.mock.calls[0]?.[1]
    const body = JSON.parse((requestInit?.body as string) ?? '{}') as {
      tuple_key?: { user: string; relation: string; object: string }
      contextual_tuples?: { tuple_keys?: Array<{ user: string; relation: string; object: string }> }
    }

    expect(body.tuple_key).toEqual({
      user: 'user:user_1',
      relation: 'can_read',
      object: 'patient:patient_1',
    })
    expect(body.contextual_tuples?.tuple_keys).toEqual([])
    expect(logAuditEventMock).not.toHaveBeenCalled()
  })
})
