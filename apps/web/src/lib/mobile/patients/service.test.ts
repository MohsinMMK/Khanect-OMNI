import { beforeEach, describe, expect, it, vi } from 'vitest'

const authorizeAccessMock = vi.hoisted(() => vi.fn())
const verifyPatientClinicalSummaryConsentMock = vi.hoisted(() => vi.fn())
const logAuditEventMock = vi.hoisted(() => vi.fn())
const syncPatientTupleGraphMock = vi.hoisted(() => vi.fn())
const recordOpenFgaTupleSyncFailureMock = vi.hoisted(() => vi.fn())

vi.mock('@/lib/auth/openfga', () => ({
  authorizeAccess: authorizeAccessMock,
}))

vi.mock('@/lib/compliance/consent/consent-manager', () => ({
  CLINICAL_SUMMARY_CONSENT_CATEGORIES: ['demographic', 'clinical', 'diagnostic'],
  verifyPatientClinicalSummaryConsent: verifyPatientClinicalSummaryConsentMock,
}))

vi.mock('@/lib/compliance/audit/audit-logger', () => ({
  logAuditEvent: logAuditEventMock,
}))

vi.mock('@/lib/auth/openfga-tuple-sync', () => ({
  syncPatientTupleGraph: syncPatientTupleGraphMock,
}))

vi.mock('@/lib/auth/openfga-tuple-sync-failure', () => ({
  recordOpenFgaTupleSyncFailure: recordOpenFgaTupleSyncFailureMock,
}))

import { createPatient, getPatientClinicalSummary } from './service'

function createClinicalSummarySupabase() {
  const patientBuilder = {
    select: vi.fn(() => patientBuilder),
    eq: vi.fn(() => patientBuilder),
    single: vi.fn().mockResolvedValue({
      data: {
        id: 'patient-1',
        first_name: 'Asha',
        last_name: 'Reddy',
        blood_group: 'B+',
        allergies: ['Penicillin'],
        updated_at: '2026-03-18T09:00:00.000Z',
      },
      error: null,
    }),
  }

  const appointmentsBuilder = {
    select: vi.fn(() => appointmentsBuilder),
    eq: vi.fn(() => appointmentsBuilder),
    order: vi.fn(() => appointmentsBuilder),
    limit: vi.fn().mockResolvedValue({
      data: [
        {
          id: 'appt-1',
          scheduled_at: '2026-03-10T10:00:00.000Z',
          status: 'completed',
          reason: 'Follow-up visit',
        },
      ],
      error: null,
    }),
  }

  const documentsBuilder = {
    select: vi.fn(() => documentsBuilder),
    eq: vi.fn(() => documentsBuilder),
    order: vi.fn(() => documentsBuilder),
    limit: vi.fn().mockResolvedValue({
      data: [
        {
          id: 'doc-1',
          title: 'Blood Test Results',
          mime_type: 'application/pdf',
          created_at: '2026-03-11T10:00:00.000Z',
        },
      ],
      error: null,
    }),
  }

  return {
    from: vi.fn((table: string) => {
      switch (table) {
        case 'patients':
          return patientBuilder
        case 'appointments':
          return appointmentsBuilder
        case 'documents':
          return documentsBuilder
        default:
          throw new Error(`Unexpected table: ${table}`)
      }
    }),
  }
}

describe('getPatientClinicalSummary', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authorizeAccessMock.mockResolvedValue({ allowed: true })
    verifyPatientClinicalSummaryConsentMock.mockResolvedValue({
      valid: true,
      consent_id: 'consent-1',
    })
    logAuditEventMock.mockResolvedValue(undefined)
    syncPatientTupleGraphMock.mockResolvedValue(undefined)
    recordOpenFgaTupleSyncFailureMock.mockResolvedValue(undefined)
  })

  it('returns a self-scoped explanatory clinical summary', async () => {
    const supabase = createClinicalSummarySupabase()

    const result = await getPatientClinicalSummary(
      supabase as never,
      'tenant-1',
      'user-1',
      'patient',
      'patient-1',
      'patient-1'
    )

    expect(authorizeAccessMock).toHaveBeenCalledWith({
      action: 'patient.read',
      userId: 'user-1',
      tenantId: 'tenant-1',
      role: 'patient',
      patientId: 'patient-1',
      isPatientSelf: true,
      isAssignedProvider: false,
    })
    expect(verifyPatientClinicalSummaryConsentMock).toHaveBeenCalledWith(
      'tenant-1',
      'patient-1',
      'user-1'
    )
    expect(result.data.summary).toContain('read-only')
    expect(result.data.summary).toContain('Blood Test Results')
    expect(logAuditEventMock).toHaveBeenCalledWith(
      expect.objectContaining({
        patient_id: 'patient-1',
        consent_id: 'consent-1',
        action: 'read',
        resource_type: 'patient_clinical_summary',
      })
    )
  })

  it('blocks over-scope patient clinical reads before querying data', async () => {
    await expect(
      getPatientClinicalSummary(
        {} as never,
        'tenant-1',
        'user-1',
        'patient',
        'patient-self',
        'patient-other'
      )
    ).rejects.toThrow('FORBIDDEN:Clinical summary access is limited to your own records')

    expect(authorizeAccessMock).not.toHaveBeenCalled()
    expect(verifyPatientClinicalSummaryConsentMock).not.toHaveBeenCalled()
  })

  it('requires an active consent artifact before returning the summary', async () => {
    verifyPatientClinicalSummaryConsentMock.mockResolvedValue({ valid: false })

    await expect(
      getPatientClinicalSummary(
        {} as never,
        'tenant-1',
        'user-1',
        'patient',
        'patient-1',
        'patient-1'
      )
    ).rejects.toThrow('FORBIDDEN:Clinical summary consent required')
  })

  it('keeps audit logging non-blocking for safe self-reads', async () => {
    logAuditEventMock.mockRejectedValue(new Error('audit_down'))
    const supabase = createClinicalSummarySupabase()

    const result = await getPatientClinicalSummary(
      supabase as never,
      'tenant-1',
      'user-1',
      'patient',
      'patient-1',
      'patient-1'
    )

    expect(result.data.patient_id).toBe('patient-1')
  })

  it('records tuple sync repair work without failing patient creation', async () => {
    authorizeAccessMock.mockResolvedValue({ allowed: true })
    syncPatientTupleGraphMock.mockRejectedValueOnce(new Error('openfga_timeout'))

    const insertBuilder = {
      select: vi.fn(() => insertBuilder),
      single: vi.fn().mockResolvedValue({
        data: {
          id: 'patient-1',
          first_name: 'Asha',
          last_name: 'Reddy',
          date_of_birth: null,
          gender: 'female',
          phone: '9999999999',
          email: null,
          address: null,
          emergency_contact_name: null,
          emergency_contact_phone: null,
          blood_group: null,
          allergies: null,
          created_at: '2026-03-22T00:00:00.000Z',
          updated_at: '2026-03-22T00:00:00.000Z',
        },
        error: null,
      }),
    }

    const supabase = {
      from: vi.fn((table: string) => {
        if (table !== 'patients') {
          throw new Error(`Unexpected table: ${table}`)
        }

        return {
          insert: vi.fn(() => insertBuilder),
        }
      }),
    }

    const result = await createPatient(
      supabase as never,
      'tenant-1',
      'user-1',
      'admin',
      {
        first_name: 'Asha',
        last_name: 'Reddy',
        gender: 'female',
        phone: '9999999999',
      }
    )

    expect(result.data.id).toBe('patient-1')
    expect(recordOpenFgaTupleSyncFailureMock).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: 'user-1',
        tenantId: 'tenant-1',
        patientId: 'patient-1',
        resourceType: 'patient',
        resourceId: 'patient-1',
        syncOperation: 'patient_graph_replace',
      })
    )
  })
})
