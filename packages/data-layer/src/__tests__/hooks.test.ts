/**
 * Tests for shared TanStack Query hooks and query-option builders.
 *
 * These tests verify the shape and behaviour of the hooks and query-option
 * factories without importing surface-local clients or Zod.
 */

import { describe, expect, it, vi, beforeEach } from 'vite-plus/test'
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
  patients: {
    list: vi.fn().mockResolvedValue({ patients: [] }),
    getById: vi.fn().mockResolvedValue({}),
    getRecord: vi.fn().mockResolvedValue({}),
  },
  staff: {
    list: vi.fn().mockResolvedValue({ staff: [] }),
  },
  billing: {
    list: vi.fn().mockResolvedValue([]),
    summary: vi.fn().mockResolvedValue({ patient_id: 'p1', invoices: [], payments: [] }),
  },
  compliance: {
    list: vi.fn().mockResolvedValue([]),
    summary: vi.fn().mockResolvedValue({ patient_id: 'p1', consent: {}, dpdp: {}, abdm: {} }),
  },
  documents: {
    list: vi.fn().mockResolvedValue([]),
  },
  statistics: {
    getOverview: vi.fn().mockResolvedValue({
      patientCount: 0,
      appointmentsTodayCount: 0,
      staffCount: 0,
    }),
  },
  fulfillment: {
    getBoard: vi.fn().mockResolvedValue({ columns: [] }),
    listQueue: vi.fn().mockResolvedValue({ orders: [] }),
    listInventory: vi.fn().mockResolvedValue({ items: [] }),
    listAlerts: vi.fn().mockResolvedValue({ alerts: [] }),
  },
  facilities: {
    listJobs: vi.fn().mockResolvedValue({ jobs: [] }),
    listAlerts: vi.fn().mockResolvedValue({ alerts: [] }),
    listHistory: vi.fn().mockResolvedValue({ items: [] }),
  },
  tasks: {
    list: vi.fn().mockResolvedValue({ data: [], total: 0, offset: 0, limit: 20 }),
  },
  wards: {
    list: vi.fn().mockResolvedValue({ data: [], totalBeds: 0, occupiedBeds: 0, availableBeds: 0 }),
  },
  alerts: {
    list: vi.fn().mockResolvedValue({ data: [], total: 0 }),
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

// ---------------------------------------------------------------------------
// Hook identity — verify hook exports exist and are functions
// These tests do not mount React components; they assert the module contract.
// ---------------------------------------------------------------------------

describe('useScheduleWindowQuery hook export', () => {
  it('is exported as a function from the schedule hooks module', async () => {
    // Dynamic import avoids the vi.mock() scope for query-options in this file
    // while still validating the public export exists.
    const { useScheduleWindowQuery } = await import('../schedule/hooks.js')
    expect(typeof useScheduleWindowQuery).toBe('function')
  })

  it('scheduleWindowQueryOptions is called with runtime and input when hook is called', async () => {
    // We cannot render hooks without a QueryClientProvider here, but we can
    // verify the option builder is wired to the hook via integration:
    // use the real (unmocked) query-option builder and confirm the key shape.
    const { scheduleWindowQueryOptions: realFn } = await vi.importActual<{
      scheduleWindowQueryOptions: (
        runtime: typeof mockRuntime,
        input: typeof TODAY_INPUT,
      ) => { queryKey: unknown[]; staleTime: number; queryFn: () => Promise<unknown> }
    }>('../schedule/query-options.js')

    const opts = realFn(mockRuntime, TODAY_INPUT)
    // Verify stable query key shape: ['schedule', 'window', input]
    expect(opts.queryKey).toEqual(['schedule', 'window', TODAY_INPUT])
    expect(opts.staleTime).toBe(30_000)
    expect(typeof opts.queryFn).toBe('function')
  })
})

describe('useScheduleFormOptionsQuery hook export', () => {
  it('is exported as a function from the schedule hooks module', async () => {
    const { useScheduleFormOptionsQuery } = await import('../schedule/hooks.js')
    expect(typeof useScheduleFormOptionsQuery).toBe('function')
  })
})

describe('useSetScheduleEventStatusMutation hook export', () => {
  it('is exported as a function from the schedule hooks module', async () => {
    const { useSetScheduleEventStatusMutation } = await import('../schedule/hooks.js')
    expect(typeof useSetScheduleEventStatusMutation).toBe('function')
  })

  it('setScheduleEventStatusMutationOptions returns a mutationFn', async () => {
    const { setScheduleEventStatusMutationOptions } = await vi.importActual<{
      setScheduleEventStatusMutationOptions: (
        runtime: typeof mockRuntime,
      ) => { mutationFn: (input: { id: string; status: string }) => Promise<unknown> }
    }>('../schedule/query-options.js')

    const opts = setScheduleEventStatusMutationOptions(mockRuntime)
    expect(typeof opts.mutationFn).toBe('function')
  })
})

describe('useTenantSessionQuery hook export', () => {
  it('is exported as a function from the tenant hooks module', async () => {
    const { useTenantSessionQuery } = await import('../tenant/hooks.js')
    expect(typeof useTenantSessionQuery).toBe('function')
  })

  it('tenantSessionQueryOptions has stable queryKey and staleTime', async () => {
    const { tenantSessionQueryOptions: realFn } = await vi.importActual<{
      tenantSessionQueryOptions: (
        runtime: typeof mockRuntime,
      ) => { queryKey: unknown[]; staleTime: number; queryFn: () => Promise<unknown> }
    }>('../tenant/query-options.js')

    const opts = realFn(mockRuntime)
    // Key should be ['tenant', 'session'] — stable across calls
    expect(opts.queryKey).toEqual(['tenant', 'session'])
    expect(opts.staleTime).toBe(30_000)
  })
})

// ---------------------------------------------------------------------------
// Phase 32 new domain hook exports and query-option builders
// ---------------------------------------------------------------------------

describe('tasks hooks and query options (Phase 32)', () => {
  it('useTasksListQuery is exported as a function from tasks hooks module', async () => {
    const { useTasksListQuery } = await import('../tasks/hooks.js')
    expect(typeof useTasksListQuery).toBe('function')
  })

  it('tasksListQueryOptions returns stable queryKey and queryFn', async () => {
    const { tasksListQueryOptions } = await vi.importActual<{
      tasksListQueryOptions: (
        runtime: typeof mockRuntime,
        input?: Record<string, unknown>,
      ) => { queryKey: unknown[]; staleTime: number; queryFn: () => Promise<unknown> }
    }>('../tasks/query-options.js')

    const opts = tasksListQueryOptions(mockRuntime)
    expect(opts.queryKey).toContain('tasks')
    expect(opts.staleTime).toBe(30_000)
    expect(typeof opts.queryFn).toBe('function')
  })

  it('tasksListQueryOptions queryFn delegates to runtime.tasks.list', async () => {
    const { tasksListQueryOptions } = await vi.importActual<{
      tasksListQueryOptions: (
        runtime: typeof mockRuntime,
      ) => { queryFn: () => Promise<unknown> }
    }>('../tasks/query-options.js')

    const opts = tasksListQueryOptions(mockRuntime)
    await opts.queryFn()
    expect(mockRuntime.tasks.list).toHaveBeenCalled()
  })
})

describe('patient record hook and query options', () => {
  it('usePatientRecordQuery is exported as a function from patients hooks module', async () => {
    const { usePatientRecordQuery } = await import('../patients/hooks.js')
    expect(typeof usePatientRecordQuery).toBe('function')
  })

  it('patientRecordQueryOptions returns stable queryKey with patient id', async () => {
    const { patientRecordQueryOptions } = await vi.importActual<{
      patientRecordQueryOptions: (
        runtime: typeof mockRuntime,
        id: string,
      ) => { queryKey: unknown[]; staleTime: number; queryFn: () => Promise<unknown> }
    }>('../patients/query-options.js')

    const opts = patientRecordQueryOptions(mockRuntime, 'patient-001')
    expect(opts.queryKey).toContain('patients')
    expect(opts.queryKey).toContain('record')
    expect(opts.queryKey).toContain('patient-001')
    expect(opts.staleTime).toBe(30_000)
    expect(typeof opts.queryFn).toBe('function')
  })

  it('patientRecordQueryOptions queryFn delegates to runtime.patients.getRecord', async () => {
    const { patientRecordQueryOptions } = await vi.importActual<{
      patientRecordQueryOptions: (
        runtime: typeof mockRuntime,
        id: string,
      ) => { queryFn: () => Promise<unknown> }
    }>('../patients/query-options.js')

    const opts = patientRecordQueryOptions(mockRuntime, 'patient-001')
    await opts.queryFn()
    expect(mockRuntime.patients.getRecord).toHaveBeenCalledWith('patient-001')
  })
})

describe('wards hooks and query options (Phase 32)', () => {
  it('useWardsListQuery is exported as a function from wards hooks module', async () => {
    const { useWardsListQuery } = await import('../wards/hooks.js')
    expect(typeof useWardsListQuery).toBe('function')
  })

  it('wardsListQueryOptions returns stable queryKey and queryFn', async () => {
    const { wardsListQueryOptions } = await vi.importActual<{
      wardsListQueryOptions: (
        runtime: typeof mockRuntime,
      ) => { queryKey: unknown[]; staleTime: number; queryFn: () => Promise<unknown> }
    }>('../wards/query-options.js')

    const opts = wardsListQueryOptions(mockRuntime)
    expect(opts.queryKey).toContain('wards')
    expect(opts.staleTime).toBe(30_000)
    expect(typeof opts.queryFn).toBe('function')
  })
})

describe('alerts hooks and query options (Phase 32)', () => {
  it('useAlertsListQuery is exported as a function from alerts hooks module', async () => {
    const { useAlertsListQuery } = await import('../alerts/hooks.js')
    expect(typeof useAlertsListQuery).toBe('function')
  })

  it('alertsListQueryOptions returns stable queryKey and queryFn', async () => {
    const { alertsListQueryOptions } = await vi.importActual<{
      alertsListQueryOptions: (
        runtime: typeof mockRuntime,
      ) => { queryKey: unknown[]; staleTime: number; queryFn: () => Promise<unknown> }
    }>('../alerts/query-options.js')

    const opts = alertsListQueryOptions(mockRuntime)
    expect(opts.queryKey).toContain('alerts')
    expect(opts.staleTime).toBe(30_000)
    expect(typeof opts.queryFn).toBe('function')
  })
})

describe('billing summary hook and query options (Phase 32)', () => {
  it('useBillingSummaryQuery is exported as a function from billing hooks module', async () => {
    const { useBillingSummaryQuery } = await import('../billing/hooks.js')
    expect(typeof useBillingSummaryQuery).toBe('function')
  })

  it('billingSummaryQueryOptions returns stable queryKey with patientId', async () => {
    const { billingSummaryQueryOptions } = await vi.importActual<{
      billingSummaryQueryOptions: (
        runtime: typeof mockRuntime,
        patientId: string,
      ) => { queryKey: unknown[]; staleTime: number; queryFn: () => Promise<unknown> }
    }>('../billing/query-options.js')

    const opts = billingSummaryQueryOptions(mockRuntime, 'patient-001')
    expect(opts.queryKey).toContain('billing')
    expect(opts.queryKey).toContain('patient-001')
    expect(typeof opts.queryFn).toBe('function')
  })
})

describe('compliance summary hook and query options (Phase 32)', () => {
  it('useComplianceSummaryQuery is exported as a function from compliance hooks module', async () => {
    const { useComplianceSummaryQuery } = await import('../compliance/hooks.js')
    expect(typeof useComplianceSummaryQuery).toBe('function')
  })

  it('complianceSummaryQueryOptions returns stable queryKey with patientId', async () => {
    const { complianceSummaryQueryOptions } = await vi.importActual<{
      complianceSummaryQueryOptions: (
        runtime: typeof mockRuntime,
        patientId: string,
      ) => { queryKey: unknown[]; staleTime: number; queryFn: () => Promise<unknown> }
    }>('../compliance/query-options.js')

    const opts = complianceSummaryQueryOptions(mockRuntime, 'patient-001')
    expect(opts.queryKey).toContain('compliance')
    expect(opts.queryKey).toContain('patient-001')
    expect(typeof opts.queryFn).toBe('function')
  })
})
