/**
 * Tests for mutation Valibot schemas in @khanect/data-layer contracts.
 *
 * Verifies CreatePatientInputSchema, UpdatePatientInputSchema, and
 * UpdateProfileInputSchema validation rules.
 */

import { describe, it, expect } from 'vite-plus/test'
import * as v from 'valibot'
import {
  CreatePatientInputSchema,
  UpdatePatientInputSchema,
} from '../patients.js'
import { UpdateProfileInputSchema, UpdateReminderSettingsInputSchema } from '../tenant.js'

const VALID_UUID = '11111111-1111-4111-8111-111111111111'

describe('CreatePatientInputSchema', () => {
  // Test 1: accepts valid {first_name, last_name}
  it('accepts valid first_name and last_name', () => {
    const result = v.safeParse(CreatePatientInputSchema, {
      first_name: 'Jane',
      last_name: 'Doe',
    })
    expect(result.success).toBe(true)
    expect(result.output).toMatchObject({ first_name: 'Jane', last_name: 'Doe' })
  })

  // Test 2: rejects empty first_name with "First name is required"
  it('rejects empty first_name with "First name is required"', () => {
    const result = v.safeParse(CreatePatientInputSchema, {
      first_name: '',
      last_name: 'Doe',
    })
    expect(result.success).toBe(false)
    expect(result.issues?.some((i) => i.message === 'First name is required')).toBe(true)
  })

  // Test 3: validates optional email format
  it('rejects invalid email when email is provided', () => {
    const result = v.safeParse(CreatePatientInputSchema, {
      first_name: 'Jane',
      last_name: 'Doe',
      email: 'bad',
    })
    expect(result.success).toBe(false)
    expect(result.issues?.some((i) => i.message === 'Enter a valid email')).toBe(true)
  })

  it('accepts valid email when email is provided', () => {
    const result = v.safeParse(CreatePatientInputSchema, {
      first_name: 'Jane',
      last_name: 'Doe',
      email: 'jane@example.com',
    })
    expect(result.success).toBe(true)
  })

  it('accepts all optional fields when provided', () => {
    const result = v.safeParse(CreatePatientInputSchema, {
      first_name: 'Jane',
      last_name: 'Doe',
      date_of_birth: '1990-01-15',
      gender: 'female',
      phone: '9876543210',
      email: 'jane@example.com',
      abha_id: 'ABHA123',
      address: '123 Main St',
      emergency_contact: 'John Doe: 9876543211',
    })
    expect(result.success).toBe(true)
  })
})

describe('UpdatePatientInputSchema', () => {
  // Test 4: requires id (UUID) and accepts all CreatePatient fields
  it('accepts valid id and first_name', () => {
    const result = v.safeParse(UpdatePatientInputSchema, {
      id: VALID_UUID,
      first_name: 'Jane',
    })
    expect(result.success).toBe(true)
  })

  // Test 5: fails UUID validation for invalid id
  it('rejects non-UUID id', () => {
    const result = v.safeParse(UpdatePatientInputSchema, {
      id: 'not-uuid',
    })
    expect(result.success).toBe(false)
  })

  it('requires id field', () => {
    const result = v.safeParse(UpdatePatientInputSchema, {
      first_name: 'Jane',
    })
    expect(result.success).toBe(false)
  })
})

describe('UpdateProfileInputSchema', () => {
  // Test 5: accepts valid {fullName}
  it('accepts valid fullName', () => {
    const result = v.safeParse(UpdateProfileInputSchema, {
      fullName: 'Dr. Smith',
    })
    expect(result.success).toBe(true)
    expect(result.output).toMatchObject({ fullName: 'Dr. Smith' })
  })

  // Test 6: rejects fullName shorter than 1 character
  it('rejects empty fullName with "Name is required"', () => {
    const result = v.safeParse(UpdateProfileInputSchema, {
      fullName: '',
    })
    expect(result.success).toBe(false)
    expect(result.issues?.some((i) => i.message === 'Name is required')).toBe(true)
  })

  it('accepts fullName with optional avatarUrl', () => {
    const result = v.safeParse(UpdateProfileInputSchema, {
      fullName: 'Dr. Smith',
      avatarUrl: 'https://example.com/avatar.png',
    })
    expect(result.success).toBe(true)
    expect(result.output).toMatchObject({ fullName: 'Dr. Smith', avatarUrl: 'https://example.com/avatar.png' })
  })

  it('rejects avatarUrl over 2048 chars', () => {
    const result = v.safeParse(UpdateProfileInputSchema, {
      fullName: 'Dr. Smith',
      avatarUrl: 'https://example.com/' + 'a'.repeat(2048),
    })
    expect(result.success).toBe(false)
  })
})

describe('UpdateReminderSettingsInputSchema', () => {
  it('accepts valid reminder settings', () => {
    const result = v.safeParse(UpdateReminderSettingsInputSchema, {
      reminderAppointmentHours: 24,
      reminderMedicationHours: 12,
      reminderTaskHours: 2,
    })
    expect(result.success).toBe(true)
    expect(result.output).toMatchObject({
      reminderAppointmentHours: 24,
      reminderMedicationHours: 12,
      reminderTaskHours: 2,
    })
  })

  it('rejects appointment hours above 48', () => {
    const result = v.safeParse(UpdateReminderSettingsInputSchema, {
      reminderAppointmentHours: 72,
      reminderMedicationHours: 12,
      reminderTaskHours: 2,
    })
    expect(result.success).toBe(false)
  })

  it('rejects medication hours above 24', () => {
    const result = v.safeParse(UpdateReminderSettingsInputSchema, {
      reminderAppointmentHours: 24,
      reminderMedicationHours: 36,
      reminderTaskHours: 2,
    })
    expect(result.success).toBe(false)
  })

  it('rejects task hours above 8', () => {
    const result = v.safeParse(UpdateReminderSettingsInputSchema, {
      reminderAppointmentHours: 24,
      reminderMedicationHours: 12,
      reminderTaskHours: 12,
    })
    expect(result.success).toBe(false)
  })

  it('rejects hours below 1', () => {
    const result = v.safeParse(UpdateReminderSettingsInputSchema, {
      reminderAppointmentHours: 0,
      reminderMedicationHours: 12,
      reminderTaskHours: 2,
    })
    expect(result.success).toBe(false)
  })
})
