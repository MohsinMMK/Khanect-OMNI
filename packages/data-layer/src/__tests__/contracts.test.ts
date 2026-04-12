import { describe, expect, it } from 'vitest'
import { safeParse } from 'valibot'
import {
  ScheduleEventSchema,
  ScheduleWindowInputSchema,
  parseScheduleWindowInput,
} from '../contracts/schedule.js'
import {
  TablePageInfoSchema,
  TableSortDirectionSchema,
  parseTablePageInfo,
} from '../contracts/table.js'
import {
  PatientListInputSchema,
  PatientDetailSchema,
  PatientRecordDetailSchema,
  parsePatientListInput,
} from '../contracts/patients.js'
import {
  StaffListInputSchema,
  parseStaffListInput,
} from '../contracts/staff.js'
import {
  FulfillmentQueueListInputSchema,
  parseFulfillmentQueueListInput,
} from '../contracts/fulfillment.js'
import { TenantSessionSchema, parseTenantSession } from '../contracts/tenant.js'
import {
  TaskSchema,
  TaskListResponseSchema,
  TaskStatusSchema,
  TaskPrioritySchema,
  parseTask,
} from '../contracts/tasks.js'
import {
  WardSummarySchema,
  WardsListResponseSchema,
  parseWardSummary,
} from '../contracts/wards.js'
import {
  MobileAlertSchema,
  AlertsListResponseSchema,
  AlertSeveritySchema,
  parseMobileAlert,
} from '../contracts/alerts.js'
import {
  BillingSummarySchema,
  parseBillingSummary,
} from '../contracts/billing.js'
import {
  ComplianceSummarySchema,
  parseComplianceSummary,
} from '../contracts/compliance.js'

const validTenantSession = {
  tenantId: '11111111-1111-4111-8111-111111111111',
  userId: '22222222-2222-4222-8222-222222222222',
  tenant: {
    id: '33333333-3333-4333-8333-333333333333',
    name: 'Khanect Omni',
    slug: 'khanect-omni',
  },
  profile: {
    id: '44444444-4444-4444-8444-444444444444',
    fullName: 'Dr Example',
    role: 'provider',
    isSuperAdmin: false,
  },
}

describe('tenant contracts', () => {
  it('parses a valid tenant session payload', () => {
    expect(parseTenantSession(validTenantSession)).toEqual(validTenantSession)
  })

  it('rejects invalid tenant UUID payloads', () => {
    const result = safeParse(TenantSessionSchema, {
      ...validTenantSession,
      tenantId: 'not-a-uuid',
    })

    expect(result.success).toBe(false)
  })
})

describe('schedule contracts', () => {
  it('parses a valid schedule window payload', () => {
    const payload = {
      from: '2026-03-26T09:00:00Z',
      to: '2026-03-26T17:00:00Z',
      providerId: '55555555-5555-4555-8555-555555555555',
      status: ['scheduled', 'confirmed'],
      limit: 50,
      offset: 0,
    }

    expect(parseScheduleWindowInput(payload)).toEqual(payload)
  })

  it('rejects invalid schedule date payloads', () => {
    const result = safeParse(ScheduleWindowInputSchema, {
      from: '03/26/2026 09:00',
      to: '2026-03-26T17:00:00Z',
    })

    expect(result.success).toBe(false)
  })

  it('parses schedule events with valid identifiers', () => {
    const result = safeParse(ScheduleEventSchema, {
      id: '66666666-6666-4666-8666-666666666666',
      patientId: '77777777-7777-4777-8777-777777777777',
      providerId: '88888888-8888-4888-8888-888888888888',
      scheduledAt: '2026-03-26T10:30:00Z',
      durationMinutes: 30,
      status: 'scheduled',
      reason: 'Follow-up',
    })

    expect(result.success).toBe(true)
  })
})

describe('table contracts', () => {
  it('parses shared table page info payloads', () => {
    const payload = {
      limit: 25,
      offset: 50,
      total: 100,
      hasMore: true,
    }

    expect(parseTablePageInfo(payload)).toEqual(payload)
  })

  it('rejects invalid sort directions', () => {
    const result = safeParse(TableSortDirectionSchema, 'up')

    expect(result.success).toBe(false)
  })
})

describe('table-aware list inputs', () => {
  it('parses patient list inputs with search and sorting', () => {
    const payload = {
      search: 'alice',
      sortBy: 'name',
      sortDirection: 'asc',
      limit: 25,
      offset: 0,
    }

    expect(parsePatientListInput(payload)).toEqual(payload)
  })

  it('parses staff list inputs with search and sorting', () => {
    const payload = {
      search: 'nurse',
      sortBy: 'role',
      sortDirection: 'desc',
      limit: 25,
      offset: 50,
    }

    expect(parseStaffListInput(payload)).toEqual(payload)
  })

  it('parses fulfillment queue list inputs with search and sorting', () => {
    const payload = {
      search: 'ward',
      sortBy: 'priority',
      sortDirection: 'desc',
      limit: 50,
      offset: 100,
    }

    expect(parseFulfillmentQueueListInput(payload)).toEqual(payload)
  })
})

// ---------------------------------------------------------------------------
// Task contracts (Phase 32)
// ---------------------------------------------------------------------------

const validTask = {
  id: 'task-001',
  tenant_id: '11111111-1111-4111-8111-111111111111',
  assigned_to: 'user-001',
  created_by: 'user-002',
  title: 'Check vitals',
  description: 'Measure blood pressure and temperature',
  priority: 'high' as const,
  status: 'pending' as const,
  due_at: '2026-03-28T10:00:00Z',
  completed_at: null,
  created_at: '2026-03-28T08:00:00Z',
  updated_at: '2026-03-28T08:00:00Z',
}

describe('task contracts', () => {
  it('parses a valid task', () => {
    expect(parseTask(validTask)).toMatchObject({ id: 'task-001', title: 'Check vitals' })
  })

  it('accepts all valid task statuses', () => {
    for (const status of ['pending', 'in_progress', 'completed', 'cancelled'] as const) {
      const result = safeParse(TaskStatusSchema, status)
      expect(result.success).toBe(true)
    }
  })

  it('accepts all valid task priorities', () => {
    for (const priority of ['low', 'medium', 'high', 'urgent'] as const) {
      const result = safeParse(TaskPrioritySchema, priority)
      expect(result.success).toBe(true)
    }
  })

  it('rejects invalid task status', () => {
    const result = safeParse(TaskSchema, { ...validTask, status: 'done' })
    expect(result.success).toBe(false)
  })

  it('rejects missing required task fields', () => {
    const result = safeParse(TaskSchema, { id: 'task-001' })
    expect(result.success).toBe(false)
  })

  it('parses a task list response', () => {
    const payload = {
      data: [validTask],
      total: 1,
      offset: 0,
      limit: 20,
    }
    const result = safeParse(TaskListResponseSchema, payload)
    expect(result.success).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// Ward contracts (Phase 32)
// ---------------------------------------------------------------------------

const validWard = {
  id: 'ward-001',
  name: 'General Ward A',
  beds: [
    {
      id: 'bed-001',
      bed_number: 'A01',
      status: 'occupied',
      ward_id: 'ward-001',
      patient_id: 'patient-001',
      updated_at: '2026-03-28T08:00:00Z',
    },
    {
      id: 'bed-002',
      bed_number: 'A02',
      status: 'available',
      ward_id: 'ward-001',
      patient_id: null,
    },
  ],
  occupied: 1,
  available: 1,
}

describe('ward contracts', () => {
  it('parses a valid ward summary', () => {
    expect(parseWardSummary(validWard)).toMatchObject({ id: 'ward-001', name: 'General Ward A' })
  })

  it('parses a wards list response with summary stats', () => {
    const payload = {
      data: [validWard],
      totalBeds: 2,
      occupiedBeds: 1,
      availableBeds: 1,
    }
    const result = safeParse(WardsListResponseSchema, payload)
    expect(result.success).toBe(true)
  })

  it('rejects a wards list with negative occupied count', () => {
    const result = safeParse(WardsListResponseSchema, {
      data: [],
      totalBeds: 0,
      occupiedBeds: -1,
      availableBeds: 0,
    })
    expect(result.success).toBe(false)
  })

  it('accepts bed with null patient_id', () => {
    const result = safeParse(WardsListResponseSchema, {
      data: [validWard],
      totalBeds: 2,
      occupiedBeds: 1,
      availableBeds: 1,
    })
    expect(result.success).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// Alert contracts (Phase 32) — mobile severity vocabulary
// ---------------------------------------------------------------------------

const validAlert = {
  id: 'alert-001',
  type: 'patient_deterioration',
  severity: 'high' as const,
  title: 'Patient vitals critical',
  description: 'Patient in bed A01 requires immediate attention',
  createdAt: '2026-03-28T09:30:00Z',
  entityId: 'patient-001',
  entityType: 'patient',
}

describe('alert contracts', () => {
  it('parses a valid mobile alert', () => {
    expect(parseMobileAlert(validAlert)).toMatchObject({ id: 'alert-001', severity: 'high' })
  })

  it('accepts all mobile alert severities', () => {
    for (const severity of ['low', 'medium', 'high', 'urgent'] as const) {
      const result = safeParse(AlertSeveritySchema, severity)
      expect(result.success).toBe(true)
    }
  })

  it('rejects invalid alert severity', () => {
    const result = safeParse(MobileAlertSchema, { ...validAlert, severity: 'critical' })
    expect(result.success).toBe(false)
  })

  it('rejects alerts missing required fields', () => {
    const result = safeParse(MobileAlertSchema, { id: 'alert-001' })
    expect(result.success).toBe(false)
  })

  it('parses an alerts list response', () => {
    const payload = { data: [validAlert], total: 1 }
    const result = safeParse(AlertsListResponseSchema, payload)
    expect(result.success).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// Billing summary contract (Phase 32)
// ---------------------------------------------------------------------------

const validBillingSummary = {
  patient_id: 'patient-001',
  display_name: 'Alice Smith',
  current_balance: 2500.00,
  total_invoiced: 10000.00,
  total_paid: 7500.00,
  invoices: [
    {
      id: 'inv-001',
      invoice_number: 'INV-2026-001',
      invoice_date: '2026-03-01',
      due_date: '2026-03-31',
      total_amount: 5000.00,
      amount_paid: 5000.00,
      balance_due: 0,
      status: 'paid' as const,
      currency: 'INR',
    },
  ],
  payments: [
    {
      id: 'pay-001',
      amount: 5000.00,
      method: 'upi' as const,
      payment_date: '2026-03-15',
      status: 'completed' as const,
    },
  ],
  summary: 'Account in good standing',
  disclaimer: 'Amounts are estimates',
}

describe('billing summary contracts', () => {
  it('parses a valid billing summary', () => {
    const result = parseBillingSummary(validBillingSummary)
    expect(result.patient_id).toBe('patient-001')
    expect(result.current_balance).toBe(2500)
  })

  it('rejects billing summary with invalid invoice status', () => {
    const result = safeParse(BillingSummarySchema, {
      ...validBillingSummary,
      invoices: [{ ...validBillingSummary.invoices[0], status: 'unknown' }],
    })
    expect(result.success).toBe(false)
  })

  it('rejects billing summary with invalid payment method', () => {
    const result = safeParse(BillingSummarySchema, {
      ...validBillingSummary,
      payments: [{ ...validBillingSummary.payments[0], method: 'cheque' }],
    })
    expect(result.success).toBe(false)
  })

  it('rejects billing summary with missing required fields', () => {
    const result = safeParse(BillingSummarySchema, { patient_id: 'patient-001' })
    expect(result.success).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// Compliance summary contract (Phase 32)
// ---------------------------------------------------------------------------

const validComplianceSummary = {
  patient_id: '11111111-1111-4111-8111-111111111111',
  consent: {
    patient_id: '11111111-1111-4111-8111-111111111111',
    status: 'granted' as const,
    date: '2026-03-01T10:00:00Z',
    type: 'treatment',
    version: '1.0',
    purpose: 'treatment',
  },
  dpdp: {
    retention_compliant: true,
    access_logs_available: true,
    last_audit_date: '2026-03-15T00:00:00Z',
    findings: [],
    overall_status: 'compliant' as const,
  },
  abdm: {
    health_id_linked: true,
    health_id: '91-1234-5678-9012',
    linkage_date: '2026-01-15T00:00:00Z',
    fhir_compliant: true,
    consent_manager_status: 'active' as const,
  },
  generated_at: '2026-03-28T09:00:00Z',
}

describe('compliance summary contracts', () => {
  it('parses a valid compliance summary', () => {
    const result = parseComplianceSummary(validComplianceSummary)
    expect(result.patient_id).toBe('11111111-1111-4111-8111-111111111111')
    expect(result.dpdp.overall_status).toBe('compliant')
  })

  it('rejects invalid consent status', () => {
    const result = safeParse(ComplianceSummarySchema, {
      ...validComplianceSummary,
      consent: { ...validComplianceSummary.consent, status: 'unknown' },
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid DPDP overall_status', () => {
    const result = safeParse(ComplianceSummarySchema, {
      ...validComplianceSummary,
      dpdp: { ...validComplianceSummary.dpdp, overall_status: 'ok' },
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid ABDM consent_manager_status', () => {
    const result = safeParse(ComplianceSummarySchema, {
      ...validComplianceSummary,
      abdm: { ...validComplianceSummary.abdm, consent_manager_status: 'running' },
    })
    expect(result.success).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// Extended PatientDetailSchema (Phase 32 mobile chart fields)
// ---------------------------------------------------------------------------

describe('extended patient detail contracts', () => {
  it('parses a patient detail with mobile chart fields', () => {
    const payload = {
      id: '11111111-1111-4111-8111-111111111111',
      first_name: 'Alice',
      last_name: 'Smith',
      created_at: '2026-03-01T00:00:00Z',
      blood_group: 'O+',
      allergies: 'Penicillin',
      emergency_contact_name: 'Bob Smith',
      emergency_contact_phone: '+91-9876543210',
      appointments: [
        { id: 'appt-001', scheduled_at: '2026-03-20T10:00:00Z', status: 'completed', reason: 'Checkup', notes: null },
      ],
      tasks: [
        { id: 'task-001', title: 'Draw blood', status: 'pending', priority: 'high', due_at: null },
      ],
      currentBed: { id: 'bed-001', bed_number: 'A01', ward_id: 'ward-001', status: 'occupied' },
    }
    const result = safeParse(PatientDetailSchema, payload)
    expect(result.success).toBe(true)
  })

  it('parses a patient detail with null mobile fields (minimal shape)', () => {
    const payload = {
      id: '22222222-2222-4222-8222-222222222222',
      first_name: 'Bob',
      last_name: 'Jones',
      created_at: '2026-03-01T00:00:00Z',
    }
    const result = safeParse(PatientDetailSchema, payload)
    expect(result.success).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// Full Patient Record DetailSchema
// ---------------------------------------------------------------------------

describe('patient record detail contracts', () => {
  it('parses a full patient record with normalized clinical modules', () => {
    const payload = {
      patient: {
        id: '33333333-3333-4333-8333-333333333333',
        first_name: 'Neha',
        last_name: 'Rao',
        created_at: '2026-04-12T08:00:00Z',
        phone: '+919876543210',
        blood_group: 'B+',
        allergies: 'Penicillin',
        appointments: [],
        tasks: [],
      },
      appointments: [
        {
          id: 'appt-001',
          scheduled_at: '2026-04-11T10:30:00Z',
          status: 'completed',
          reason: 'Follow up',
          notes: 'Stable',
        },
      ],
      documents: [
        {
          id: '44444444-4444-4444-8444-444444444444',
          name: 'CBC report.pdf',
          type: 'lab_report',
          patientId: '33333333-3333-4333-8333-333333333333',
          uploadedBy: 'Lab',
          createdAt: '2026-04-11T11:00:00Z',
          sizeBytes: 2048,
        },
      ],
      tasks: [
        {
          id: 'task-001',
          title: 'Review vitals',
          status: 'pending',
          priority: 'high',
          due_at: '2026-04-12T12:00:00Z',
        },
      ],
      vitals: [
        {
          id: '55555555-5555-4555-8555-555555555555',
          recordedAt: '2026-04-12T07:45:00Z',
          temperatureC: 37.2,
          pulseBpm: 82,
          systolicBp: 120,
          diastolicBp: 78,
          oxygenSaturationPct: 98,
          respiratoryRateBpm: 16,
          notes: null,
        },
      ],
      labResults: [
        {
          id: '66666666-6666-4666-8666-666666666666',
          resultedAt: '2026-04-11T09:30:00Z',
          testName: 'CBC',
          status: 'final',
          resultValue: 'Normal',
          referenceRange: null,
          unit: null,
          interpretation: 'normal',
          notes: null,
        },
      ],
      diagnoses: [
        {
          id: '77777777-7777-4777-8777-777777777777',
          recordedAt: '2026-04-10T09:00:00Z',
          code: '5A11',
          system: 'ICD-11',
          label: 'Dental caries',
          status: 'active',
          notes: null,
        },
      ],
      imagingStudies: [
        {
          id: '88888888-8888-4888-8888-888888888888',
          performedAt: '2026-04-10T10:00:00Z',
          modality: 'X-ray',
          title: 'Panoramic dental X-ray',
          status: 'available',
          reportSummary: 'No acute findings',
          documentId: null,
        },
      ],
      clinicalNotes: [
        {
          id: '99999999-9999-4999-8999-999999999999',
          recordedAt: '2026-04-10T10:30:00Z',
          authorName: 'Dr. Iyer',
          noteType: 'progress',
          title: 'Progress note',
          body: 'Reviewed symptoms and care plan.',
        },
      ],
      abdm: {
        linked: true,
        abhaNumber: '12345678901234',
        abhaAddress: 'neha@abdm',
        kycStatus: 'VERIFIED',
        consentStatus: 'GRANTED',
      },
      warnings: [],
    }

    const result = safeParse(PatientRecordDetailSchema, payload)
    expect(result.success).toBe(true)
  })

  it('parses a patient record with empty optional modules and warnings', () => {
    const payload = {
      patient: {
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        first_name: 'Arun',
        last_name: 'Mehta',
        created_at: '2026-04-12T08:00:00Z',
      },
      appointments: [],
      documents: [],
      tasks: [],
      vitals: [],
      labResults: [],
      diagnoses: [],
      imagingStudies: [],
      clinicalNotes: [],
      abdm: { linked: false },
      warnings: ['clinical notes unavailable'],
    }

    const result = safeParse(PatientRecordDetailSchema, payload)
    expect(result.success).toBe(true)
  })
})
