/**
 * ABDM Adapter for health records exchange
 * Implements HIU/HIP functionality with consent verification
 * @module lib/abdm/adapter
 */

import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/service-role';
import {
  toFhirPatient,
  toFhirEncounter,
  toFhirConsent,
  toFhirConditionFromEncounter,
  toFhirObservationFromEncounter,
  toFhirDocumentReference,
  type FhirDocumentSource,
} from './fhir-mapper';
import { verifyConsent } from '@/lib/compliance/consent/consent-manager';

let missingServiceRoleWarningEmitted = false;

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

  const { data: consentArtifact } = await supabase
    .from('consent_artifacts')
    .select(`
      id,
      patient_id,
      requester_id,
      requester_type,
      purpose,
      purpose_description,
      data_categories,
      access_level,
      valid_from,
      valid_until,
      status,
      created_at,
      updated_at
    `)
    .eq('id', request.consent_id)
    .eq('tenant_id', tenantId)
    .single();

  let documents: FhirDocumentSource[] = [];
  try {
    const { data: documentsData } = await supabase
      .from('documents')
      .select('id, patient_id, tenant_id, file_url, name, mime_type, created_at, updated_at')
      .eq('tenant_id', tenantId)
      .eq('patient_id', request.patient_id)
      .order('created_at', { ascending: false })
      .limit(100);

    documents = (documentsData ?? []) as FhirDocumentSource[];
  } catch {
    // Some tenants/environments may not have documents populated yet.
    documents = [];
  }

  const entries: Array<Record<string, unknown>> = [
    {
      fullUrl: `Patient/${patient.id}`,
      resource: toFhirPatient(patient),
      search: {
        mode: 'match',
      },
    },
  ];

  if (consentArtifact) {
    entries.push({
      fullUrl: `Consent/${consentArtifact.id}`,
      resource: toFhirConsent(consentArtifact),
      search: {
        mode: 'include',
      },
    });
  }

  for (const appointment of appointments || []) {
    const conditionId = `condition-${appointment.id}`;
    const observationId = `observation-${appointment.id}`;

    entries.push({
      fullUrl: `Encounter/${appointment.id}`,
      resource: toFhirEncounter(appointment),
      search: {
        mode: 'match',
      },
    });

    const condition = toFhirConditionFromEncounter(appointment);
    if (condition) {
      entries.push({
        fullUrl: `Condition/${conditionId}`,
        resource: condition,
        search: {
          mode: 'include',
        },
      });
    }

    const observation = toFhirObservationFromEncounter(appointment);
    if (observation) {
      entries.push({
        fullUrl: `Observation/${observationId}`,
        resource: observation,
        search: {
          mode: 'include',
        },
      });
    }
  }

  for (const document of documents) {
    entries.push({
      fullUrl: `DocumentReference/${document.id}`,
      resource: toFhirDocumentReference(document),
      search: {
        mode: 'include',
      },
    });
  }

  // Build FHIR Bundle
  const bundle = {
    resourceType: 'Bundle',
    id: `bundle-${Date.now()}`,
    meta: {
      lastUpdated: new Date().toISOString(),
    },
    type: 'searchset',
    total: entries.length,
    entry: entries,
  };

  // Log data access
  await logDataAccess(request.consent_id, requesterId, request.patient_id, {
    records_accessed: entries.length,
    date_range: { from: request.date_from, to: request.date_to },
    categories: ['demographic', 'clinical', 'diagnostic'],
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
  try {
    const serviceRoleClient = createServiceRoleClient();
    if (!serviceRoleClient && !missingServiceRoleWarningEmitted) {
      missingServiceRoleWarningEmitted = true;
      console.warn(
        'SUPABASE_SERVICE_ROLE_KEY is not set; data access audit writes will rely on user context and may be denied by RLS policies.'
      );
    }

    const supabase = serviceRoleClient ?? await createClient();

    const { error } = await supabase.from('data_access_log').insert({
      consent_id: consentId,
      accessor_id: accessorId,
      patient_id: patientId,
      access_type: 'view',
      resource_type: 'fhir_bundle',
      details,
      timestamp: new Date().toISOString(),
    });

    if (error) {
      console.error('Failed to write data access log:', error);
    }
  } catch (error) {
    // Audit logging should not fail data retrieval operations.
    console.error('Data access logging error:', error);
  }
}
