import type { SupabaseClient } from '@supabase/supabase-js'
import { authorizeAccess } from '@/lib/auth/openfga'
import { logAuditEvent } from '@/lib/compliance/audit/audit-logger'
import type { ConsentStatus, DPDPCompliance, ABDMStatus, PatientComplianceSummary } from '@khanect/api-client/schemas'

// Verify provider-patient relationship through appointments
async function verifyProviderPatientRelationship(
  supabase: SupabaseClient,
  tenantId: string,
  providerId: string,
  patientId: string
): Promise<boolean> {
  const { data: appointments, error } = await supabase
    .from('appointments')
    .select('id')
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)
    .eq('provider_id', providerId)
    .limit(1)

  if (error) {
    return false
  }

  if (appointments && appointments.length > 0) {
    return true
  }

  // Also check care team assignments
  const { data: careTeam, error: careTeamError } = await supabase
    .from('patient_care_team')
    .select('id')
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)
    .eq('provider_id', providerId)
    .limit(1)

  if (careTeamError) {
    return false
  }

  return careTeam && careTeam.length > 0
}

// Fetch consent status for patient
async function fetchConsentStatus(
  supabase: SupabaseClient,
  tenantId: string,
  patientId: string
): Promise<ConsentStatus> {
  // Query consent records from the database
  const { data: consentRecord, error } = await supabase
    .from('patient_consents')
    .select('status, created_at, consent_type, version, purpose')
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error || !consentRecord) {
    return {
      patient_id: patientId,
      status: 'pending',
    }
  }

  return {
    patient_id: patientId,
    status: consentRecord.status as 'granted' | 'pending' | 'revoked' | 'expired',
    date: consentRecord.created_at,
    type: consentRecord.consent_type,
    version: consentRecord.version,
    purpose: consentRecord.purpose,
  }
}

// Fetch DPDP compliance indicators
async function fetchDPDPCompliance(
  supabase: SupabaseClient,
  tenantId: string,
  patientId: string
): Promise<DPDPCompliance> {
  // Check data retention policy compliance
  const { data: retentionData, error: retentionError } = await supabase
    .from('data_retention_audit')
    .select('compliant, last_check_date, findings')
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)
    .order('last_check_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  // Check access logs availability
  const { count: accessLogCount, error: logError } = await supabase
    .from('patient_access_logs')
    .select('*', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)

  const retentionCompliant = !retentionError && retentionData?.compliant === true
  const accessLogsAvailable = !logError && (accessLogCount || 0) > 0

  // Determine overall status
  let overallStatus: 'compliant' | 'non_compliant' | 'partial' = 'compliant'
  if (!retentionCompliant && !accessLogsAvailable) {
    overallStatus = 'non_compliant'
  } else if (!retentionCompliant || !accessLogsAvailable) {
    overallStatus = 'partial'
  }

  const findings: string[] = []
  if (!retentionCompliant) {
    findings.push('Data retention policy requires review')
  }
  if (!accessLogsAvailable) {
    findings.push('Access logging not fully implemented')
  }
  if (retentionData?.findings) {
    findings.push(...(Array.isArray(retentionData.findings) ? retentionData.findings : []))
  }

  return {
    retention_compliant: retentionCompliant,
    access_logs_available: accessLogsAvailable,
    last_audit_date: retentionData?.last_check_date,
    findings: findings.length > 0 ? findings : undefined,
    overall_status: overallStatus,
  }
}

// Fetch ABDM status
async function fetchABDMStatus(
  supabase: SupabaseClient,
  tenantId: string,
  patientId: string
): Promise<ABDMStatus> {
  const { data: abdmRecord, error } = await supabase
    .from('patient_abdm_links')
    .select('health_id, linked_at, fhir_compliant, consent_manager_status')
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)
    .maybeSingle()

  if (error || !abdmRecord) {
    return {
      health_id_linked: false,
      fhir_compliant: false,
      consent_manager_status: 'inactive',
    }
  }

  return {
    health_id_linked: true,
    health_id: abdmRecord.health_id,
    linkage_date: abdmRecord.linked_at,
    fhir_compliant: abdmRecord.fhir_compliant === true,
    consent_manager_status: abdmRecord.consent_manager_status as 'active' | 'inactive' | 'pending' || 'inactive',
  }
}

/**
 * Get patient compliance summary for provider view
 * Providers can only view compliance data for their assigned patients
 */
export async function getPatientComplianceSummary(
  supabase: SupabaseClient,
  tenantId: string,
  providerId: string,
  patientId: string
): Promise<{ data: PatientComplianceSummary }> {
  // Verify provider-patient relationship
  const hasRelationship = await verifyProviderPatientRelationship(
    supabase,
    tenantId,
    providerId,
    patientId
  )

  if (!hasRelationship) {
    throw new Error('FORBIDDEN:Provider can only view compliance data for their assigned patients')
  }

  // Authorization check
  const readDecision = await authorizeAccess({
    action: 'patient.read',
    userId: providerId,
    tenantId,
    role: 'provider',
    patientId,
    isPatientSelf: false,
    isAssignedProvider: true,
  })

  if (!readDecision.allowed) {
    throw new Error('FORBIDDEN:Access denied by authorization policy')
  }

  // Fetch compliance data
  const [consent, dpdp, abdm] = await Promise.all([
    fetchConsentStatus(supabase, tenantId, patientId),
    fetchDPDPCompliance(supabase, tenantId, patientId),
    fetchABDMStatus(supabase, tenantId, patientId),
  ])

  // Audit logging
  try {
    await logAuditEvent({
      event_type: 'data_access',
      actor_id: providerId,
      actor_type: 'user',
      tenant_id: tenantId,
      patient_id: patientId,
      resource_type: 'patient_compliance_summary',
      resource_id: patientId,
      action: 'read',
      reason: 'provider_compliance_review',
      data_categories: ['demographic'],
      metadata: {
        consent_status: consent.status,
        dpdp_status: dpdp.overall_status,
        abdm_linked: abdm.health_id_linked,
        summary_version: 'phase17-v1',
      },
    })
  } catch {
    // Audit failures must not break the operation
  }

  return {
    data: {
      patient_id: patientId,
      consent,
      dpdp,
      abdm,
      generated_at: new Date().toISOString(),
    },
  }
}

/**
 * Check consent status for a patient
 */
export async function checkConsentStatus(
  supabase: SupabaseClient,
  tenantId: string,
  patientId: string
): Promise<{ data: ConsentStatus }> {
  const consent = await fetchConsentStatus(supabase, tenantId, patientId)
  return { data: consent }
}

/**
 * Check DPDP compliance for a patient
 */
export async function checkDPDPCompliance(
  supabase: SupabaseClient,
  tenantId: string,
  patientId: string
): Promise<{ data: DPDPCompliance }> {
  const dpdp = await fetchDPDPCompliance(supabase, tenantId, patientId)
  return { data: dpdp }
}

/**
 * Check ABDM status for a patient
 */
export async function checkABDMStatus(
  supabase: SupabaseClient,
  tenantId: string,
  patientId: string
): Promise<{ data: ABDMStatus }> {
  const abdm = await fetchABDMStatus(supabase, tenantId, patientId)
  return { data: abdm }
}
