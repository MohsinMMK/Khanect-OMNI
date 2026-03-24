/**
 * Patient feature types
 */

export type PatientGender = 'male' | 'female' | 'other' | 'unknown'

export interface NewPatientFormState {
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: PatientGender
  phone: string
  email: string
  address: string
  emergencyContactName: string
  emergencyContactPhone: string
  bloodGroup: string
  allergies: string
}

export const INITIAL_NEW_PATIENT_FORM: NewPatientFormState = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: 'unknown',
  phone: '',
  email: '',
  address: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  bloodGroup: 'unknown',
  allergies: '',
}
