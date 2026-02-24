/**
 * FHIR R4 mapper for ABDM compliance
 * Maps internal entities to FHIR R4 resources
 * @module lib/abdm/fhir-mapper
 */

import type { Patient, Appointment } from '@khanect/shared';

export interface FhirConsentSource {
  id: string;
  patient_id: string;
  requester_id: string;
  requester_type: string;
  purpose: string;
  purpose_description?: string | null;
  data_categories: string[];
  access_level: string;
  valid_from: string;
  valid_until?: string | null;
  status: string;
  created_at: string;
  updated_at?: string | null;
}

export interface FhirDocumentSource {
  id: string;
  patient_id: string;
  tenant_id?: string;
  file_url?: string | null;
  name?: string | null;
  mime_type?: string | null;
  created_at: string;
  updated_at?: string | null;
}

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

function mapConsentStatus(status: string): string {
  const mapping: Record<string, string> = {
    pending: 'draft',
    active: 'active',
    revoked: 'inactive',
    expired: 'inactive',
    rejected: 'rejected',
  };

  return mapping[status] ?? 'draft';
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
 * Maps internal consent artifact to FHIR R4 Consent resource
 * @param consent - Internal consent entity
 * @returns FHIR R4 Consent resource
 */
export function toFhirConsent(consent: FhirConsentSource): Record<string, unknown> {
  return {
    resourceType: 'Consent',
    id: consent.id,
    meta: {
      versionId: '1',
      lastUpdated: consent.updated_at ?? consent.created_at,
    },
    status: mapConsentStatus(consent.status),
    scope: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/consentscope',
          code: 'patient-privacy',
          display: 'Privacy Consent',
        },
      ],
    },
    category: [
      {
        coding: [
          {
            system: 'http://loinc.org',
            code: '59284-0',
            display: 'Patient Consent',
          },
        ],
      },
    ],
    patient: {
      reference: `Patient/${consent.patient_id}`,
    },
    dateTime: consent.created_at,
    performer: [
      {
        reference: `Practitioner/${consent.requester_id}`,
      },
    ],
    organization: [
      {
        display: consent.requester_type,
      },
    ],
    provision: {
      type: 'permit',
      period: {
        start: consent.valid_from,
        end: consent.valid_until ?? undefined,
      },
      purpose: [
        {
          text: consent.purpose_description || consent.purpose,
        },
      ],
      action: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/consentaction',
              code: consent.access_level,
            },
          ],
        },
      ],
      securityLabel: consent.data_categories.map(category => ({
        text: category,
      })),
    },
  };
}

/**
 * Maps appointment reason to a simple FHIR Condition resource
 * @param appointment - Internal appointment entity
 * @returns FHIR R4 Condition resource or null when no reason exists
 */
export function toFhirConditionFromEncounter(
  appointment: Appointment
): Record<string, unknown> | null {
  if (!appointment.reason) return null;

  return {
    resourceType: 'Condition',
    id: `condition-${appointment.id}`,
    subject: {
      reference: `Patient/${appointment.patient_id}`,
    },
    encounter: {
      reference: `Encounter/${appointment.id}`,
    },
    clinicalStatus: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
          code: 'active',
        },
      ],
    },
    code: {
      text: appointment.reason,
    },
    recordedDate: appointment.created_at,
  };
}

/**
 * Maps appointment notes to a text Observation resource
 * @param appointment - Internal appointment entity
 * @returns FHIR R4 Observation resource or null when no notes exist
 */
export function toFhirObservationFromEncounter(
  appointment: Appointment
): Record<string, unknown> | null {
  if (!appointment.notes) return null;

  return {
    resourceType: 'Observation',
    id: `observation-${appointment.id}`,
    status: 'final',
    category: [
      {
        coding: [
          {
            system: 'http://terminology.hl7.org/CodeSystem/observation-category',
            code: 'exam',
            display: 'Exam',
          },
        ],
      },
    ],
    code: {
      text: 'Encounter note',
    },
    subject: {
      reference: `Patient/${appointment.patient_id}`,
    },
    encounter: {
      reference: `Encounter/${appointment.id}`,
    },
    effectiveDateTime: appointment.scheduled_at,
    valueString: appointment.notes,
  };
}

/**
 * Maps internal document metadata to FHIR DocumentReference
 * @param document - Internal document entity
 * @returns FHIR R4 DocumentReference resource
 */
export function toFhirDocumentReference(document: FhirDocumentSource): Record<string, unknown> {
  return {
    resourceType: 'DocumentReference',
    id: document.id,
    status: 'current',
    subject: {
      reference: `Patient/${document.patient_id}`,
    },
    date: document.created_at,
    content: [
      {
        attachment: {
          contentType: document.mime_type ?? 'application/octet-stream',
          url: document.file_url ?? undefined,
          title: document.name ?? `document-${document.id}`,
          creation: document.created_at,
        },
      },
    ],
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
