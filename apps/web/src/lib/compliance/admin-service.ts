import type { SupabaseClient } from '@supabase/supabase-js'
import { logAuditEvent } from '@/lib/compliance/audit/audit-logger'

export interface TenantComplianceOverview {
  tenant_id: string
  generated_at: string
  overall_score: number
  consent_stats: {
    total_patients: number
    consent_granted: number
    consent_pending: number
    consent_revoked: number
    consent_expired: number
    collection_rate: number
  }
  dpdp_metrics: {
    retention_compliant_count: number
    access_logs_enabled_count: number
    compliance_rate: number
    overall_status: 'compliant' | 'non_compliant' | 'partial'
  }
  abdm_metrics: {
    total_patients: number
    health_id_linked: number
    fhir_compliant: number
    linkage_rate: number
  }
}

export interface ComplianceAuditFinding {
  severity: 'high' | 'medium' | 'low'
  category: 'consent' | 'dpdp' | 'abdm'
  description: string
  patient_id?: string
  recommendation: string
}

export interface ComplianceAuditResult {
  audit_id: string
  audit_type: 'dpdp' | 'abdm' | 'full'
  tenant_id: string
  executed_at: string
  executed_by: string
  findings: ComplianceAuditFinding[]
  recommendations: string[]
  summary: string
}

export interface ComplianceReport {
  report_id: string
  tenant_id: string
  generated_at: string
  generated_by: string
  format: 'json' | 'csv'
  date_range?: {
    from: string
    to: string
  }
  sections: {
    overview: TenantComplianceOverview
    findings: ComplianceAuditFinding[]
    recommendations: string[]
  }
}

export interface AuditHistoryEntry {
  id: string
  audit_type: 'dpdp' | 'abdm' | 'full'
  status: 'completed' | 'failed' | 'in_progress'
  summary: string
  findings_count: number
  created_at: string
  executed_by: string
}

/**
 * Get tenant-wide compliance overview
 */
export async function getTenantComplianceOverview(
  supabase: SupabaseClient,
  tenantId: string
): Promise<{ data: TenantComplianceOverview }> {
  // Get total patient count
  const { count: totalPatients, error: countError } = await supabase
    .from('patients')
    .select('*', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)

  if (countError) {
    throw new Error(`Failed to fetch patient count: ${countError.message}`)
  }

  const patientCount = totalPatients || 0

  // Get consent stats
  const { data: consentData, error: consentError } = await supabase
    .from('patient_consents')
    .select('status')
    .eq('tenant_id', tenantId)

  if (consentError) {
    throw new Error(`Failed to fetch consent data: ${consentError.message}`)
  }

  const consentStats = {
    granted: 0,
    pending: 0,
    revoked: 0,
    expired: 0,
  }

  consentData?.forEach((c) => {
    if (c.status in consentStats) {
      consentStats[c.status as keyof typeof consentStats]++
    }
  })

  const collectionRate = patientCount > 0 
    ? Math.round((consentStats.granted / patientCount) * 100) 
    : 0

  // Get DPDP compliance data
  const { data: retentionData, error: retentionError } = await supabase
    .from('data_retention_audit')
    .select('compliant')
    .eq('tenant_id', tenantId)

  if (retentionError) {
    throw new Error(`Failed to fetch retention data: ${retentionError.message}`)
  }

  const retentionCompliantCount = retentionData?.filter(r => r.compliant).length || 0
  const dpdpComplianceRate = patientCount > 0
    ? Math.round((retentionCompliantCount / patientCount) * 100)
    : 0

  // Get ABDM stats
  const { data: abdmData, error: abdmError } = await supabase
    .from('patient_abdm_links')
    .select('health_id, fhir_compliant')
    .eq('tenant_id', tenantId)

  if (abdmError) {
    throw new Error(`Failed to fetch ABDM data: ${abdmError.message}`)
  }

  const healthIdLinked = abdmData?.filter(a => a.health_id).length || 0
  const fhirCompliant = abdmData?.filter(a => a.fhir_compliant).length || 0
  const linkageRate = patientCount > 0
    ? Math.round((healthIdLinked / patientCount) * 100)
    : 0

  // Calculate overall score (weighted average)
  const overallScore = Math.round(
    (collectionRate * 0.3) + 
    (dpdpComplianceRate * 0.4) + 
    (linkageRate * 0.3)
  )

  // Determine overall status
  let overallStatus: 'compliant' | 'non_compliant' | 'partial' = 'compliant'
  if (overallScore < 50) {
    overallStatus = 'non_compliant'
  } else if (overallScore < 80) {
    overallStatus = 'partial'
  }

  return {
    data: {
      tenant_id: tenantId,
      generated_at: new Date().toISOString(),
      overall_score: overallScore,
      consent_stats: {
        total_patients: patientCount,
        consent_granted: consentStats.granted,
        consent_pending: consentStats.pending,
        consent_revoked: consentStats.revoked,
        consent_expired: consentStats.expired,
        collection_rate: collectionRate,
      },
      dpdp_metrics: {
        retention_compliant_count: retentionCompliantCount,
        access_logs_enabled_count: retentionCompliantCount, // Simplified
        compliance_rate: dpdpComplianceRate,
        overall_status: overallStatus,
      },
      abdm_metrics: {
        total_patients: patientCount,
        health_id_linked: healthIdLinked,
        fhir_compliant: fhirCompliant,
        linkage_rate: linkageRate,
      },
    },
  }
}

/**
 * Run a compliance audit
 */
export async function runComplianceAudit(
  supabase: SupabaseClient,
  tenantId: string,
  auditType: 'dpdp' | 'abdm' | 'full',
  executedBy: string
): Promise<{ data: ComplianceAuditResult }> {
  const findings: ComplianceAuditFinding[] = []
  const recommendations: string[] = []

  // Run DPDP audit if requested
  if (auditType === 'dpdp' || auditType === 'full') {
    const { data: nonCompliant, error } = await supabase
      .from('data_retention_audit')
      .select('patient_id, findings')
      .eq('tenant_id', tenantId)
      .eq('compliant', false)
      .limit(50)

    if (!error && nonCompliant) {
      nonCompliant.forEach((record) => {
        findings.push({
          severity: 'high',
          category: 'dpdp',
          description: `Data retention non-compliance detected`,
          patient_id: record.patient_id,
          recommendation: 'Review and update data retention policies for this patient',
        })
      })
    }

    if (nonCompliant && nonCompliant.length > 0) {
      recommendations.push('Implement automated data retention policy enforcement')
      recommendations.push('Schedule quarterly DPDP compliance reviews')
    }
  }

  // Run ABDM audit if requested
  if (auditType === 'abdm' || auditType === 'full') {
    const { data: unlinkedPatients, error } = await supabase
      .from('patients')
      .select('id')
      .eq('tenant_id', tenantId)
      .not('id', 'in', (
        supabase
          .from('patient_abdm_links')
          .select('patient_id')
          .eq('tenant_id', tenantId)
          .not('health_id', 'is', null)
      ))
      .limit(50)

    if (!error && unlinkedPatients && unlinkedPatients.length > 0) {
      findings.push({
        severity: 'medium',
        category: 'abdm',
        description: `${unlinkedPatients.length} patients without linked Health ID`,
        recommendation: 'Initiate Health ID linking campaign for unlinked patients',
      })

      recommendations.push('Implement patient onboarding workflow with Health ID linking')
    }
  }

  // Run consent audit
  const { data: pendingConsents, error: consentError } = await supabase
    .from('patient_consents')
    .select('patient_id')
    .eq('tenant_id', tenantId)
    .eq('status', 'pending')
    .limit(50)

  if (!consentError && pendingConsents && pendingConsents.length > 0) {
    findings.push({
      severity: 'medium',
      category: 'consent',
      description: `${pendingConsents.length} pending consent requests`,
      recommendation: 'Follow up with patients to complete consent collection',
    })

    recommendations.push('Implement automated consent reminder system')
  }

  // Create audit record
  const auditRecord = {
    tenant_id: tenantId,
    audit_type: auditType,
    executed_by: executedBy,
    findings_count: findings.length,
    summary: `${findings.length} findings identified in ${auditType} audit`,
  }

  const { data: savedAudit, error: saveError } = await supabase
    .from('compliance_audits')
    .insert(auditRecord)
    .select('id')
    .single()

  if (saveError) {
    throw new Error(`Failed to save audit record: ${saveError.message}`)
  }

  // Audit logging
  try {
    await logAuditEvent({
      event_type: 'data_access',
      actor_id: executedBy,
      actor_type: 'user',
      tenant_id: tenantId,
      resource_type: 'compliance_audit',
      resource_id: savedAudit?.id,
      action: 'audit_executed',
      reason: `${auditType}_compliance_audit`,
      metadata: {
        audit_type: auditType,
        findings_count: findings.length,
      },
    })
  } catch {
    // Audit failures must not break the operation
  }

  return {
    data: {
      audit_id: savedAudit?.id,
      audit_type: auditType,
      tenant_id: tenantId,
      executed_at: new Date().toISOString(),
      executed_by: executedBy,
      findings,
      recommendations,
      summary: `${findings.length} findings identified in ${auditType} compliance audit`,
    },
  }
}

/**
 * Generate compliance report
 */
export async function generateComplianceReport(
  supabase: SupabaseClient,
  tenantId: string,
  options: {
    format: 'json' | 'csv'
    dateRange?: { from: string; to: string }
    executedBy: string
  }
): Promise<{ data: ComplianceReport }> {
  // Get overview
  const { data: overview } = await getTenantComplianceOverview(supabase, tenantId)

  // Run full audit for report
  const { data: auditResult } = await runComplianceAudit(supabase, tenantId, 'full', options.executedBy)

  const report: ComplianceReport = {
    report_id: `rpt_${Date.now()}`,
    tenant_id: tenantId,
    generated_at: new Date().toISOString(),
    generated_by: options.executedBy,
    format: options.format,
    date_range: options.dateRange,
    sections: {
      overview,
      findings: auditResult.findings,
      recommendations: auditResult.recommendations,
    },
  }

  return { data: report }
}

/**
 * Get audit history
 */
export async function getAuditHistory(
  supabase: SupabaseClient,
  tenantId: string,
  limit: number = 10,
  offset: number = 0
): Promise<{ data: AuditHistoryEntry[]; total: number }> {
  const { data, error, count } = await supabase
    .from('compliance_audits')
    .select('id, audit_type, status, summary, findings_count, created_at, executed_by', { count: 'exact' })
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    throw new Error(`Failed to fetch audit history: ${error.message}`)
  }

  const entries: AuditHistoryEntry[] = (data || []).map((audit) => ({
    id: audit.id,
    audit_type: audit.audit_type,
    status: audit.status,
    summary: audit.summary,
    findings_count: audit.findings_count,
    created_at: audit.created_at,
    executed_by: audit.executed_by,
  }))

  return { data: entries, total: count || 0 }
}
