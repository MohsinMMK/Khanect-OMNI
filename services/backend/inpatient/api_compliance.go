package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Compliance DPDP ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-dpdp auth
func (s *Service) ListComplianceDPDP(ctx context.Context) (*ComplianceDPDPListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, consent_type, consent_given, consent_date, withdrawal_date, purpose, data_elements, retention_period_days, dpdp_version, status, created_at, updated_at FROM compliance_dpdp WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list DPDP compliance"}
	}
	defer rows.Close()
	var items []ComplianceDPDP
	for rows.Next() {
		var i ComplianceDPDP
		var patientID sql.Null[uuid.UUID]
		var consentDate, withdrawalDate sql.Null[time.Time]
		var retentionPeriodDays sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &patientID, &i.ConsentType, &i.ConsentGiven, &consentDate, &withdrawalDate, &i.Purpose, &i.DataElements, &retentionPeriodDays, &i.DPDPVersion, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan DPDP compliance"}
		}
		if patientID.Valid {
			i.PatientID = &patientID.V
		}
		if consentDate.Valid {
			i.ConsentDate = &consentDate.V
		}
		if withdrawalDate.Valid {
			i.WithdrawalDate = &withdrawalDate.V
		}
		if retentionPeriodDays.Valid {
			i.RetentionPeriodDays = &retentionPeriodDays.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate DPDP compliance"}
	}
	return &ComplianceDPDPListResponse{Data: items}, nil
}

// ── 02 Compliance Data Retention ─────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-data-retention auth
func (s *Service) ListComplianceDataRetention(ctx context.Context) (*ComplianceDataRetentionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, policy_name, data_category, retention_period_days, archive_after_days, delete_after_days, legal_hold, applicable_regulations, is_active, created_by, created_at, updated_at FROM compliance_data_retention WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list data retention"}
	}
	defer rows.Close()
	var items []ComplianceDataRetention
	for rows.Next() {
		var i ComplianceDataRetention
		var archiveAfterDays, deleteAfterDays sql.Null[int]
		var createdBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PolicyName, &i.DataCategory, &i.RetentionPeriodDays, &archiveAfterDays, &deleteAfterDays, &i.LegalHold, &i.ApplicableRegulations, &i.IsActive, &createdBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan data retention"}
		}
		if archiveAfterDays.Valid {
			i.ArchiveAfterDays = &archiveAfterDays.V
		}
		if deleteAfterDays.Valid {
			i.DeleteAfterDays = &deleteAfterDays.V
		}
		if createdBy.Valid {
			i.CreatedBy = &createdBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate data retention"}
	}
	return &ComplianceDataRetentionListResponse{Data: items}, nil
}

// ── 03 Compliance Consent Audit ──────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-consent-audit auth
func (s *Service) ListComplianceConsentAudit(ctx context.Context) (*ComplianceConsentAuditListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, consent_id, action, performed_by, performed_at, ip_address, user_agent, notes, created_at FROM compliance_consent_audit WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list consent audit"}
	}
	defer rows.Close()
	var items []ComplianceConsentAudit
	for rows.Next() {
		var i ComplianceConsentAudit
		var consentID, performedBy sql.Null[uuid.UUID]
		var ipAddress, userAgent, notes sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &consentID, &i.Action, &performedBy, &i.PerformedAt, &ipAddress, &userAgent, &notes, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan consent audit"}
		}
		if consentID.Valid {
			i.ConsentID = &consentID.V
		}
		if performedBy.Valid {
			i.PerformedBy = &performedBy.V
		}
		if ipAddress.Valid {
			i.IPAddress = &ipAddress.V
		}
		if userAgent.Valid {
			i.UserAgent = &userAgent.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate consent audit"}
	}
	return &ComplianceConsentAuditListResponse{Data: items}, nil
}

// ── 04 Compliance NABH Docs ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-nabh-docs auth
func (s *Service) ListComplianceNABHDocs(ctx context.Context) (*ComplianceNABHDocListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, standard_code, standard_name, objective, evidence_required, evidence_provided, compliance_status, assessed_by, assessed_at, next_assessment_date, remarks, created_at, updated_at FROM compliance_nabh_docs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list NABH docs"}
	}
	defer rows.Close()
	var items []ComplianceNABHDoc
	for rows.Next() {
		var i ComplianceNABHDoc
		var evidenceRequired, evidenceProvided, remarks sql.Null[string]
		var assessedBy sql.Null[uuid.UUID]
		var assessedAt, nextAssessmentDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StandardCode, &i.StandardName, &i.Objective, &evidenceRequired, &evidenceProvided, &i.ComplianceStatus, &assessedBy, &assessedAt, &nextAssessmentDate, &remarks, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan NABH doc"}
		}
		if evidenceRequired.Valid {
			i.EvidenceRequired = &evidenceRequired.V
		}
		if evidenceProvided.Valid {
			i.EvidenceProvided = &evidenceProvided.V
		}
		if assessedBy.Valid {
			i.AssessedBy = &assessedBy.V
		}
		if assessedAt.Valid {
			i.AssessedAt = &assessedAt.V
		}
		if nextAssessmentDate.Valid {
			i.NextAssessmentDate = &nextAssessmentDate.V
		}
		if remarks.Valid {
			i.Remarks = &remarks.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate NABH docs"}
	}
	return &ComplianceNABHDocListResponse{Data: items}, nil
}

// ── 05 Compliance JCI Docs ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-jci-docs auth
func (s *Service) ListComplianceJCIDocs(ctx context.Context) (*ComplianceJCIDocListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, chapter, standard, measurable_element, requirement, implementation_status, evidence_documents, responsible_person, target_date, completed_date, created_at, updated_at FROM compliance_jci_docs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list JCI docs"}
	}
	defer rows.Close()
	var items []ComplianceJCIDoc
	for rows.Next() {
		var i ComplianceJCIDoc
		var responsiblePerson sql.Null[uuid.UUID]
		var targetDate, completedDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Chapter, &i.Standard, &i.MeasurableElement, &i.Requirement, &i.ImplementationStatus, &i.EvidenceDocuments, &responsiblePerson, &targetDate, &completedDate, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan JCI doc"}
		}
		if responsiblePerson.Valid {
			i.ResponsiblePerson = &responsiblePerson.V
		}
		if targetDate.Valid {
			i.TargetDate = &targetDate.V
		}
		if completedDate.Valid {
			i.CompletedDate = &completedDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate JCI docs"}
	}
	return &ComplianceJCIDocListResponse{Data: items}, nil
}

// ── 06 Compliance ISO Docs ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-iso-docs auth
func (s *Service) ListComplianceISODocs(ctx context.Context) (*ComplianceISODocListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, iso_standard, clause, requirement, current_status, gap_analysis, action_plan, responsible_person, target_date, completion_date, created_at, updated_at FROM compliance_iso_docs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ISO docs"}
	}
	defer rows.Close()
	var items []ComplianceISODoc
	for rows.Next() {
		var i ComplianceISODoc
		var gapAnalysis, actionPlan sql.Null[string]
		var responsiblePerson sql.Null[uuid.UUID]
		var targetDate, completionDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ISOStandard, &i.Clause, &i.Requirement, &i.CurrentStatus, &gapAnalysis, &actionPlan, &responsiblePerson, &targetDate, &completionDate, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ISO doc"}
		}
		if gapAnalysis.Valid {
			i.GapAnalysis = &gapAnalysis.V
		}
		if actionPlan.Valid {
			i.ActionPlan = &actionPlan.V
		}
		if responsiblePerson.Valid {
			i.ResponsiblePerson = &responsiblePerson.V
		}
		if targetDate.Valid {
			i.TargetDate = &targetDate.V
		}
		if completionDate.Valid {
			i.CompletionDate = &completionDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ISO docs"}
	}
	return &ComplianceISODocListResponse{Data: items}, nil
}

// ── 07 Compliance Breach Response ────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-breach-response auth
func (s *Service) ListComplianceBreachResponse(ctx context.Context) (*ComplianceBreachResponseListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, breach_id, breach_type, severity, description, affected_records_count, affected_patients_count, discovered_at, reported_at, containment_actions, remediation_actions, status, reported_to_regulator, dpdp_notified, created_at, updated_at FROM compliance_breach_response WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list breach response"}
	}
	defer rows.Close()
	var items []ComplianceBreachResponse
	for rows.Next() {
		var i ComplianceBreachResponse
		var affectedRecordsCount, affectedPatientsCount sql.Null[int]
		var reportedAt sql.Null[time.Time]
		var containmentActions, remediationActions sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.BreachID, &i.BreachType, &i.Severity, &i.Description, &affectedRecordsCount, &affectedPatientsCount, &i.DiscoveredAt, &reportedAt, &containmentActions, &remediationActions, &i.Status, &i.ReportedToRegulator, &i.DPDPNotified, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan breach response"}
		}
		if affectedRecordsCount.Valid {
			i.AffectedRecordsCount = &affectedRecordsCount.V
		}
		if affectedPatientsCount.Valid {
			i.AffectedPatientsCount = &affectedPatientsCount.V
		}
		if reportedAt.Valid {
			i.ReportedAt = &reportedAt.V
		}
		if containmentActions.Valid {
			i.ContainmentActions = &containmentActions.V
		}
		if remediationActions.Valid {
			i.RemediationActions = &remediationActions.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate breach response"}
	}
	return &ComplianceBreachResponseListResponse{Data: items}, nil
}

// ── 08 Compliance Risk Register ──────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-risk-register auth
func (s *Service) ListComplianceRiskRegister(ctx context.Context) (*ComplianceRiskRegisterListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, risk_id, risk_description, risk_category, likelihood, impact, risk_score, risk_level, mitigation_strategy, risk_owner, review_date, status, created_at, updated_at FROM compliance_risk_register WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list risk register"}
	}
	defer rows.Close()
	var items []ComplianceRiskRegister
	for rows.Next() {
		var i ComplianceRiskRegister
		var mitigationStrategy sql.Null[string]
		var riskOwner sql.Null[uuid.UUID]
		var reviewDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RiskID, &i.RiskDescription, &i.RiskCategory, &i.Likelihood, &i.Impact, &i.RiskScore, &i.RiskLevel, &mitigationStrategy, &riskOwner, &reviewDate, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan risk register"}
		}
		if mitigationStrategy.Valid {
			i.MitigationStrategy = &mitigationStrategy.V
		}
		if riskOwner.Valid {
			i.RiskOwner = &riskOwner.V
		}
		if reviewDate.Valid {
			i.ReviewDate = &reviewDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate risk register"}
	}
	return &ComplianceRiskRegisterListResponse{Data: items}, nil
}

// ── 09 Compliance Policies ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-policies auth
func (s *Service) ListCompliancePolicies(ctx context.Context) (*CompliancePolicyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, policy_name, policy_category, version, effective_date, review_date, expiry_date, content, approved_by, approved_at, status, created_at, updated_at FROM compliance_policies WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list policies"}
	}
	defer rows.Close()
	var items []CompliancePolicy
	for rows.Next() {
		var i CompliancePolicy
		var reviewDate, expiryDate sql.Null[time.Time]
		var content sql.Null[string]
		var approvedBy sql.Null[uuid.UUID]
		var approvedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PolicyName, &i.PolicyCategory, &i.Version, &i.EffectiveDate, &reviewDate, &expiryDate, &content, &approvedBy, &approvedAt, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan policy"}
		}
		if reviewDate.Valid {
			i.ReviewDate = &reviewDate.V
		}
		if expiryDate.Valid {
			i.ExpiryDate = &expiryDate.V
		}
		if content.Valid {
			i.Content = &content.V
		}
		if approvedBy.Valid {
			i.ApprovedBy = &approvedBy.V
		}
		if approvedAt.Valid {
			i.ApprovedAt = &approvedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate policies"}
	}
	return &CompliancePolicyListResponse{Data: items}, nil
}

// ── 10 Compliance Training ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-training auth
func (s *Service) ListComplianceTraining(ctx context.Context) (*ComplianceTrainingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, training_name, training_type, description, target_roles, frequency_months, completion_deadline, status, created_by, created_at, updated_at FROM compliance_training WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list training"}
	}
	defer rows.Close()
	var items []ComplianceTraining
	for rows.Next() {
		var i ComplianceTraining
		var description sql.Null[string]
		var frequencyMonths sql.Null[int]
		var completionDeadline sql.Null[time.Time]
		var createdBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TrainingName, &i.TrainingType, &description, &i.TargetRoles, &frequencyMonths, &completionDeadline, &i.Status, &createdBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan training"}
		}
		if description.Valid {
			i.Description = &description.V
		}
		if frequencyMonths.Valid {
			i.FrequencyMonths = &frequencyMonths.V
		}
		if completionDeadline.Valid {
			i.CompletionDeadline = &completionDeadline.V
		}
		if createdBy.Valid {
			i.CreatedBy = &createdBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate training"}
	}
	return &ComplianceTrainingListResponse{Data: items}, nil
}

// ── 11 Compliance Audit Schedule ─────────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-audit-schedule auth
func (s *Service) ListComplianceAuditSchedule(ctx context.Context) (*ComplianceAuditScheduleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, audit_name, audit_type, scope, scheduled_date, duration_days, lead_auditor, audit_team, department_scope, status, findings_count, created_at, updated_at FROM compliance_audit_schedule WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list audit schedule"}
	}
	defer rows.Close()
	var items []ComplianceAuditSchedule
	for rows.Next() {
		var i ComplianceAuditSchedule
		var scope sql.Null[string]
		var leadAuditor sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AuditName, &i.AuditType, &scope, &i.ScheduledDate, &i.DurationDays, &leadAuditor, &i.AuditTeam, &i.DepartmentScope, &i.Status, &i.FindingsCount, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan audit schedule"}
		}
		if scope.Valid {
			i.Scope = &scope.V
		}
		if leadAuditor.Valid {
			i.LeadAuditor = &leadAuditor.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate audit schedule"}
	}
	return &ComplianceAuditScheduleListResponse{Data: items}, nil
}

// ── 12 Compliance Corrective Actions ─────────────────────────────────

//encore:api method=GET path=/inpatient/compliance-corrective-actions auth
func (s *Service) ListComplianceCorrectiveActions(ctx context.Context) (*ComplianceCorrectiveActionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, action_id, source_type, source_id, description, root_cause, corrective_action, preventive_action, assigned_to, due_date, completed_date, verification_method, effectiveness_review, status, created_at, updated_at FROM compliance_corrective_actions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list corrective actions"}
	}
	defer rows.Close()
	var items []ComplianceCorrectiveAction
	for rows.Next() {
		var i ComplianceCorrectiveAction
		var sourceID, assignedTo sql.Null[uuid.UUID]
		var rootCause, preventiveAction, verificationMethod, effectivenessReview sql.Null[string]
		var dueDate, completedDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ActionID, &i.SourceType, &sourceID, &i.Description, &rootCause, &i.CorrectiveAction, &preventiveAction, &assignedTo, &dueDate, &completedDate, &verificationMethod, &effectivenessReview, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan corrective action"}
		}
		if sourceID.Valid {
			i.SourceID = &sourceID.V
		}
		if rootCause.Valid {
			i.RootCause = &rootCause.V
		}
		if preventiveAction.Valid {
			i.PreventiveAction = &preventiveAction.V
		}
		if assignedTo.Valid {
			i.AssignedTo = &assignedTo.V
		}
		if dueDate.Valid {
			i.DueDate = &dueDate.V
		}
		if completedDate.Valid {
			i.CompletedDate = &completedDate.V
		}
		if verificationMethod.Valid {
			i.VerificationMethod = &verificationMethod.V
		}
		if effectivenessReview.Valid {
			i.EffectivenessReview = &effectivenessReview.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate corrective actions"}
	}
	return &ComplianceCorrectiveActionListResponse{Data: items}, nil
}
