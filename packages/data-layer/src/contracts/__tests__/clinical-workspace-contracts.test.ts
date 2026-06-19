/**
 * Tests for clinical workspace mutation Valibot schemas in @khanect/data-layer.
 *
 * Covers: CreatePatientVitalInputSchema, CreatePatientClinicalNoteInputSchema,
 * CreatePatientDiagnosisInputSchema, CreatePatientMedicationInputSchema,
 * UpdatePatientDiagnosisInputSchema, PatientMedicationsListResultSchema.
 */

import { describe, it, expect } from 'vite-plus/test'
import * as v from 'valibot'
import {
  CreatePatientVitalInputSchema,
  CreatePatientClinicalNoteInputSchema,
  CreatePatientDiagnosisInputSchema,
  CreatePatientMedicationInputSchema,
  UpdatePatientDiagnosisInputSchema,
  PatientMedicationsListResultSchema,
  MarkMedicationAdministeredInputSchema,
} from '../patients.js'

const VALID_UUID = '11111111-1111-4111-8111-111111111111'
const VALID_UUID_2 = '22222222-2222-4222-8222-222222222222'

// ─── Vitals ──────────────────────────────────────────────────────────────────

describe('CreatePatientVitalInputSchema', () => {
  it('accepts patientId alone (all other fields optional)', () => {
    const result = v.safeParse(CreatePatientVitalInputSchema, { patientId: VALID_UUID })
    expect(result.success).toBe(true)
  })

  it('accepts a full set of numeric values', () => {
    const result = v.safeParse(CreatePatientVitalInputSchema, {
      patientId: VALID_UUID,
      temperatureC: 37.2,
      pulseBpm: 82,
      systolicBp: 130,
      diastolicBp: 85,
      oxygenSaturationPct: 98,
      respiratoryRateBpm: 16,
      notes: 'Stable',
    })
    expect(result.success).toBe(true)
    expect(result.output?.pulseBpm).toBe(82)
  })

  it('rejects a non-UUID patientId', () => {
    const result = v.safeParse(CreatePatientVitalInputSchema, { patientId: 'not-a-uuid' })
    expect(result.success).toBe(false)
  })

  it('accepts ICU vital fields', () => {
    const result = v.safeParse(CreatePatientVitalInputSchema, {
      patientId: VALID_UUID,
      cvp: 8,
      fio2: 40,
      peep: 5,
      gcsTotal: 15,
      admissionId: VALID_UUID_2,
      source: 'manual',
    })
    expect(result.success).toBe(true)
  })
})

describe('MarkMedicationAdministeredInputSchema', () => {
  it('accepts medication and patient ids', () => {
    const result = v.safeParse(MarkMedicationAdministeredInputSchema, {
      id: VALID_UUID,
      patientId: VALID_UUID_2,
    })
    expect(result.success).toBe(true)
  })
})

// ─── Clinical Notes ───────────────────────────────────────────────────────────

describe('CreatePatientClinicalNoteInputSchema', () => {
  it('accepts valid progress note', () => {
    const result = v.safeParse(CreatePatientClinicalNoteInputSchema, {
      patientId: VALID_UUID,
      noteType: 'progress',
      title: 'Follow-up',
      body: 'Patient is stable.',
    })
    expect(result.success).toBe(true)
  })

  it('accepts all valid noteType values', () => {
    for (const noteType of ['progress', 'assessment', 'plan', 'consult', 'discharge'] as const) {
      const result = v.safeParse(CreatePatientClinicalNoteInputSchema, {
        patientId: VALID_UUID,
        noteType,
        title: 'Test note',
        body: 'Body text.',
      })
      expect(result.success, `expected success for noteType=${noteType}`).toBe(true)
    }
  })

  it('rejects an invalid noteType', () => {
    const result = v.safeParse(CreatePatientClinicalNoteInputSchema, {
      patientId: VALID_UUID,
      noteType: 'invalid_type',
      title: 'Test',
      body: 'Body.',
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty title', () => {
    const result = v.safeParse(CreatePatientClinicalNoteInputSchema, {
      patientId: VALID_UUID,
      noteType: 'progress',
      title: '',
      body: 'Body.',
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty body', () => {
    const result = v.safeParse(CreatePatientClinicalNoteInputSchema, {
      patientId: VALID_UUID,
      noteType: 'progress',
      title: 'Title',
      body: '',
    })
    expect(result.success).toBe(false)
  })
})

// ─── Diagnoses ────────────────────────────────────────────────────────────────

describe('CreatePatientDiagnosisInputSchema', () => {
  it('accepts minimal valid input (label + patientId)', () => {
    const result = v.safeParse(CreatePatientDiagnosisInputSchema, {
      patientId: VALID_UUID,
      label: 'Hypertension',
    })
    expect(result.success).toBe(true)
  })

  it('accepts full input with code, system, and status', () => {
    const result = v.safeParse(CreatePatientDiagnosisInputSchema, {
      patientId: VALID_UUID,
      label: 'Type 2 Diabetes',
      code: 'E11',
      system: 'ICD-10',
      status: 'active',
      notes: 'Newly diagnosed',
    })
    expect(result.success).toBe(true)
    expect(result.output?.system).toBe('ICD-10')
  })

  it('rejects invalid coding system', () => {
    const result = v.safeParse(CreatePatientDiagnosisInputSchema, {
      patientId: VALID_UUID,
      label: 'HTN',
      system: 'INVALID_SYSTEM',
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty label', () => {
    const result = v.safeParse(CreatePatientDiagnosisInputSchema, {
      patientId: VALID_UUID,
      label: '',
    })
    expect(result.success).toBe(false)
  })
})

// ─── Medications ─────────────────────────────────────────────────────────────

describe('CreatePatientMedicationInputSchema', () => {
  it('accepts minimal valid input (name + patientId)', () => {
    const result = v.safeParse(CreatePatientMedicationInputSchema, {
      patientId: VALID_UUID,
      name: 'Metformin',
    })
    expect(result.success).toBe(true)
  })

  it('accepts full medication input', () => {
    const result = v.safeParse(CreatePatientMedicationInputSchema, {
      patientId: VALID_UUID,
      name: 'Amlodipine',
      dosage: '5mg',
      frequency: 'Once daily',
      route: 'Oral',
      durationDays: 30,
      instructions: 'Take with water',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid route', () => {
    const result = v.safeParse(CreatePatientMedicationInputSchema, {
      patientId: VALID_UUID,
      name: 'Test Drug',
      route: 'Invalid Route',
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty medication name', () => {
    const result = v.safeParse(CreatePatientMedicationInputSchema, {
      patientId: VALID_UUID,
      name: '',
    })
    expect(result.success).toBe(false)
  })
})

// ─── Update Diagnosis ─────────────────────────────────────────────────────────

describe('UpdatePatientDiagnosisInputSchema', () => {
  it('accepts a valid status update', () => {
    const result = v.safeParse(UpdatePatientDiagnosisInputSchema, {
      id: VALID_UUID,
      patientId: VALID_UUID_2,
      status: 'resolved',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid status', () => {
    const result = v.safeParse(UpdatePatientDiagnosisInputSchema, {
      id: VALID_UUID,
      patientId: VALID_UUID_2,
      status: 'unknown_status',
    })
    expect(result.success).toBe(false)
  })

  it('rejects non-UUID id', () => {
    const result = v.safeParse(UpdatePatientDiagnosisInputSchema, {
      id: 'not-uuid',
      patientId: VALID_UUID_2,
      status: 'resolved',
    })
    expect(result.success).toBe(false)
  })
})

// ─── Medications List Result ──────────────────────────────────────────────────

describe('PatientMedicationsListResultSchema', () => {
  it('accepts empty medications array', () => {
    const result = v.safeParse(PatientMedicationsListResultSchema, { medications: [] })
    expect(result.success).toBe(true)
  })

  it('accepts medications array with valid entries', () => {
    const result = v.safeParse(PatientMedicationsListResultSchema, {
      medications: [
        {
          id: VALID_UUID,
          prescribedAt: '2026-04-01T10:00:00Z',
          name: 'Metformin',
          genericName: null,
          dosage: '500mg',
          frequency: 'Twice daily',
          route: null,
          durationDays: null,
          status: 'active',
          instructions: null,
          prescriberName: 'Dr. Mehta',
        },
      ],
      warning: undefined,
    })
    expect(result.success).toBe(true)
    expect(result.output?.medications).toHaveLength(1)
  })

  it('accepts optional warning field', () => {
    const result = v.safeParse(PatientMedicationsListResultSchema, {
      medications: [],
      warning: 'Partial data returned',
    })
    expect(result.success).toBe(true)
    expect(result.output?.warning).toBe('Partial data returned')
  })
})
