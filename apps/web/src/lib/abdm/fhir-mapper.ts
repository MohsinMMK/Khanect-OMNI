/**
 * FHIR R4 mapper for ABDM compliance
 * Maps internal entities to FHIR R4 resources
 * @module lib/abdm/fhir-mapper
 */

import type { Patient, Appointment } from '@khanect/shared';

/**
 * Maps internal Patient to FHIR R4 Patient resource
 * @param patient - Internal patient entity
 * @returns FHIR R4 Patient resource
 */
export function toFhirPatient(patient: Patient): Record<string, unknown> {
  return {
    resourceType: 'Patient',
    id: patient.id,
    meta: {
      versionId: '1',
      lastUpdated: patient.updated_at,
    },
    identifier: [
      {
        system: 'https://khanect.com/patient-id',
        value: patient.id,
      },
    ],
    name: [
      {
        given: [patient.first_name],
        family: patient.last_name,
      },
    ],
    birthDate: patient.date_of_birth,
    telecom: [
      ...(patient.phone ? [{ system: 'phone', value: patient.phone }] : []),
      ...(patient.email ? [{ system: 'email', value: patient.email }] : []),
    ],
    address: patient.address ? [
      {
        text: patient.address,
      },
    ] : undefined,
  };
}

/**
 * Maps internal Appointment to FHIR R4 Encounter resource
 * @param appointment - Internal appointment entity
 * @returns FHIR R4 Encounter resource
 */
export function toFhirEncounter(appointment: Appointment): Record<string, unknown> {
  return {
    resourceType: 'Encounter',
    id: appointment.id,
    meta: {
      versionId: '1',
      lastUpdated: appointment.updated_at,
    },
    status: mapAppointmentStatus(appointment.status),
    class: {
      system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
      code: 'AMB',
      display: 'ambulatory',
    },
    subject: {
      reference: `Patient/${appointment.patient_id}`,
    },
    participant: [
      {
        individual: {
          reference: `Practitioner/${appointment.provider_id}`,
        },
      },
    ],
    period: {
      start: appointment.scheduled_at,
      end: calculateEndTime(appointment.scheduled_at, appointment.duration_minutes),
    },
    reasonCode: appointment.reason ? [
      {
        text: appointment.reason,
      },
    ] : undefined,
  };
}

/**
 * Maps internal appointment status to FHIR Encounter status
 * @param status - Internal appointment status
 * @returns FHIR Encounter status code
 */
export function mapAppointmentStatus(status: string): string {
  const mapping: Record<string, string> = {
    scheduled: 'planned',
    confirmed: 'arrived',
    completed: 'finished',
    cancelled: 'cancelled',
    no_show: 'noshow',
  };
  return mapping[status] || 'unknown';
}

/**
 * Calculates end time from start time and duration
 * @param start - ISO 8601 start time
 * @param durationMinutes - Duration in minutes
 * @returns ISO 8601 end time
 */
export function calculateEndTime(start: string, durationMinutes: number): string {
  const startDate = new Date(start);
  startDate.setMinutes(startDate.getMinutes() + durationMinutes);
  return startDate.toISOString();
}
