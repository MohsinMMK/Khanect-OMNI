/**
 * Consent management system for DPDP compliance
 * @module lib/compliance/consent/consent-manager
 */

import { createClient } from '@/lib/supabase/server';
import type { ConsentArtifact, ConsentRequest, ConsentVerification } from './types';

export async function requestConsent(
  tenantId: string,
  requesterId: string,
  request: ConsentRequest
): Promise<ConsentArtifact> {
  const supabase = await createClient();

  // Validate patient exists and belongs to tenant
  const { data: patient } = await supabase
    .from('patients')
    .select('id')
    .eq('id', request.patient_id)
    .eq('tenant_id', tenantId)
    .single();

  if (!patient) {
    throw new Error('Patient not found');
  }

  // Create consent artifact
  const { data, error } = await supabase
    .from('consent_artifacts')
    .insert({
      tenant_id: tenantId,
      patient_id: request.patient_id,
      requester_id: requesterId,
      purpose: request.purpose,
      purpose_description: request.purpose_description,
      data_categories: request.data_categories,
      access_level: request.access_level,
      valid_from: new Date().toISOString(),
      valid_until: request.valid_until,
      status: 'requested',
      created_by: requesterId,
    })
    .select()
    .single();

  if (error) throw error;

  // Log consent request
  await logConsentEvent(data.id, 'requested', requesterId, {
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
    .eq('status', 'requested')
    .select()
    .single();

  if (error) throw error;

  await logConsentEvent(consentId, 'granted', patientId);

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
    .in('status', ['active', 'requested'])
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

  // Check expiration
  if (new Date(consent.valid_until) < new Date()) {
    // Auto-update status
    await supabase
      .from('consent_artifacts')
      .update({ status: 'expired' })
      .eq('id', consentId);

    return { valid: false };
  }

  // Check data categories
  const hasRequiredCategories = requestedCategories.every(cat =>
    consent.data_categories.includes(cat)
  );

  if (!hasRequiredCategories) {
    return { valid: false };
  }

  // Check access level
  const accessHierarchy: Record<string, number> = { read: 1, write: 2, full: 3 };
  if (accessHierarchy[requestedAccess] > accessHierarchy[consent.access_level]) {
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

async function logConsentEvent(
  consentId: string,
  event: string,
  actorId: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  const supabase = await createClient();

  await supabase.from('consent_audit_log').insert({
    consent_id: consentId,
    event,
    actor_id: actorId,
    metadata,
    timestamp: new Date().toISOString(),
  });
}
