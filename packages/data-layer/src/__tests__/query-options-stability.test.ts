import { describe, expect, it, vi } from 'vite-plus/test'

import { alertsListQueryOptions } from '../alerts/query-options.js'
import { patientDetailQueryOptions, patientMedicationsListQueryOptions, patientRecordQueryOptions, patientsListQueryOptions } from '../patients/query-options.js'
import { wardsListQueryOptions } from '../wards/query-options.js'
import type { DataLayerRuntime } from '../runtime/types.js'

const runtime = {
  patients: {
    list: vi.fn().mockResolvedValue({ patients: [] }),
    getById: vi.fn().mockResolvedValue({ id: 'patient-1' }),
    getRecord: vi.fn().mockResolvedValue({ id: 'patient-1' }),
    listMedications: vi.fn().mockResolvedValue({ data: [], total: 0 }),
  },
  wards: {
    list: vi.fn().mockResolvedValue({ data: [], totalBeds: 0, occupiedBeds: 0, availableBeds: 0 }),
  },
  alerts: {
    list: vi.fn().mockResolvedValue({ data: [], total: 0 }),
  },
} as unknown as DataLayerRuntime

describe('data-layer query option key stability', () => {
  it('keeps patient list input in query key and delegates to runtime', async () => {
    const input = { search: 'Khan', page: 2, pageSize: 25 }
    const opts = patientsListQueryOptions(runtime, input)

    expect(opts.queryKey).toEqual(['patients', 'list', input])
    await opts.queryFn({} as never)
    expect(runtime.patients.list).toHaveBeenCalledWith(input)
  })

  it('uses stable patient detail, record, and medication keys', async () => {
    expect(patientDetailQueryOptions(runtime, 'patient-1').queryKey).toEqual(['patients', 'detail', 'patient-1'])
    expect(patientRecordQueryOptions(runtime, 'patient-1').queryKey).toEqual(['patients', 'record', 'patient-1'])
    expect(patientMedicationsListQueryOptions(runtime, 'patient-1').queryKey).toEqual([
      'patients',
      'medications',
      'patient-1',
    ])
  })

  it('keeps wards input in query key and delegates to runtime', async () => {
    const input = { includeBeds: true }
    const opts = wardsListQueryOptions(runtime, input)

    expect(opts.queryKey).toEqual(['wards', 'list', input])
    await opts.queryFn({} as never)
    expect(runtime.wards.list).toHaveBeenCalledWith(input)
  })

  it('keeps alerts input in query key and delegates to runtime', async () => {
    const input = { severity: 'urgent' as const, limit: 10 }
    const opts = alertsListQueryOptions(runtime, input)

    expect(opts.queryKey).toEqual(['alerts', 'list', input])
    await opts.queryFn({} as never)
    expect(runtime.alerts.list).toHaveBeenCalledWith(input)
  })
})
