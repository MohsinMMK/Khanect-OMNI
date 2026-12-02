package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Quality Indicators ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/quality-indicators auth
func (s *Service) ListQualityIndicators(ctx context.Context) (*QualityIndicatorListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, indicator_name, indicator_type, target_value, actual_value, period, department, status, created_at, updated_at FROM quality_indicators WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list quality indicators"}
	}
	defer rows.Close()
	var items []QualityIndicator
	for rows.Next() {
		var i QualityIndicator
		var indicatorType, period, department sql.Null[string]
		var targetValue, actualValue sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.IndicatorName, &indicatorType, &targetValue, &actualValue, &period, &department, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan quality indicator"}
		}
		if indicatorType.Valid {
			i.IndicatorType = &indicatorType.V
		}
		if targetValue.Valid {
			i.TargetValue = &targetValue.V
		}
		if actualValue.Valid {
			i.ActualValue = &actualValue.V
		}
		if period.Valid {
			i.Period = &period.V
		}
		if department.Valid {
			i.Department = &department.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate quality indicators"}
	}
	return &QualityIndicatorListResponse{Data: items}, nil
}

// ── 02 Incident Reports ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/incident-reports auth
func (s *Service) ListIncidentReports(ctx context.Context) (*IncidentReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, incident_type, severity, description, reported_by, assigned_to, status, resolution_notes, occurred_at, created_at, updated_at FROM incident_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list incident reports"}
	}
	defer rows.Close()
	var items []IncidentReport
	for rows.Next() {
		var i IncidentReport
		var severity, description, resolutionNotes sql.Null[string]
		var reportedBy, assignedTo sql.Null[uuid.UUID]
		var occurredAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.IncidentType, &severity, &description, &reportedBy, &assignedTo, &i.Status, &resolutionNotes, &occurredAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan incident report"}
		}
		if severity.Valid {
			i.Severity = &severity.V
		}
		if description.Valid {
			i.Description = &description.V
		}
		if reportedBy.Valid {
			i.ReportedBy = &reportedBy.V
		}
		if assignedTo.Valid {
			i.AssignedTo = &assignedTo.V
		}
		if resolutionNotes.Valid {
			i.ResolutionNotes = &resolutionNotes.V
		}
		if occurredAt.Valid {
			i.OccurredAt = &occurredAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate incident reports"}
	}
	return &IncidentReportListResponse{Data: items}, nil
}

// ── 03 RCA & CAPA ──────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/rca-capas auth
func (s *Service) ListRcaCapas(ctx context.Context) (*RcaCapaListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, incident_id, rca_summary, root_causes, corrective_actions, preventive_actions, capa_owner, due_date, status, created_at, updated_at FROM rca_capa WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list RCA/CAPA"}
	}
	defer rows.Close()
	var items []RcaCapa
	for rows.Next() {
		var i RcaCapa
		var incidentID, capaOwner sql.Null[uuid.UUID]
		var rcaSummary sql.Null[string]
		var dueDate sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &incidentID, &rcaSummary, &i.RootCauses, &i.CorrectiveActions, &i.PreventiveActions, &capaOwner, &dueDate, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan RCA/CAPA"}
		}
		if incidentID.Valid {
			i.IncidentID = &incidentID.V
		}
		if rcaSummary.Valid {
			i.RcaSummary = &rcaSummary.V
		}
		if capaOwner.Valid {
			i.CapaOwner = &capaOwner.V
		}
		if dueDate.Valid {
			i.DueDate = &dueDate.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate RCA/CAPA"}
	}
	return &RcaCapaListResponse{Data: items}, nil
}

// ── 04 Infection Control ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/infection-controls auth
func (s *Service) ListInfectionControls(ctx context.Context) (*InfectionControlListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, ward_id, infection_type, pathogen, affected_patients, control_measures, isolation_required, reported_at, created_at, updated_at FROM infection_control WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list infection controls"}
	}
	defer rows.Close()
	var items []InfectionControl
	for rows.Next() {
		var i InfectionControl
		var wardID sql.Null[uuid.UUID]
		var infectionType, pathogen, controlMeasures sql.Null[string]
		var reportedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &wardID, &infectionType, &pathogen, &i.AffectedPatients, &controlMeasures, &i.IsolationRequired, &reportedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan infection control"}
		}
		if wardID.Valid {
			i.WardID = &wardID.V
		}
		if infectionType.Valid {
			i.InfectionType = &infectionType.V
		}
		if pathogen.Valid {
			i.Pathogen = &pathogen.V
		}
		if controlMeasures.Valid {
			i.ControlMeasures = &controlMeasures.V
		}
		if reportedAt.Valid {
			i.ReportedAt = &reportedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate infection controls"}
	}
	return &InfectionControlListResponse{Data: items}, nil
}

// ── 05 Medication Safety ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/medication-safety auth
func (s *Service) ListMedicationSafety(ctx context.Context) (*MedicationSafetyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, event_type, medication_name, patient_id, prescribed_by, administered_by, error_category, severity, action_taken, created_at, updated_at FROM medication_safety WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list medication safety"}
	}
	defer rows.Close()
	var items []MedicationSafety
	for rows.Next() {
		var i MedicationSafety
		var medicationName, errorCategory, severity, actionTaken sql.Null[string]
		var patientID, prescribedBy, administeredBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EventType, &medicationName, &patientID, &prescribedBy, &administeredBy, &errorCategory, &severity, &actionTaken, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan medication safety"}
		}
		if medicationName.Valid {
			i.MedicationName = &medicationName.V
		}
		if patientID.Valid {
			i.PatientID = &patientID.V
		}
		if prescribedBy.Valid {
			i.PrescribedBy = &prescribedBy.V
		}
		if administeredBy.Valid {
			i.AdministeredBy = &administeredBy.V
		}
		if errorCategory.Valid {
			i.ErrorCategory = &errorCategory.V
		}
		if severity.Valid {
			i.Severity = &severity.V
		}
		if actionTaken.Valid {
			i.ActionTaken = &actionTaken.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate medication safety"}
	}
	return &MedicationSafetyListResponse{Data: items}, nil
}

// ── 06 Patient Safety Goals ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/patient-safety-goals auth
func (s *Service) ListPatientSafetyGoals(ctx context.Context) (*PatientSafetyGoalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, goal_name, goal_description, target_metric, current_metric, compliance_rate, period, status, created_at, updated_at FROM patient_safety_goals WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list patient safety goals"}
	}
	defer rows.Close()
	var items []PatientSafetyGoal
	for rows.Next() {
		var i PatientSafetyGoal
		var goalDescription, period sql.Null[string]
		var targetMetric, currentMetric, complianceRate sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.GoalName, &goalDescription, &targetMetric, &currentMetric, &complianceRate, &period, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan patient safety goal"}
		}
		if goalDescription.Valid {
			i.GoalDescription = &goalDescription.V
		}
		if targetMetric.Valid {
			i.TargetMetric = &targetMetric.V
		}
		if currentMetric.Valid {
			i.CurrentMetric = &currentMetric.V
		}
		if complianceRate.Valid {
			i.ComplianceRate = &complianceRate.V
		}
		if period.Valid {
			i.Period = &period.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate patient safety goals"}
	}
	return &PatientSafetyGoalListResponse{Data: items}, nil
}

// ── 07 Clinical Audits ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/clinical-audits auth
func (s *Service) ListClinicalAudits(ctx context.Context) (*ClinicalAuditListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, audit_name, audit_type, department, auditor_id, findings, recommendations, score, conducted_at, created_at, updated_at FROM clinical_audits WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list clinical audits"}
	}
	defer rows.Close()
	var items []ClinicalAudit
	for rows.Next() {
		var i ClinicalAudit
		var auditType, department, recommendations sql.Null[string]
		var auditorID sql.Null[uuid.UUID]
		var score sql.Null[float64]
		var conductedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AuditName, &auditType, &department, &auditorID, &i.Findings, &recommendations, &score, &conductedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan clinical audit"}
		}
		if auditType.Valid {
			i.AuditType = &auditType.V
		}
		if department.Valid {
			i.Department = &department.V
		}
		if auditorID.Valid {
			i.AuditorID = &auditorID.V
		}
		if recommendations.Valid {
			i.Recommendations = &recommendations.V
		}
		if score.Valid {
			i.Score = &score.V
		}
		if conductedAt.Valid {
			i.ConductedAt = &conductedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate clinical audits"}
	}
	return &ClinicalAuditListResponse{Data: items}, nil
}

// ── 08 NABH Checklists ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/nabh-checklists auth
func (s *Service) ListNabhChecklists(ctx context.Context) (*NabhChecklistListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, checklist_name, chapter, standard, objective_element, compliance_status, evidence, reviewed_by, reviewed_at, created_at, updated_at FROM nabh_checklists WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list NABH checklists"}
	}
	defer rows.Close()
	var items []NabhChecklist
	for rows.Next() {
		var i NabhChecklist
		var chapter, standard, objectiveElement, complianceStatus, evidence sql.Null[string]
		var reviewedBy sql.Null[uuid.UUID]
		var reviewedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ChecklistName, &chapter, &standard, &objectiveElement, &complianceStatus, &evidence, &reviewedBy, &reviewedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan NABH checklist"}
		}
		if chapter.Valid {
			i.Chapter = &chapter.V
		}
		if standard.Valid {
			i.Standard = &standard.V
		}
		if objectiveElement.Valid {
			i.ObjectiveElement = &objectiveElement.V
		}
		if complianceStatus.Valid {
			i.ComplianceStatus = &complianceStatus.V
		}
		if evidence.Valid {
			i.Evidence = &evidence.V
		}
		if reviewedBy.Valid {
			i.ReviewedBy = &reviewedBy.V
		}
		if reviewedAt.Valid {
			i.ReviewedAt = &reviewedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate NABH checklists"}
	}
	return &NabhChecklistListResponse{Data: items}, nil
}

// ── 09 Accreditation Docs ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/accreditation-docs auth
func (s *Service) ListAccreditationDocs(ctx context.Context) (*AccreditationDocListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, doc_name, doc_type, accreditation_body, version, file_url, status, valid_until, created_at, updated_at FROM accreditation_docs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list accreditation docs"}
	}
	defer rows.Close()
	var items []AccreditationDoc
	for rows.Next() {
		var i AccreditationDoc
		var docType, accreditationBody, version, fileURL sql.Null[string]
		var validUntil sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DocName, &docType, &accreditationBody, &version, &fileURL, &i.Status, &validUntil, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan accreditation doc"}
		}
		if docType.Valid {
			i.DocType = &docType.V
		}
		if accreditationBody.Valid {
			i.AccreditationBody = &accreditationBody.V
		}
		if version.Valid {
			i.Version = &version.V
		}
		if fileURL.Valid {
			i.FileURL = &fileURL.V
		}
		if validUntil.Valid {
			i.ValidUntil = &validUntil.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate accreditation docs"}
	}
	return &AccreditationDocListResponse{Data: items}, nil
}

// ── 10 Quality Dashboards ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/quality-dashboards auth
func (s *Service) ListQualityDashboards(ctx context.Context) (*QualityDashboardListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, dashboard_name, dashboard_config, widget_types, refresh_interval, is_public, created_by, created_at, updated_at FROM quality_dashboards WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list quality dashboards"}
	}
	defer rows.Close()
	var items []QualityDashboard
	for rows.Next() {
		var i QualityDashboard
		var refreshInterval sql.Null[int]
		var createdBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DashboardName, &i.DashboardConfig, &i.WidgetTypes, &refreshInterval, &i.IsPublic, &createdBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan quality dashboard"}
		}
		if refreshInterval.Valid {
			i.RefreshInterval = &refreshInterval.V
		}
		if createdBy.Valid {
			i.CreatedBy = &createdBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate quality dashboards"}
	}
	return &QualityDashboardListResponse{Data: items}, nil
}

// ── 11 Peer Reviews ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/peer-reviews auth
func (s *Service) ListPeerReviews(ctx context.Context) (*PeerReviewListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, reviewee_id, reviewer_id, review_type, clinical_case_id, feedback, rating, reviewed_at, created_at, updated_at FROM peer_reviews WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list peer reviews"}
	}
	defer rows.Close()
	var items []PeerReview
	for rows.Next() {
		var i PeerReview
		var reviewType, feedback sql.Null[string]
		var clinicalCaseID sql.Null[uuid.UUID]
		var rating sql.Null[float64]
		var reviewedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RevieweeID, &i.ReviewerID, &reviewType, &clinicalCaseID, &feedback, &rating, &reviewedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan peer review"}
		}
		if reviewType.Valid {
			i.ReviewType = &reviewType.V
		}
		if clinicalCaseID.Valid {
			i.ClinicalCaseID = &clinicalCaseID.V
		}
		if feedback.Valid {
			i.Feedback = &feedback.V
		}
		if rating.Valid {
			i.Rating = &rating.V
		}
		if reviewedAt.Valid {
			i.ReviewedAt = &reviewedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate peer reviews"}
	}
	return &PeerReviewListResponse{Data: items}, nil
}

// ── 12 Benchmarking ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/benchmarking auth
func (s *Service) ListBenchmarking(ctx context.Context) (*BenchmarkingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil { // TODO: PermQualityView
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, benchmark_name, metric_name, internal_value, external_value, benchmark_source, period, department, created_at, updated_at FROM benchmarking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list benchmarking"}
	}
	defer rows.Close()
	var items []Benchmarking
	for rows.Next() {
		var i Benchmarking
		var metricName, benchmarkSource, period, department sql.Null[string]
		var internalValue, externalValue sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.BenchmarkName, &metricName, &internalValue, &externalValue, &benchmarkSource, &period, &department, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan benchmarking"}
		}
		if metricName.Valid {
			i.MetricName = &metricName.V
		}
		if internalValue.Valid {
			i.InternalValue = &internalValue.V
		}
		if externalValue.Valid {
			i.ExternalValue = &externalValue.V
		}
		if benchmarkSource.Valid {
			i.BenchmarkSource = &benchmarkSource.V
		}
		if period.Valid {
			i.Period = &period.V
		}
		if department.Valid {
			i.Department = &department.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate benchmarking"}
	}
	return &BenchmarkingListResponse{Data: items}, nil
}
