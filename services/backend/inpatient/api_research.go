package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Research Studies ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/research-studies auth
func (s *Service) ListResearchStudies(ctx context.Context) (*ResearchStudyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_title, study_code, protocol_number, phase, status, sponsor, principal_investigator_id, start_date, end_date, target_enrollment, actual_enrollment, description, created_at, updated_at FROM research_studies WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list research studies"}
	}
	defer rows.Close()
	var items []ResearchStudy
	for rows.Next() {
		var i ResearchStudy
		var protocolNumber, phase, sponsor, description sql.Null[string]
		var principalInvestigatorID sql.Null[uuid.UUID]
		var startDate, endDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyTitle, &i.StudyCode, &protocolNumber, &phase, &i.Status, &sponsor, &principalInvestigatorID, &startDate, &endDate, &i.TargetEnrollment, &i.ActualEnrollment, &description, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan research study"}
		}
		if protocolNumber.Valid {
			i.ProtocolNumber = &protocolNumber.V
		}
		if phase.Valid {
			i.Phase = &phase.V
		}
		if sponsor.Valid {
			i.Sponsor = &sponsor.V
		}
		if principalInvestigatorID.Valid {
			i.PrincipalInvestigatorID = &principalInvestigatorID.V
		}
		if startDate.Valid {
			i.StartDate = &startDate.V
		}
		if endDate.Valid {
			i.EndDate = &endDate.V
		}
		if description.Valid {
			i.Description = &description.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate research studies"}
	}
	return &ResearchStudyListResponse{Data: items}, nil
}

// ── 02 Research Participants ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/research-participants auth
func (s *Service) ListResearchParticipants(ctx context.Context) (*ResearchParticipantListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, patient_id, participant_code, enrollment_date, status, withdrawal_reason, created_at, updated_at FROM research_participants WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list research participants"}
	}
	defer rows.Close()
	var items []ResearchParticipant
	for rows.Next() {
		var i ResearchParticipant
		var withdrawalReason sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.PatientID, &i.ParticipantCode, &i.EnrollmentDate, &i.Status, &withdrawalReason, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan research participant"}
		}
		if withdrawalReason.Valid {
			i.WithdrawalReason = &withdrawalReason.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate research participants"}
	}
	return &ResearchParticipantListResponse{Data: items}, nil
}

// ── 03 Research Informed Consent ─────────────────────────────────────

//encore:api method=GET path=/inpatient/research-informed-consent auth
func (s *Service) ListResearchInformedConsent(ctx context.Context) (*ResearchInformedConsentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, participant_id, consent_version, consent_date, consent_status, consent_document_url, witness_id, notes, created_at, updated_at FROM research_informed_consent WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list informed consent"}
	}
	defer rows.Close()
	var items []ResearchInformedConsent
	for rows.Next() {
		var i ResearchInformedConsent
		var consentDocumentURL, notes sql.Null[string]
		var witnessID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.ParticipantID, &i.ConsentVersion, &i.ConsentDate, &i.ConsentStatus, &consentDocumentURL, &witnessID, &notes, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan informed consent"}
		}
		if consentDocumentURL.Valid {
			i.ConsentDocumentURL = &consentDocumentURL.V
		}
		if witnessID.Valid {
			i.WitnessID = &witnessID.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate informed consent"}
	}
	return &ResearchInformedConsentListResponse{Data: items}, nil
}

// ── 04 Research Adverse Events ───────────────────────────────────────

//encore:api method=GET path=/inpatient/research-adverse-events auth
func (s *Service) ListResearchAdverseEvents(ctx context.Context) (*ResearchAdverseEventListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, participant_id, event_description, severity, causality, onset_date, resolution_date, outcome, reported_to_regulator, report_date, created_at, updated_at FROM research_adverse_events WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list adverse events"}
	}
	defer rows.Close()
	var items []ResearchAdverseEvent
	for rows.Next() {
		var i ResearchAdverseEvent
		var causality, outcome sql.Null[string]
		var resolutionDate, reportDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.ParticipantID, &i.EventDescription, &i.Severity, &causality, &i.OnsetDate, &resolutionDate, &outcome, &i.ReportedToRegulator, &reportDate, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan adverse event"}
		}
		if causality.Valid {
			i.Causality = &causality.V
		}
		if resolutionDate.Valid {
			i.ResolutionDate = &resolutionDate.V
		}
		if outcome.Valid {
			i.Outcome = &outcome.V
		}
		if reportDate.Valid {
			i.ReportDate = &reportDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate adverse events"}
	}
	return &ResearchAdverseEventListResponse{Data: items}, nil
}

// ── 05 Research Randomization ────────────────────────────────────────

//encore:api method=GET path=/inpatient/research-randomization auth
func (s *Service) ListResearchRandomization(ctx context.Context) (*ResearchRandomizationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, participant_id, randomization_code, arm_assignment, randomization_date, stratification_factors, created_at, updated_at FROM research_randomization WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list randomization"}
	}
	defer rows.Close()
	var items []ResearchRandomization
	for rows.Next() {
		var i ResearchRandomization
		var stratificationFactors []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.ParticipantID, &i.RandomizationCode, &i.ArmAssignment, &i.RandomizationDate, &stratificationFactors, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan randomization"}
		}
		if len(stratificationFactors) > 0 {
			i.StratificationFactors = stratificationFactors
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate randomization"}
	}
	return &ResearchRandomizationListResponse{Data: items}, nil
}

// ── 06 Research Regulatory Submissions ───────────────────────────────

//encore:api method=GET path=/inpatient/research-regulatory-submissions auth
func (s *Service) ListResearchRegulatorySubmissions(ctx context.Context) (*ResearchRegulatorySubmissionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, submission_type, authority_name, submission_date, approval_date, approval_reference, status, documents, created_at, updated_at FROM research_regulatory_submissions WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list regulatory submissions"}
	}
	defer rows.Close()
	var items []ResearchRegulatorySubmission
	for rows.Next() {
		var i ResearchRegulatorySubmission
		var approvalDate sql.Null[time.Time]
		var approvalReference sql.Null[string]
		var documents []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.SubmissionType, &i.AuthorityName, &i.SubmissionDate, &approvalDate, &approvalReference, &i.Status, &documents, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan regulatory submission"}
		}
		if approvalDate.Valid {
			i.ApprovalDate = &approvalDate.V
		}
		if approvalReference.Valid {
			i.ApprovalReference = &approvalReference.V
		}
		if len(documents) > 0 {
			i.Documents = documents
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate regulatory submissions"}
	}
	return &ResearchRegulatorySubmissionListResponse{Data: items}, nil
}

// ── 07 Research Data Collection ──────────────────────────────────────

//encore:api method=GET path=/inpatient/research-data-collection auth
func (s *Service) ListResearchDataCollection(ctx context.Context) (*ResearchDataCollectionListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, participant_id, visit_number, visit_date, data_point, data_value, data_type, collected_by, verified, created_at, updated_at FROM research_data_collection WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list data collection"}
	}
	defer rows.Close()
	var items []ResearchDataCollection
	for rows.Next() {
		var i ResearchDataCollection
		var dataValue, dataType sql.Null[string]
		var collectedBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.ParticipantID, &i.VisitNumber, &i.VisitDate, &i.DataPoint, &dataValue, &dataType, &collectedBy, &i.Verified, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan data collection"}
		}
		if dataValue.Valid {
			i.DataValue = &dataValue.V
		}
		if dataType.Valid {
			i.DataType = &dataType.V
		}
		if collectedBy.Valid {
			i.CollectedBy = &collectedBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate data collection"}
	}
	return &ResearchDataCollectionListResponse{Data: items}, nil
}

// ── 08 Research Protocols ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/research-protocols auth
func (s *Service) ListResearchProtocols(ctx context.Context) (*ResearchProtocolListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, protocol_version, protocol_document_url, effective_date, status, amendment_reason, created_at, updated_at FROM research_protocols WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list protocols"}
	}
	defer rows.Close()
	var items []ResearchProtocol
	for rows.Next() {
		var i ResearchProtocol
		var amendmentReason sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.ProtocolVersion, &i.ProtocolDocumentURL, &i.EffectiveDate, &i.Status, &amendmentReason, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan protocol"}
		}
		if amendmentReason.Valid {
			i.AmendmentReason = &amendmentReason.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate protocols"}
	}
	return &ResearchProtocolListResponse{Data: items}, nil
}

// ── 09 Research Ethics Approval ──────────────────────────────────────

//encore:api method=GET path=/inpatient/research-ethics-approval auth
func (s *Service) ListResearchEthicsApproval(ctx context.Context) (*ResearchEthicsApprovalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, ethics_committee, approval_number, approval_date, expiry_date, status, conditions, created_at, updated_at FROM research_ethics_approval WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ethics approvals"}
	}
	defer rows.Close()
	var items []ResearchEthicsApproval
	for rows.Next() {
		var i ResearchEthicsApproval
		var expiryDate sql.Null[time.Time]
		var conditions sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.EthicsCommittee, &i.ApprovalNumber, &i.ApprovalDate, &expiryDate, &i.Status, &conditions, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ethics approval"}
		}
		if expiryDate.Valid {
			i.ExpiryDate = &expiryDate.V
		}
		if conditions.Valid {
			i.Conditions = &conditions.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ethics approvals"}
	}
	return &ResearchEthicsApprovalListResponse{Data: items}, nil
}

// ── 10 Research Publications ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/research-publications auth
func (s *Service) ListResearchPublications(ctx context.Context) (*ResearchPublicationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, title, authors, journal_name, publication_date, doi, pubmed_id, status, created_at, updated_at FROM research_publications WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list publications"}
	}
	defer rows.Close()
	var items []ResearchPublication
	for rows.Next() {
		var i ResearchPublication
		var journalName, doi, pubmedID sql.Null[string]
		var publicationDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.Title, &i.Authors, &journalName, &publicationDate, &doi, &pubmedID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan publication"}
		}
		if journalName.Valid {
			i.JournalName = &journalName.V
		}
		if publicationDate.Valid {
			i.PublicationDate = &publicationDate.V
		}
		if doi.Valid {
			i.DOI = &doi.V
		}
		if pubmedID.Valid {
			i.PubMedID = &pubmedID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate publications"}
	}
	return &ResearchPublicationListResponse{Data: items}, nil
}

// ── 11 Research Grants ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/research-grants auth
func (s *Service) ListResearchGrants(ctx context.Context) (*ResearchGrantListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, grant_title, funding_agency, grant_amount, currency, start_date, end_date, status, created_at, updated_at FROM research_grants WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list grants"}
	}
	defer rows.Close()
	var items []ResearchGrant
	for rows.Next() {
		var i ResearchGrant
		var startDate, endDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.GrantTitle, &i.FundingAgency, &i.GrantAmount, &i.Currency, &startDate, &endDate, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan grant"}
		}
		if startDate.Valid {
			i.StartDate = &startDate.V
		}
		if endDate.Valid {
			i.EndDate = &endDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate grants"}
	}
	return &ResearchGrantListResponse{Data: items}, nil
}

// ── 12 Research Analytics ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/research-analytics auth
func (s *Service) ListResearchAnalytics(ctx context.Context) (*ResearchAnalyticListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, study_id, metric_name, metric_value, metric_unit, period, calculated_at, created_at FROM research_analytics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list research analytics"}
	}
	defer rows.Close()
	var items []ResearchAnalytic
	for rows.Next() {
		var i ResearchAnalytic
		var metricUnit sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.StudyID, &i.MetricName, &i.MetricValue, &metricUnit, &i.Period, &i.CalculatedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan research analytic"}
		}
		if metricUnit.Valid {
			i.MetricUnit = &metricUnit.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate research analytics"}
	}
	return &ResearchAnalyticListResponse{Data: items}, nil
}
