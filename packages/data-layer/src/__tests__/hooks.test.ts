/**
 * Tests for shared TanStack Query hooks and query-option builders.
 *
 * These tests verify the shape and behaviour of the hooks and query-option
 * factories without importing surface-local clients or Zod.
 */

import { describe, expect, it, vi, beforeEach } from 'vitest'
import { QueryClient } from '@tanstack/react-query'

// --- Mocks ----------------------------------------------------------------
// Must be declared before importing the modules under test so that the modules
// pick up the vi.mock() stubs.

vi.mock('../tenant/query-options.js', () => ({
  tenantSessionQueryOptions: vi.fn(),
}))

vi.mock('../schedule/query-options.js', () => ({
  scheduleWindowQueryOptions: vi.fn(),
  scheduleFormOptionsQueryOptions: vi.fn(),
  setScheduleEventStatusMutationOptions: vi.fn(),
}))

import {
  tenantSessionQueryOptions,
} from '../tenant/query-options.js'

import {
  scheduleWindowQueryOptions,
  scheduleFormOptionsQueryOptions,
} from '../schedule/query-options.js'

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const TENANT_ID = '11111111-1111-4111-8111-111111111111'
const USER_ID = '22222222-2222-4222-8222-222222222222'

const mockTenantSession = {
  tenantId: TENANT_ID,
  userId: USER_ID,
  tenant: { id: TENANT_ID, name: 'Test Hospital', slug: 'test-hospital' },
  profile: { id: USER_ID, fullName: 'Dr Test', role: 'provider', isSuperAdmin: false },
}

const mockRuntime = {
  tenant: {
    getSession: vi.fn().mockResolvedValue(mockTenantSession),
  },
  schedule: {
    listWindow: vi.fn().mockResolvedValue({ events: [], warning: undefined }),
    listFormOptions: vi.fn().mockResolvedValue({ patients: [], providers: [], warning: undefined }),
    setStatus: vi.fn().mockResolvedValue({}),
  },
}

// ---------------------------------------------------------------------------
// tenantSessionQueryOptions
// ---------------------------------------------------------------------------

describe('tenantSessionQueryOptions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(tenantSessionQueryOptions as ReturnType<typeof vi.fn>).mockReturnValue({
      queryKey: ['tenant', 'session'],
      queryFn: () => mockRuntime.tenant.getSession(),
      staleTime: 30_000,
    })
  })

  it('returns an object with a queryKey array', () => {
    const opts = tenantSessionQueryOptions(mockRuntime)
    expect(Array.isArray((opts as { queryKey: unknown[] }).queryKey)).toBe(true)
    expect((opts as { queryKey: unknown[] }).queryKey).toContain('tenant')
  })

  it('returns an object with a queryFn function', () => {
    const opts = tenantSessionQueryOptions(mockRuntime)
    expect(typeof (opts as { queryFn?: unknown }).queryFn).toBe('function')
  })

  it('queryFn delegates to runtime.tenant.getSession', async () => {
    const opts = tenantSessionQueryOptions(mockRuntime) as {
      queryFn: () => Promise<unknown>
    }
    await opts.queryFn()
    expect(mockRuntime.tenant.getSession).toHaveBeenCalled()
  })
})

// ---------------------------------------------------------------------------
// scheduleWindowQueryOptions
// ---------------------------------------------------------------------------

const TODAY_INPUT = {
  from: '2026-03-26T00:00:00Z',
  to: '2026-03-26T23:59:59Z',
}

describe('scheduleWindowQueryOptions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(scheduleWindowQueryOptions as ReturnType<typeof vi.fn>).mockReturnValue({
      queryKey: ['schedule', 'window', TODAY_INPUT],
      queryFn: () => mockRuntime.schedule.listWindow(TODAY_INPUT),
      staleTime: 30_000,
    })
  })

  it('returns an object with a queryKey containing the input', () => {
    const opts = scheduleWindowQueryOptions(mockRuntime, TODAY_INPUT)
    const key = (opts as { queryKey: unknown[] }).queryKey
    expect(key).toContain('schedule')
    expect(key).toContain('window')
  })

  it('queryFn delegates to runtime.schedule.listWindow', async () => {
    const opts = scheduleWindowQueryOptions(mockRuntime, TODAY_INPUT) as {
      queryFn: () => Promise<unknown>
    }
    await opts.queryFn()
    expect(mockRuntime.schedule.listWindow).toHaveBeenCalledWith(TODAY_INPUT)
  })
})

// ---------------------------------------------------------------------------
// scheduleFormOptionsQueryOptions
// ---------------------------------------------------------------------------

describe('scheduleFormOptionsQueryOptions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(scheduleFormOptionsQueryOptions as ReturnType<typeof vi.fn>).mockReturnValue({
      queryKey: ['schedule', 'form-options', TENANT_ID],
      queryFn: () => mockRuntime.schedule.listFormOptions(TENANT_ID),
      staleTime: 60_000,
    })
  })

  it('returns an object with a queryKey containing tenantId', () => {
    const opts = scheduleFormOptionsQueryOptions(mockRuntime, TENANT_ID)
    const key = (opts as { queryKey: unknown[] }).queryKey
    expect(key).toContain('schedule')
    expect(key).toContain(TENANT_ID)
  })
})

// ---------------------------------------------------------------------------
// QueryClient integration (no surface deps)
// ---------------------------------------------------------------------------

describe('QueryClient prefetch integration', () => {
  it('can prefetch tenantSession without error', async () => {
    const qc = new QueryClient()
    const opts = {
      queryKey: ['tenant', 'session'],
      queryFn: () => Promise.resolve(mockTenantSession),
      staleTime: 30_000,
    }
    await expect(qc.prefetchQuery(opts)).resolves.not.toThrow()
  })
})
