package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 EMR Problem Lists ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-problem-lists auth
func (s *Service) ListEMRProblemLists(ctx context.Context) (*EMRProblemListListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, problem_description, icd_code, onset_date, status, severity, recorded_by, notes, created_at, updated_at FROM emr_problem_lists WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list problem lists"}
	}
	defer rows.Close()
	var items []EMRProblemList
	for rows.Next() {
		var i EMRProblemList
		var icdCode, severity, notes sql.Null[string]
		var onsetDate sql.Null[time.Time]
		var recordedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.ProblemDescription, &icdCode, &onsetDate, &i.Status, &severity, &recordedBy, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan problem list"}
		}
		if icdCode.Valid {
			i.ICDCode = &icdCode.V
		}
		if onsetDate.Valid {
			i.OnsetDate = &onsetDate.V
		}
		if severity.Valid {
			i.Severity = &severity.V
		}
		if recordedBy.Valid {
			i.RecordedBy = &recordedBy.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate problem lists"}
	}
	return &EMRProblemListListResponse{Data: items}, nil
}

// ── 02 EMR Allergy Alerts ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-allergy-alerts auth
func (s *Service) ListEMRAllergyAlerts(ctx context.Context) (*EMRAllergyAlertListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, allergen, allergen_type, reaction_description, severity, onset_date, verified_by, status, created_at, updated_at FROM emr_allergy_alerts WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list allergy alerts"}
	}
	defer rows.Close()
	var items []EMRAllergyAlert
	for rows.Next() {
		var i EMRAllergyAlert
		var allergenType sql.Null[string]
		var onsetDate sql.Null[time.Time]
		var verifiedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.Allergen, &allergenType, &i.ReactionDescription, &i.Severity, &onsetDate, &verifiedBy, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan allergy alert"}
		}
		if allergenType.Valid {
			i.AllergenType = &allergenType.V
		}
		if onsetDate.Valid {
			i.OnsetDate = &onsetDate.V
		}
		if verifiedBy.Valid {
			i.VerifiedBy = &verifiedBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate allergy alerts"}
	}
	return &EMRAllergyAlertListResponse{Data: items}, nil
}

// ── 03 EMR Medication History ────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-medication-history auth
func (s *Service) ListEMRMedicationHistory(ctx context.Context) (*EMRMedicationHistoryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, medication_name, generic_name, dosage, route, frequency, prescribed_by, prescribed_date, start_date, end_date, status, indication, notes, created_at, updated_at FROM emr_medication_history WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medication history"}
	}
	defer rows.Close()
	var items []EMRMedicationHistory
	for rows.Next() {
		var i EMRMedicationHistory
		var genericName, dosage, route, frequency, indication, notes sql.Null[string]
		var prescribedBy sql.Null[uuid.UUID]
		var prescribedDate, startDate, endDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.MedicationName, &genericName, &dosage, &route, &frequency, &prescribedBy, &prescribedDate, &startDate, &endDate, &i.Status, &indication, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medication history"}
		}
		if genericName.Valid {
			i.GenericName = &genericName.V
		}
		if dosage.Valid {
			i.Dosage = &dosage.V
		}
		if route.Valid {
			i.Route = &route.V
		}
		if frequency.Valid {
			i.Frequency = &frequency.V
		}
		if prescribedBy.Valid {
			i.PrescribedBy = &prescribedBy.V
		}
		if prescribedDate.Valid {
			i.PrescribedDate = &prescribedDate.V
		}
		if startDate.Valid {
			i.StartDate = &startDate.V
		}
		if endDate.Valid {
			i.EndDate = &endDate.V
		}
		if indication.Valid {
			i.Indication = &indication.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medication history"}
	}
	return &EMRMedicationHistoryListResponse{Data: items}, nil
}

// ── 04 EMR Immunization Records ──────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-immunization-records auth
func (s *Service) ListEMRImmunizationRecords(ctx context.Context) (*EMRImmunizationRecordListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, vaccine_name, vaccine_code, dose_number, administration_date, administering_provider, lot_number, expiration_date, site, route, reaction, next_due_date, status, created_at, updated_at FROM emr_immunization_records WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list immunization records"}
	}
	defer rows.Close()
	var items []EMRImmunizationRecord
	for rows.Next() {
		var i EMRImmunizationRecord
		var vaccineCode, lotNumber, site, route, reaction sql.Null[string]
		var doseNumber sql.Null[int]
		var administeringProvider sql.Null[uuid.UUID]
		var expirationDate, nextDueDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.VaccineName, &vaccineCode, &doseNumber, &i.AdministrationDate, &administeringProvider, &lotNumber, &expirationDate, &site, &route, &reaction, &nextDueDate, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan immunization record"}
		}
		if vaccineCode.Valid {
			i.VaccineCode = &vaccineCode.V
		}
		if doseNumber.Valid {
			i.DoseNumber = &doseNumber.V
		}
		if administeringProvider.Valid {
			i.AdministeringProvider = &administeringProvider.V
		}
		if lotNumber.Valid {
			i.LotNumber = &lotNumber.V
		}
		if expirationDate.Valid {
			i.ExpirationDate = &expirationDate.V
		}
		if site.Valid {
			i.Site = &site.V
		}
		if route.Valid {
			i.Route = &route.V
		}
		if reaction.Valid {
			i.Reaction = &reaction.V
		}
		if nextDueDate.Valid {
			i.NextDueDate = &nextDueDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate immunization records"}
	}
	return &EMRImmunizationRecordListResponse{Data: items}, nil
}

// ── 05 EMR Clinical Notes ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-clinical-notes auth
func (s *Service) ListEMRClinicalNotes(ctx context.Context) (*EMRClinicalNoteListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, encounter_id, note_type, chief_complaint, history_of_present_illness, assessment, plan, subjective, objective, author_id, cosigner_id, status, signed_at, created_at, updated_at FROM emr_clinical_notes WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list clinical notes"}
	}
	defer rows.Close()
	var items []EMRClinicalNote
	for rows.Next() {
		var i EMRClinicalNote
		var encounterID, cosignerID sql.Null[uuid.UUID]
		var chiefComplaint, historyOfPresentIllness, assessment, plan, subjective, objective sql.Null[string]
		var signedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &encounterID, &i.NoteType, &chiefComplaint, &historyOfPresentIllness, &assessment, &plan, &subjective, &objective, &i.AuthorID, &cosignerID, &i.Status, &signedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan clinical note"}
		}
		if encounterID.Valid {
			i.EncounterID = &encounterID.V
		}
		if chiefComplaint.Valid {
			i.ChiefComplaint = &chiefComplaint.V
		}
		if historyOfPresentIllness.Valid {
			i.HistoryOfPresentIllness = &historyOfPresentIllness.V
		}
		if assessment.Valid {
			i.Assessment = &assessment.V
		}
		if plan.Valid {
			i.Plan = &plan.V
		}
		if subjective.Valid {
			i.Subjective = &subjective.V
		}
		if objective.Valid {
			i.Objective = &objective.V
		}
		if cosignerID.Valid {
			i.CosignerID = &cosignerID.V
		}
		if signedAt.Valid {
			i.SignedAt = &signedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate clinical notes"}
	}
	return &EMRClinicalNoteListResponse{Data: items}, nil
}

// ── 06 EMR Digital Signatures ────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-digital-signatures auth
func (s *Service) ListEMRDigitalSignatures(ctx context.Context) (*EMRDigitalSignatureListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, document_id, document_type, signer_id, signature_hash, signed_at, ip_address, user_agent, validity_status, created_at FROM emr_digital_signatures WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list digital signatures"}
	}
	defer rows.Close()
	var items []EMRDigitalSignature
	for rows.Next() {
		var i EMRDigitalSignature
		var ipAddress, userAgent sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DocumentID, &i.DocumentType, &i.SignerID, &i.SignatureHash, &i.SignedAt, &ipAddress, &userAgent, &i.ValidityStatus, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan digital signature"}
		}
		if ipAddress.Valid {
			i.IPAddress = &ipAddress.V
		}
		if userAgent.Valid {
			i.UserAgent = &userAgent.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate digital signatures"}
	}
	return &EMRDigitalSignatureListResponse{Data: items}, nil
}

// ── 07 EMR Encounter Summaries ───────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-encounter-summaries auth
func (s *Service) ListEMREncounterSummaries(ctx context.Context) (*EMREncounterSummaryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, encounter_id, encounter_type, encounter_date, provider_id, department, chief_complaint, diagnosis, procedures, medications, follow_up_instructions, discharge_disposition, summary_text, created_at, updated_at FROM emr_encounter_summaries WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list encounter summaries"}
	}
	defer rows.Close()
	var items []EMREncounterSummary
	for rows.Next() {
		var i EMREncounterSummary
		var providerID sql.Null[uuid.UUID]
		var department, chiefComplaint, diagnosis, procedures, medications, followUpInstructions, dischargeDisposition, summaryText sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.EncounterID, &i.EncounterType, &i.EncounterDate, &providerID, &department, &chiefComplaint, &diagnosis, &procedures, &medications, &followUpInstructions, &dischargeDisposition, &summaryText, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan encounter summary"}
		}
		if providerID.Valid {
			i.ProviderID = &providerID.V
		}
		if department.Valid {
			i.Department = &department.V
		}
		if chiefComplaint.Valid {
			i.ChiefComplaint = &chiefComplaint.V
		}
		if diagnosis.Valid {
			i.Diagnosis = &diagnosis.V
		}
		if procedures.Valid {
			i.Procedures = &procedures.V
		}
		if medications.Valid {
			i.Medications = &medications.V
		}
		if followUpInstructions.Valid {
			i.FollowUpInstructions = &followUpInstructions.V
		}
		if dischargeDisposition.Valid {
			i.DischargeDisposition = &dischargeDisposition.V
		}
		if summaryText.Valid {
			i.SummaryText = &summaryText.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate encounter summaries"}
	}
	return &EMREncounterSummaryListResponse{Data: items}, nil
}

// ── 08 EMR Care Transitions ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-care-transitions auth
func (s *Service) ListEMRCareTransitions(ctx context.Context) (*EMRCareTransitionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, from_location, to_location, transition_type, transition_date, handoff_provider_id, receiving_provider_id, handoff_notes, critical_items, medications_reconciled, status, created_at, updated_at FROM emr_care_transitions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list care transitions"}
	}
	defer rows.Close()
	var items []EMRCareTransition
	for rows.Next() {
		var i EMRCareTransition
		var handoffProviderID, receivingProviderID sql.Null[uuid.UUID]
		var handoffNotes, criticalItems sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.FromLocation, &i.ToLocation, &i.TransitionType, &i.TransitionDate, &handoffProviderID, &receivingProviderID, &handoffNotes, &criticalItems, &i.MedicationsReconciled, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan care transition"}
		}
		if handoffProviderID.Valid {
			i.HandoffProviderID = &handoffProviderID.V
		}
		if receivingProviderID.Valid {
			i.ReceivingProviderID = &receivingProviderID.V
		}
		if handoffNotes.Valid {
			i.HandoffNotes = &handoffNotes.V
		}
		if criticalItems.Valid {
			i.CriticalItems = &criticalItems.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate care transitions"}
	}
	return &EMRCareTransitionListResponse{Data: items}, nil
}

// ── 09 EMR Document Versions ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-document-versions auth
func (s *Service) ListEMRDocumentVersions(ctx context.Context) (*EMRDocumentVersionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, document_id, document_type, version_number, content, content_hash, changes_summary, changed_by, change_reason, is_current, created_at FROM emr_document_versions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list document versions"}
	}
	defer rows.Close()
	var items []EMRDocumentVersion
	for rows.Next() {
		var i EMRDocumentVersion
		var content, contentHash, changesSummary, changeReason sql.Null[string]
		var changedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DocumentID, &i.DocumentType, &i.VersionNumber, &content, &contentHash, &changesSummary, &changedBy, &changeReason, &i.IsCurrent, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan document version"}
		}
		if content.Valid {
			i.Content = &content.V
		}
		if contentHash.Valid {
			i.ContentHash = &contentHash.V
		}
		if changesSummary.Valid {
			i.ChangesSummary = &changesSummary.V
		}
		if changedBy.Valid {
			i.ChangedBy = &changedBy.V
		}
		if changeReason.Valid {
			i.ChangeReason = &changeReason.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate document versions"}
	}
	return &EMRDocumentVersionListResponse{Data: items}, nil
}

// ── 10 EMR Audit Trails ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-audit-trails auth
func (s *Service) ListEMRAuditTrails(ctx context.Context) (*EMRAuditTrailListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, record_id, record_type, action, performed_by, performed_at, ip_address, user_agent, old_values, new_values, access_reason, created_at FROM emr_audit_trails WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list audit trails"}
	}
	defer rows.Close()
	var items []EMRAuditTrail
	for rows.Next() {
		var i EMRAuditTrail
		var patientID, performedBy sql.Null[uuid.UUID]
		var ipAddress, userAgent, accessReason sql.Null[string]
		var oldValues, newValues []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &patientID, &i.RecordID, &i.RecordType, &i.Action, &performedBy, &i.PerformedAt, &ipAddress, &userAgent, &oldValues, &newValues, &accessReason, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan audit trail"}
		}
		if patientID.Valid {
			i.PatientID = &patientID.V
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
		if len(oldValues) > 0 {
			i.OldValues = oldValues
		}
		if len(newValues) > 0 {
			i.NewValues = newValues
		}
		if accessReason.Valid {
			i.AccessReason = &accessReason.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate audit trails"}
	}
	return &EMRAuditTrailListResponse{Data: items}, nil
}

// ── 11 EMR Data Exports ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-data-exports auth
func (s *Service) ListEMRDataExports(ctx context.Context) (*EMRDataExportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, export_type, export_format, sections, requested_by, request_reason, status, file_url, completed_at, created_at, updated_at FROM emr_data_exports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list data exports"}
	}
	defer rows.Close()
	var items []EMRDataExport
	for rows.Next() {
		var i EMRDataExport
		var patientID, requestedBy sql.Null[uuid.UUID]
		var requestReason, fileURL sql.Null[string]
		var completedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &patientID, &i.ExportType, &i.ExportFormat, &i.Sections, &requestedBy, &requestReason, &i.Status, &fileURL, &completedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan data export"}
		}
		if patientID.Valid {
			i.PatientID = &patientID.V
		}
		if requestedBy.Valid {
			i.RequestedBy = &requestedBy.V
		}
		if requestReason.Valid {
			i.RequestReason = &requestReason.V
		}
		if fileURL.Valid {
			i.FileURL = &fileURL.V
		}
		if completedAt.Valid {
			i.CompletedAt = &completedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate data exports"}
	}
	return &EMRDataExportListResponse{Data: items}, nil
}

// ── 12 EMR Patient Portals ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/emr-patient-portals auth
func (s *Service) ListEMRPatientPortals(ctx context.Context) (*EMRPatientPortalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, portal_access_enabled, access_level, last_login, preferred_language, communication_preferences, emergency_contact_name, emergency_contact_phone, emergency_contact_relationship, status, created_at, updated_at FROM emr_patient_portals WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list patient portals"}
	}
	defer rows.Close()
	var items []EMRPatientPortal
	for rows.Next() {
		var i EMRPatientPortal
		var lastLogin sql.Null[time.Time]
		var preferredLanguage, emergencyContactName, emergencyContactPhone, emergencyContactRelationship sql.Null[string]
		var communicationPreferences []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.PortalAccessEnabled, &i.AccessLevel, &lastLogin, &preferredLanguage, &communicationPreferences, &emergencyContactName, &emergencyContactPhone, &emergencyContactRelationship, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan patient portal"}
		}
		if lastLogin.Valid {
			i.LastLogin = &lastLogin.V
		}
		if preferredLanguage.Valid {
			i.PreferredLanguage = &preferredLanguage.V
		}
		if len(communicationPreferences) > 0 {
			i.CommunicationPreferences = communicationPreferences
		}
		if emergencyContactName.Valid {
			i.EmergencyContactName = &emergencyContactName.V
		}
		if emergencyContactPhone.Valid {
			i.EmergencyContactPhone = &emergencyContactPhone.V
		}
		if emergencyContactRelationship.Valid {
			i.EmergencyContactRelationship = &emergencyContactRelationship.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate patient portals"}
	}
	return &EMRPatientPortalListResponse{Data: items}, nil
}
