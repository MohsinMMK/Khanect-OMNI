import { describe, expect, it } from 'vitest'
import type { Appointment, Patient } from '@khanect/shared'
import {
  calculateEndTime,
  mapAppointmentStatus,
  toFhirConditionFromEncounter,
  toFhirConsent,
  toFhirDocumentReference,
  toFhirEncounter,
  toFhirObservationFromEncounter,
  toFhirPatient,
} from './fhir-mapper'

const samplePatient: Patient = {
  id: 'patient-1',
  tenant_id: 'tenant-1',
  user_id: 'user-1',
  first_name: 'Asha',
  last_name: 'Verma',
  date_of_birth: '1990-04-15',
  phone: '+919999999999',
  email: 'asha@example.com',
  address: 'Mumbai',
  created_at: '2026-02-01T08:00:00.000Z',
  updated_at: '2026-02-02T08:00:00.000Z',
}

const sampleAppointment: Appointment = {
  id: 'appointment-1',
  tenant_id: 'tenant-1',
  patient_id: samplePatient.id,
  provider_id: 'provider-1',
  scheduled_at: '2026-02-10T10:00:00.000Z',
  duration_minutes: 30,
  status: 'scheduled',
  notes: 'Patient stable',
  reason: 'General checkup',
  created_at: '2026-02-08T08:00:00.000Z',
  updated_at: '2026-02-09T08:00:00.000Z',
}

describe('FHIR mapper conformance', () => {
  it('maps patient to FHIR Patient resource shape', () => {
    const resource = toFhirPatient(samplePatient) as Record<string, any>

    expect(resource.resourceType).toBe('Patient')
    expect(resource.id).toBe(samplePatient.id)
    expect(resource.identifier[0]).toMatchObject({
      system: 'https://khanect.com/patient-id',
      value: samplePatient.id,
    })
    expect(resource.name[0]).toMatchObject({
      family: samplePatient.last_name,
      given: [samplePatient.first_name],
    })
    expect(resource.telecom).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ system: 'phone', value: samplePatient.phone }),
        expect.objectContaining({ system: 'email', value: samplePatient.email }),
      ])
    )
  })

  it('maps appointment to FHIR Encounter resource shape', () => {
    const resource = toFhirEncounter(sampleAppointment) as Record<string, any>

    expect(resource.resourceType).toBe('Encounter')
    expect(resource.id).toBe(sampleAppointment.id)
    expect(resource.status).toBe('planned')
    expect(resource.subject.reference).toBe(`Patient/${sampleAppointment.patient_id}`)
    expect(resource.participant[0].individual.reference).toBe(
      `Practitioner/${sampleAppointment.provider_id}`
    )
  })

  it('maps consent artifact to FHIR Consent resource shape', () => {
    const resource = toFhirConsent({
      id: 'consent-1',
      patient_id: samplePatient.id,
      requester_id: 'provider-1',
      requester_type: 'provider',
      purpose: 'treatment',
      purpose_description: 'Share clinical summary',
      data_categories: ['demographic', 'clinical'],
      access_level: 'view',
      valid_from: '2026-02-10T00:00:00.000Z',
      valid_until: '2026-03-10T00:00:00.000Z',
      status: 'active',
      created_at: '2026-02-09T00:00:00.000Z',
      updated_at: '2026-02-10T00:00:00.000Z',
    }) as Record<string, any>

    expect(resource.resourceType).toBe('Consent')
    expect(resource.status).toBe('active')
    expect(resource.patient.reference).toBe(`Patient/${samplePatient.id}`)
    expect(resource.provision.type).toBe('permit')
    expect(resource.provision.securityLabel).toHaveLength(2)
  })

  it('maps optional FHIR Condition and Observation resources from encounter', () => {
    const condition = toFhirConditionFromEncounter(sampleAppointment) as Record<string, any>
    const observation = toFhirObservationFromEncounter(sampleAppointment) as Record<string, any>

    expect(condition.resourceType).toBe('Condition')
    expect(condition.subject.reference).toBe(`Patient/${sampleAppointment.patient_id}`)
    expect(observation.resourceType).toBe('Observation')
    expect(observation.valueString).toBe(sampleAppointment.notes)
  })

  it('returns null when encounter reason or notes are absent', () => {
    const noReason: Appointment = { ...sampleAppointment, reason: undefined }
    const noNotes: Appointment = { ...sampleAppointment, notes: undefined }

    expect(toFhirConditionFromEncounter(noReason)).toBeNull()
    expect(toFhirObservationFromEncounter(noNotes)).toBeNull()
  })

  it('maps documents to FHIR DocumentReference', () => {
    const resource = toFhirDocumentReference({
      id: 'doc-1',
      patient_id: samplePatient.id,
      file_url: 'https://example.com/file.pdf',
      name: 'Discharge Summary',
      mime_type: 'application/pdf',
      created_at: '2026-02-10T00:00:00.000Z',
    }) as Record<string, any>

    expect(resource.resourceType).toBe('DocumentReference')
    expect(resource.subject.reference).toBe(`Patient/${samplePatient.id}`)
    expect(resource.content[0].attachment).toMatchObject({
      contentType: 'application/pdf',
      title: 'Discharge Summary',
      url: 'https://example.com/file.pdf',
    })
  })

  it('maps appointment status values to FHIR status codes', () => {
    expect(mapAppointmentStatus('scheduled')).toBe('planned')
    expect(mapAppointmentStatus('confirmed')).toBe('arrived')
    expect(mapAppointmentStatus('completed')).toBe('finished')
    expect(mapAppointmentStatus('cancelled')).toBe('cancelled')
    expect(mapAppointmentStatus('no_show')).toBe('noshow')
  })

  it('calculates encounter period end-time from duration', () => {
    expect(calculateEndTime('2026-02-10T10:00:00.000Z', 45)).toBe(
      '2026-02-10T10:45:00.000Z'
    )
  })
})
