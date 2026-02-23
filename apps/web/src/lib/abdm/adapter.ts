/**
 * ABDM Adapter for health records exchange
 * Implements HIU/HIP functionality with consent verification
 * @module lib/abdm/adapter
 */

import { createClient } from '@/lib/supabase/server';
import { toFhirPatient, toFhirEncounter } from './fhir-mapper';
import { verifyConsent } from '@/lib/compliance/consent/consent-manager';

export interface HealthRecordDiscoveryRequest {
  patient_id: string;
  hip_id?: string;
}

export interface HealthRecordFetchRequest {
  patient_id: string;
  consent_id: string;
  date_from?: string;
  date_to?: string;
}

export interface HealthRecordDiscoveryResponse {
  patient: Record<string, unknown> | null;
  record_count: number;
  data_categories: string[];
}

export interface HealthRecordFetchResponse {
  bundle: Record<string, unknown>;
  consent_verified: boolean;
}

/**
 * Discovers available health records for a patient
 * @param tenantId - Tenant ID for isolation
 * @param request - Discovery request parameters
 * @returns Discovery response with patient info and record count
 */
export async function discoverHealthRecords(
  tenantId: string,
  request: HealthRecordDiscoveryRequest
): Promise<HealthRecordDiscoveryResponse> {
  const supabase = await createClient();

  // Get patient
  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', request.patient_id)
    .eq('tenant_id', tenantId)
    .single();

  if (!patient) {
    return { patient: null, record_count: 0, data_categories: [] };
  }

  // Count records
  const { count: appointmentCount } = await supabase
    .from('appointments')
    .select('*', { count: 'exact', head: true })
    .eq('patient_id', request.patient_id)
    .eq('tenant_id', tenantId);

  return {
    patient: toFhirPatient(patient),
    record_count: appointmentCount || 0,
    data_categories: ['demographic', 'clinical'],
  };
}

/**
 * Fetches health records with consent verification
 * @param tenantId - Tenant ID for isolation
 * @param requesterId - ID of the user requesting access
 * @param request - Fetch request parameters
 * @returns FHIR Bundle with patient and encounter records
 */
export async function fetchHealthRecords(
  tenantId: string,
  requesterId: string,
  request: HealthRecordFetchRequest
): Promise<HealthRecordFetchResponse> {
  const supabase = await createClient();

  // Verify consent
  const consentCheck = await verifyConsent(
    request.consent_id,
    ['demographic', 'clinical'],
    'read'
  );

  if (!consentCheck.valid) {
    throw new Error('Invalid or expired consent');
  }

  // Fetch patient
  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', request.patient_id)
    .eq('tenant_id', tenantId)
    .single();

  if (!patient) {
    throw new Error('Patient not found');
  }

  // Fetch appointments
  let query = supabase
    .from('appointments')
    .select('*')
    .eq('patient_id', request.patient_id)
    .eq('tenant_id', tenantId);

  if (request.date_from) {
    query = query.gte('scheduled_at', request.date_from);
  }
  if (request.date_to) {
    query = query.lte('scheduled_at', request.date_to);
  }

  const { data: appointments } = await query;

  // Build FHIR Bundle
  const bundle = {
    resourceType: 'Bundle',
    id: `bundle-${Date.now()}`,
    meta: {
      lastUpdated: new Date().toISOString(),
    },
    type: 'searchset',
    total: (appointments?.length || 0) + 1,
    entry: [
      {
        fullUrl: `Patient/${patient.id}`,
        resource: toFhirPatient(patient),
        search: {
          mode: 'match',
        },
      },
      ...(appointments || []).map(appt => ({
        fullUrl: `Encounter/${appt.id}`,
        resource: toFhirEncounter(appt),
        search: {
          mode: 'match',
        },
      })),
    ],
  };

  // Log data access
  await logDataAccess(request.consent_id, requesterId, request.patient_id, {
    records_accessed: appointments?.length || 0,
    date_range: { from: request.date_from, to: request.date_to },
  });

  return {
    bundle,
    consent_verified: true,
  };
}

/**
 * Logs data access for audit purposes
 * @param consentId - Consent artifact ID
 * @param accessorId - ID of the user accessing data
 * @param patientId - ID of the patient whose data is accessed
 * @param details - Additional access details
 */
export async function logDataAccess(
  consentId: string,
  accessorId: string,
  patientId: string,
  details: Record<string, unknown>
): Promise<void> {
  const supabase = await createClient();

  await supabase.from('data_access_log').insert({
    consent_id: consentId,
    accessor_id: accessorId,
    patient_id: patientId,
    access_type: 'fetch',
    details,
    timestamp: new Date().toISOString(),
  });
}
