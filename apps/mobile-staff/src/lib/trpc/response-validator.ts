import {
  mobileVitalResponseSchema,
  mobileClinicalNoteResponseSchema,
  mobileTaskResponseSchema,
  mobileMedicationSchema,
} from '@khanect/api-client'

export function validateVitalResponse(data: unknown) {
  const parsed = mobileVitalResponseSchema.safeParse(data)
  if (!parsed.success) {
    console.error('Vital response validation failed', parsed.error)
    return null
  }
  return parsed.data.data
}

export function validateClinicalNoteResponse(data: unknown) {
  const parsed = mobileClinicalNoteResponseSchema.safeParse(data)
  if (!parsed.success) {
    console.error('Clinical note response validation failed', parsed.error)
    return null
  }
  return parsed.data.data
}

export function validateTaskResponse(data: unknown) {
  const parsed = mobileTaskResponseSchema.safeParse(data)
  if (!parsed.success) {
    console.error('Task response validation failed', parsed.error)
    return null
  }
  return parsed.data.data
}

export function validateMedicationResponse(data: unknown) {
  const parsed = mobileMedicationSchema.safeParse(data)
  if (!parsed.success) {
    console.error('Medication response validation failed', parsed.error)
    return null
  }
  return parsed.data
}
