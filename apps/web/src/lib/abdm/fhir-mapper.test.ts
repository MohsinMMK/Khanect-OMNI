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
    const resource = toFhirPatient(samplePatient) as Record<string, unknown>
    const identifiers = resource.identifier as Array<Record<string, unknown>>
    const names = resource.name as Array<Record<string, unknown>>
    const telecom = resource.telecom as Array<Record<string, unknown>>

    expect(resource.resourceType).toBe('Patient')
    expect(resource.id).toBe(samplePatient.id)
    expect(identifiers[0]).toMatchObject({
      system: 'https://khanect.com/patient-id',
      value: samplePatient.id,
    })
    expect(names[0]).toMatchObject({
      family: samplePatient.last_name,
      given: [samplePatient.first_name],
    })
    expect(telecom).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ system: 'phone', value: samplePatient.phone }),
        expect.objectContaining({ system: 'email', value: samplePatient.email }),
      ])
    )
  })

  it('maps appointment to FHIR Encounter resource shape', () => {
    const resource = toFhirEncounter(sampleAppointment) as Record<string, unknown>
    const subject = resource.subject as Record<string, unknown>
    const participants = resource.participant as Array<Record<string, unknown>>
    const provider = participants[0]?.individual as Record<string, unknown>

    expect(resource.resourceType).toBe('Encounter')
    expect(resource.id).toBe(sampleAppointment.id)
    expect(resource.status).toBe('planned')
    expect(subject.reference).toBe(`Patient/${sampleAppointment.patient_id}`)
    expect(provider.reference).toBe(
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
    }) as Record<string, unknown>
    const patient = resource.patient as Record<string, unknown>
    const provision = resource.provision as Record<string, unknown>
    const securityLabels = provision.securityLabel as unknown[]

    expect(resource.resourceType).toBe('Consent')
    expect(resource.status).toBe('active')
    expect(patient.reference).toBe(`Patient/${samplePatient.id}`)
    expect(provision.type).toBe('permit')
    expect(securityLabels).toHaveLength(2)
  })

  it('maps optional FHIR Condition and Observation resources from encounter', () => {
    const condition = toFhirConditionFromEncounter(sampleAppointment) as Record<string, unknown>
    const observation = toFhirObservationFromEncounter(sampleAppointment) as Record<string, unknown>
    const conditionSubject = condition.subject as Record<string, unknown>

    expect(condition.resourceType).toBe('Condition')
    expect(conditionSubject.reference).toBe(`Patient/${sampleAppointment.patient_id}`)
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
    }) as Record<string, unknown>
    const subject = resource.subject as Record<string, unknown>
    const content = resource.content as Array<Record<string, unknown>>
    const attachment = content[0]?.attachment as Record<string, unknown>

    expect(resource.resourceType).toBe('DocumentReference')
    expect(subject.reference).toBe(`Patient/${samplePatient.id}`)
    expect(attachment).toMatchObject({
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
