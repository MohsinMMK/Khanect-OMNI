/**
 * Unit tests for createMobileRuntime — Phase 32-02
 *
 * Proves that:
 * - mobile patient/staff shape mapping returns the shared contract shape
 * - billing/compliance summary methods resolve correctly when wired
 * - tasks/wards/alerts methods resolve correctly when wired
 * - unsupported namespaces still return the expected stubbed values
 */

import { describe, it, expect, vi } from 'vite-plus/test'
import { createMobileRuntime, type MobileRuntimeDeps } from '../runtime/create-mobile-runtime.js'

// Minimal mock auth that returns a valid user
function makeAuth(overrides?: Partial<{ id: string; role: string; tenantName: string; tenantSlug: string }>) {
  const id = overrides?.id ?? '11111111-1111-1111-1111-111111111111'
  const role = overrides?.role ?? 'staff'
  const tenantName = overrides?.tenantName ?? 'Test Hospital'
  const tenantSlug = overrides?.tenantSlug ?? 'test-hospital'
  return {
    getUser: vi.fn().mockResolvedValue({
      data: {
        user: {
          id,
          user_metadata: { role, tenant_name: tenantName, tenant_slug: tenantSlug },
        },
      },
    }),
  }
}

function makeGetTenantId(id = '22222222-2222-2222-2222-222222222222') {
  return vi.fn().mockResolvedValue(id)
}

const TENANT_ID = '22222222-2222-2222-2222-222222222222'
const USER_ID = '11111111-1111-1111-1111-111111111111'

// ---------- helpers for optional wired deps ----------

const mockListPatients = vi.fn().mockResolvedValue({
  data: [
    {
      id: '33333333-3333-3333-3333-333333333333',
      first_name: 'Ananya',
      last_name: 'Sharma',
      date_of_birth: '1990-01-01',
      phone: '+919876543210',
      blood_group: 'O+',
      allergies: null,
      created_at: '2024-01-01T00:00:00Z',
    },
  ],
  total: 1,
  offset: 0,
  limit: 20,
})

const mockGetPatientById = vi.fn().mockResolvedValue({
  data: {
    id: '33333333-3333-3333-3333-333333333333',
    tenant_id: TENANT_ID,
    first_name: 'Ananya',
    last_name: 'Sharma',
    date_of_birth: '1990-01-01',
    phone: '+919876543210',
    email: null,
    address: null,
    emergency_contact_name: null,
    emergency_contact_phone: null,
    blood_group: 'O+',
    allergies: null,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    appointments: [],
    tasks: [],
    currentBed: null,
  },
})

const mockGetBillingSummary = vi.fn().mockResolvedValue({
  data: {
    patient_id: '33333333-3333-3333-3333-333333333333',
    display_name: 'Ananya Sharma',
    current_balance: 5000,
    total_invoiced: 10000,
    total_paid: 5000,
    invoices: [],
    payments: [],
    summary: 'Good standing',
    disclaimer: 'For informational purposes only',
  },
})

const mockGetComplianceSummary = vi.fn().mockResolvedValue({
  data: {
    patient_id: '33333333-3333-3333-3333-333333333333',
    consent: {
      patient_id: '33333333-3333-3333-3333-333333333333',
      status: 'granted',
      date: undefined,
      type: undefined,
      version: undefined,
      purpose: undefined,
    },
    dpdp: {
      retention_compliant: true,
      access_logs_available: true,
      last_audit_date: undefined,
      findings: [],
      overall_status: 'compliant',
    },
    abdm: {
      health_id_linked: false,
      health_id: undefined,
      linkage_date: undefined,
      fhir_compliant: false,
      consent_manager_status: 'inactive',
    },
    generated_at: '2024-01-01T00:00:00Z',
  },
})

const mockListTasks = vi.fn().mockResolvedValue({
  data: [
    {
      id: '44444444-4444-4444-4444-444444444444',
      tenant_id: TENANT_ID,
      assigned_to: USER_ID,
      created_by: USER_ID,
      title: 'Check vitals',
      description: null,
      priority: 'high',
      status: 'pending',
      due_at: null,
      completed_at: null,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
    },
  ],
  total: 1,
  offset: 0,
  limit: 20,
})

const mockListWards = vi.fn().mockResolvedValue({
  data: [
    {
      id: '55555555-5555-5555-5555-555555555555',
      name: 'General Ward A',
      beds: [
        {
          id: '66666666-6666-6666-6666-666666666666',
          bed_number: 'A-01',
          status: 'occupied',
          ward_id: '55555555-5555-5555-5555-555555555555',
          patient_id: '33333333-3333-3333-3333-333333333333',
          updated_at: '2024-01-01T00:00:00Z',
        },
      ],
      occupied: 1,
      available: 9,
    },
  ],
  totalBeds: 10,
  occupiedBeds: 1,
  availableBeds: 9,
})

const mockListAlerts = vi.fn().mockResolvedValue({
  data: [
    {
      id: '77777777-7777-7777-7777-777777777777',
      type: 'patient_deterioration',
      severity: 'high',
      title: 'Patient needs attention',
      description: 'Vitals below threshold',
      createdAt: '2024-01-01T00:00:00Z',
      entityId: '33333333-3333-3333-3333-333333333333',
      entityType: 'patient',
    },
  ],
  total: 1,
})

const mockRecordVital = vi.fn().mockResolvedValue({
  data: {
    id: '88888888-8888-8888-8888-888888888888',
    recorded_at: '2024-01-01T00:00:00Z',
    temperature_c: 37.2,
    pulse_bpm: 72,
    oxygen_saturation_pct: 99,
    notes: null,
  },
})

const mockUpdateTask = vi.fn().mockResolvedValue({
  data: {
    id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    tenant_id: TENANT_ID,
    assigned_to: USER_ID,
    created_by: USER_ID,
    title: 'Check vitals',
    description: null,
    priority: 'high',
    status: 'in_progress',
    due_at: null,
    completed_at: null,
    completed_by: null,
    claimed_by: USER_ID,
    claimed_at: '2024-01-01T00:00:00Z',
    lock_version: 2,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
})

const mockMarkMedicationAdministered = vi.fn().mockResolvedValue({
  data: {
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    prescribed_at: '2024-01-01T00:00:00Z',
    name: 'Paracetamol',
    generic_name: null,
    dosage: '500mg',
    frequency: 'twice daily',
    route: null,
    duration_days: 7,
    status: 'administered',
    instructions: null,
    prescriber_name: null,
  },
})

const mockAddClinicalNote = vi.fn().mockResolvedValue({
  data: {
    id: '99999999-9999-9999-9999-999999999999',
    recorded_at: '2024-01-01T00:00:00Z',
    note_type: 'progress',
    title: 'Note title',
    body: 'Note body',
    author_id: null,
    author_name: null,
  },
})

const mockUpdateClinicalNote = vi.fn().mockResolvedValue({
  data: {
    id: '99999999-9999-9999-9999-999999999999',
    recorded_at: '2024-01-01T00:00:00Z',
    note_type: 'progress',
    title: 'Updated title',
    body: 'Updated body',
    author_id: null,
    author_name: null,
  },
})

const mockListDiagnoses = vi.fn().mockResolvedValue({
  data: [
    {
      id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      recorded_at: '2024-01-01T00:00:00Z',
      code: 'A00',
      system: 'ICD-10',
      label: 'Cholera',
      status: 'active',
      notes: null,
    },
  ],
})

const mockListMedications = vi.fn().mockResolvedValue({
  data: [
    {
      id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
      prescribed_at: '2024-01-01T00:00:00Z',
      name: 'Paracetamol',
      generic_name: null,
      dosage: '500mg',
      frequency: 'twice daily',
      route: null,
      duration_days: 7,
      status: 'active',
      instructions: null,
      prescriber_name: null,
    },
  ],
})

const mockListEvents = vi.fn().mockResolvedValue({ data: [] })
const mockSetEventStatus = vi.fn().mockResolvedValue({ data: { id: 'evt-1', scheduled_at: '2024-01-01T10:00:00Z' } })

function makeBaseDeps(overrides: Partial<MobileRuntimeDeps> = {}): MobileRuntimeDeps {
  return {
    auth: makeAuth(),
    getTenantId: makeGetTenantId(),
    defaultRole: 'staff',
    listEvents: mockListEvents,
    setEventStatus: mockSetEventStatus,
    ...overrides,
  }
}

// ----------------------------------------------------------------
describe('createMobileRuntime', () => {

  // ---------- tenant ----------
  describe('tenant.getSession', () => {
    it('returns a TenantSession from auth + tenant resolver', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const session = await runtime.tenant.getSession()
      expect(session).not.toBeNull()
      expect(session!.userId).toBe(USER_ID)
      expect(session!.tenantId).toBe(TENANT_ID)
      expect(session!.profile.role).toBe('staff')
    })

    it('returns null when auth returns no user', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({
        auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) },
      }))
      const session = await runtime.tenant.getSession()
      expect(session).toBeNull()
    })

    it('returns null when getTenantId resolves to null', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({
        getTenantId: vi.fn().mockResolvedValue(null),
      }))
      const session = await runtime.tenant.getSession()
      expect(session).toBeNull()
    })
  })

  // ---------- patients ----------
  describe('patients (wired)', () => {
    it('list maps tRPC response to PatientListResult when listPatients is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ listPatients: mockListPatients }))
      const result = await runtime.patients.list()
      expect(result.patients).toHaveLength(1)
      expect(result.patients[0].first_name).toBe('Ananya')
      expect(result.patients[0].id).toBe('33333333-3333-3333-3333-333333333333')
    })

    it('getById maps tRPC response to PatientDetail when getPatientById is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ getPatientById: mockGetPatientById }))
      const detail = await runtime.patients.getById('33333333-3333-3333-3333-333333333333')
      expect(detail.first_name).toBe('Ananya')
      expect(detail.id).toBe('33333333-3333-3333-3333-333333333333')
    })

    it('list returns empty stub when listPatients is not provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const result = await runtime.patients.list()
      expect(result.patients).toHaveLength(0)
    })

    it('getById returns minimal stub when getPatientById is not provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const detail = await runtime.patients.getById('33333333-3333-3333-3333-333333333333')
      expect(detail.id).toBe('33333333-3333-3333-3333-333333333333')
    })
  })

  // ---------- billing ----------
  describe('billing.summary (wired)', () => {
    it('returns BillingSummary when getBillingSummary is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ getBillingSummary: mockGetBillingSummary }))
      const summary = await runtime.billing.summary('33333333-3333-3333-3333-333333333333')
      expect(summary.patient_id).toBe('33333333-3333-3333-3333-333333333333')
      expect(summary.current_balance).toBe(5000)
      expect(summary.invoices).toHaveLength(0)
    })

    it('returns stub zero-balance summary when getBillingSummary is not provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const summary = await runtime.billing.summary('33333333-3333-3333-3333-333333333333')
      expect(summary.current_balance).toBe(0)
      expect(summary.invoices).toHaveLength(0)
    })
  })

  // ---------- compliance ----------
  describe('compliance.summary (wired)', () => {
    it('returns ComplianceSummary when getComplianceSummary is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ getComplianceSummary: mockGetComplianceSummary }))
      const summary = await runtime.compliance.summary('33333333-3333-3333-3333-333333333333')
      expect(summary.patient_id).toBe('33333333-3333-3333-3333-333333333333')
      expect(summary.consent.status).toBe('granted')
      expect(summary.dpdp.overall_status).toBe('compliant')
      expect(summary.abdm.health_id_linked).toBe(false)
    })

    it('throws stub error when getComplianceSummary is not provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      await expect(runtime.compliance.summary('33333333-3333-3333-3333-333333333333')).rejects.toThrow()
    })
  })

  // ---------- tasks ----------
  describe('tasks.list (wired)', () => {
    it('returns TaskListResponse when listTasks is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ listTasks: mockListTasks }))
      const result = await runtime.tasks.list()
      expect(result.data).toHaveLength(1)
      expect(result.data[0].title).toBe('Check vitals')
      expect(result.total).toBe(1)
    })

    it('returns empty stub when listTasks is not provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const result = await runtime.tasks.list()
      expect(result.data).toHaveLength(0)
      expect(result.total).toBe(0)
    })
  })

  // ---------- wards ----------
  describe('wards.list (wired)', () => {
    it('returns WardsListResponse when listWards is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ listWards: mockListWards }))
      const result = await runtime.wards.list()
      expect(result.data).toHaveLength(1)
      expect(result.data[0].name).toBe('General Ward A')
      expect(result.totalBeds).toBe(10)
    })

    it('returns empty stub when listWards is not provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const result = await runtime.wards.list()
      expect(result.data).toHaveLength(0)
      expect(result.totalBeds).toBe(0)
    })
  })

  // ---------- alerts ----------
  describe('alerts.list (wired)', () => {
    it('returns AlertsListResponse when listAlerts is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ listAlerts: mockListAlerts }))
      const result = await runtime.alerts.list()
      expect(result.data).toHaveLength(1)
      expect(result.data[0].title).toBe('Patient needs attention')
      expect(result.total).toBe(1)
    })

    it('returns empty stub when listAlerts is not provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const result = await runtime.alerts.list()
      expect(result.data).toHaveLength(0)
      expect(result.total).toBe(0)
    })
  })

  // ---------- clinical workspace ----------
  describe('patients clinical methods (wired)', () => {
    it('recordVital maps tRPC response to PatientVital when recordVital is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ recordVital: mockRecordVital }))
      const vital = await runtime.patients.recordVital({
        patientId: '33333333-3333-3333-3333-333333333333',
        temperatureC: 37.2,
        pulseBpm: 72,
        cvp: 8,
      })
      expect(vital.id).toBe('88888888-8888-8888-8888-888888888888')
      expect(vital.temperatureC).toBe(37.2)
      expect(vital.pulseBpm).toBe(72)
      expect(mockRecordVital).toHaveBeenCalledWith(expect.objectContaining({
        patient_id: '33333333-3333-3333-3333-333333333333',
        temperature_c: 37.2,
        pulse_bpm: 72,
        cvp: 8,
      }))
    })

    it('markMedicationAdministered maps tRPC response when markMedicationAdministered is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ markMedicationAdministered: mockMarkMedicationAdministered }))
      const medication = await runtime.patients.markMedicationAdministered({
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        patientId: '33333333-3333-3333-3333-333333333333',
      })
      expect(medication.status).toBe('administered')
      expect(medication.name).toBe('Paracetamol')
    })

    it('recordVital throws when recordVital dep is not provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      await expect(runtime.patients.recordVital({ patientId: '33333333-3333-3333-3333-333333333333' })).rejects.toThrow()
    })

    it('addClinicalNote maps tRPC response to PatientClinicalNote when addClinicalNote is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ addClinicalNote: mockAddClinicalNote }))
      const note = await runtime.patients.addClinicalNote({ patientId: '33333333-3333-3333-3333-333333333333', noteType: 'progress', title: 'Note title', body: 'Note body' })
      expect(note.id).toBe('99999999-9999-9999-9999-999999999999')
      expect(note.title).toBe('Note title')
      expect(note.body).toBe('Note body')
    })

    it('updateClinicalNote maps tRPC response to PatientClinicalNote when updateClinicalNote is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ updateClinicalNote: mockUpdateClinicalNote }))
      const note = await runtime.patients.updateClinicalNote({ id: '99999999-9999-9999-9999-999999999999', patientId: '33333333-3333-3333-3333-333333333333', title: 'Updated title', body: 'Updated body' })
      expect(note.title).toBe('Updated title')
      expect(note.body).toBe('Updated body')
    })

    it('listDiagnoses maps tRPC response to PatientDiagnosis array when listDiagnoses is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ listDiagnoses: mockListDiagnoses }))
      const result = await runtime.patients.getRecord('33333333-3333-3333-3333-333333333333')
      expect(result.diagnoses).toHaveLength(1)
      expect(result.diagnoses[0].label).toBe('Cholera')
      expect(result.diagnoses[0].code).toBe('A00')
    })

    it('listMedications maps tRPC response to medications list when listMedications is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ listMedications: mockListMedications }))
      const result = await runtime.patients.listMedications('33333333-3333-3333-3333-333333333333')
      expect(result.medications).toHaveLength(1)
      expect(result.medications[0].name).toBe('Paracetamol')
      expect(result.medications[0].dosage).toBe('500mg')
    })

    it('getRecord includes diagnoses and medications when deps are provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ getPatientById: mockGetPatientById, listDiagnoses: mockListDiagnoses, listMedications: mockListMedications }))
      const record = await runtime.patients.getRecord('33333333-3333-3333-3333-333333333333')
      expect(record.diagnoses).toHaveLength(1)
      expect(record.medications).toHaveLength(1)
    })
  })

  describe('tasks.update (wired)', () => {
    it('returns updated task when updateTask dep is provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps({ updateTask: mockUpdateTask }))
      const task = await runtime.tasks.update({
        id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
        status: 'in_progress',
        lockVersion: 1,
      })
      expect(task.status).toBe('in_progress')
      expect(task.lock_version).toBe(2)
    })

    it('throws when updateTask dep is not provided', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      await expect(runtime.tasks.update({
        id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
        status: 'completed',
      })).rejects.toThrow()
    })
  })

  // ---------- unsupported stubs ----------
  describe('unsupported namespace stubs', () => {
    it('staff.list returns empty stub (no mobile backend)', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const result = await runtime.staff.list()
      expect(result.staff).toHaveLength(0)
    })

    it('ai.query throws expected error', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      await expect(runtime.ai.query({ prompt: 'test', context: {} })).rejects.toThrow()
    })

    it('statistics.getOverview returns zero counts', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const stats = await runtime.statistics.getOverview()
      expect(stats.patientCount).toBe(0)
    })

    it('fulfillment.getBoard returns empty board', async () => {
      const runtime = createMobileRuntime(makeBaseDeps())
      const board = await runtime.fulfillment.getBoard('tenant-1')
      expect(board.stats.queue_count).toBe(0)
    })
  })
})
