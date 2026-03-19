/**
 * Consent management system for DPDP compliance
 * @module lib/compliance/consent/consent-manager
 */

import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/service-role';
import type { ConsentArtifact, ConsentRequest, ConsentVerification, DataCategory } from './types';

const ACCESS_LEVEL_TO_DB: Record<ConsentRequest['access_level'], 'view' | 'process' | 'share'> = {
  read: 'view',
  write: 'process',
  full: 'share',
};

const ACCESS_LEVEL_WEIGHT: Record<string, number> = {
  view: 1,
  download: 2,
  share: 3,
  process: 4,
  read: 1,
  write: 2,
  full: 3,
};

export const CLINICAL_SUMMARY_CONSENT_CATEGORIES: DataCategory[] = [
  'demographic',
  'clinical',
  'diagnostic',
];

export const CLINICAL_SUMMARY_CONSENT_ACCESS_LEVEL: ConsentRequest['access_level'] = 'read';

let missingServiceRoleWarningEmitted = false;

export async function requestConsent(
  tenantId: string,
  requesterId: string,
  request: ConsentRequest
): Promise<ConsentArtifact> {
  const supabase = await createClient();

  const { data: patient } = await supabase
    .from('patients')
    .select('id')
    .eq('id', request.patient_id)
    .eq('tenant_id', tenantId)
    .single();

  if (!patient) {
    throw new Error('Patient not found');
  }

  const { data, error } = await supabase
    .from('consent_artifacts')
    .insert({
      tenant_id: tenantId,
      patient_id: request.patient_id,
      requester_id: requesterId,
      requester_type: 'application',
      purpose: request.purpose,
      purpose_description: request.purpose_description,
      data_categories: request.data_categories,
      access_level: ACCESS_LEVEL_TO_DB[request.access_level],
      valid_from: new Date().toISOString(),
      valid_until: request.valid_until,
      status: 'pending',
      created_by: requesterId,
    })
    .select()
    .single();

  if (error) throw error;

  await logConsentEvent(data.id, 'created', requesterId, {
    purpose: request.purpose,
    data_categories: request.data_categories,
  });

  return data;
}

export async function grantConsent(
  consentId: string,
  patientId: string
): Promise<ConsentArtifact> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('consent_artifacts')
    .update({
      status: 'active',
      verified_at: new Date().toISOString(),
    })
    .eq('id', consentId)
    .eq('patient_id', patientId)
    .eq('status', 'pending')
    .select()
    .single();

  if (error) throw error;

  await logConsentEvent(consentId, 'approved', patientId);

  return data;
}

export async function revokeConsent(
  consentId: string,
  patientId: string,
  reason?: string
): Promise<ConsentArtifact> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('consent_artifacts')
    .update({
      status: 'revoked',
      revoked_at: new Date().toISOString(),
      revoked_by: patientId,
      revocation_reason: reason,
    })
    .eq('id', consentId)
    .eq('patient_id', patientId)
    .in('status', ['active', 'pending'])
    .select()
    .single();

  if (error) throw error;

  await logConsentEvent(consentId, 'revoked', patientId, { reason });

  return data;
}

export async function verifyConsent(
  consentId: string,
  requestedCategories: string[],
  requestedAccess: string
): Promise<ConsentVerification> {
  const supabase = await createClient();

  const { data: consent } = await supabase
    .from('consent_artifacts')
    .select('*')
    .eq('id', consentId)
    .eq('status', 'active')
    .single();

  if (!consent) {
    return { valid: false };
  }

  if (new Date(consent.valid_until) < new Date()) {
    await supabase
      .from('consent_artifacts')
      .update({ status: 'expired' })
      .eq('id', consentId);

    return { valid: false };
  }

  const hasRequiredCategories = requestedCategories.every(cat =>
    consent.data_categories.includes(cat)
  );

  if (!hasRequiredCategories) {
    return { valid: false };
  }

  const requestedWeight = ACCESS_LEVEL_WEIGHT[requestedAccess] ?? 0;
  const consentWeight = ACCESS_LEVEL_WEIGHT[consent.access_level] ?? 0;
  if (requestedWeight > consentWeight) {
    return { valid: false };
  }

  return {
    valid: true,
    consent_id: consent.id,
    expires_at: consent.valid_until,
    permissions: {
      data_categories: consent.data_categories,
      access_level: consent.access_level,
    },
  };
}

export async function verifyPatientClinicalSummaryConsent(
  tenantId: string,
  patientId: string,
  requesterId: string
): Promise<ConsentVerification> {
  const supabase = await createClient();

  const { data: activeConsents, error } = await supabase
    .from('consent_artifacts')
    .select('id')
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)
    .eq('requester_id', requesterId)
    .eq('purpose', 'treatment')
    .eq('status', 'active')
    .order('valid_until', { ascending: false, nullsFirst: false })
    .limit(10);

  if (error) {
    throw error;
  }

  for (const consent of activeConsents ?? []) {
    const verification = await verifyConsent(
      consent.id,
      CLINICAL_SUMMARY_CONSENT_CATEGORIES,
      CLINICAL_SUMMARY_CONSENT_ACCESS_LEVEL
    );
    if (verification.valid) {
      return verification;
    }
  }

  return { valid: false };
}

async function logConsentEvent(
  consentId: string,
  event: string,
  actorId: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  try {
    const serviceRoleClient = createServiceRoleClient();
    if (!serviceRoleClient && !missingServiceRoleWarningEmitted) {
      missingServiceRoleWarningEmitted = true;
      console.warn(
        'SUPABASE_SERVICE_ROLE_KEY is not set; consent audit writes will rely on user context and may be denied by RLS policies.'
      );
    }

    const supabase = serviceRoleClient ?? await createClient();

    const { error } = await supabase.from('consent_audit_log').insert({
      consent_id: consentId,
      event,
      actor_id: actorId,
      metadata,
      timestamp: new Date().toISOString(),
    });

    if (error) {
      console.error('Failed to write consent audit log:', error);
    }
  } catch (error) {
    console.error('Consent audit logging error:', error);
  }
}
