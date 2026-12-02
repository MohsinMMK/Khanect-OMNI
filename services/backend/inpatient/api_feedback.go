package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Feedback Surveys ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-surveys auth
func (s *Service) ListFeedbackSurveys(ctx context.Context) (*FeedbackSurveyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, survey_title, survey_type, description, questions, target_audience, start_date, end_date, status, created_by, created_at, updated_at FROM feedback_surveys WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list feedback surveys"}
	}
	defer rows.Close()
	var items []FeedbackSurvey
	for rows.Next() {
		var i FeedbackSurvey
		var description, targetAudience sql.Null[string]
		var startDate, endDate sql.Null[time.Time]
		var createdBy sql.Null[uuid.UUID]
		var questions []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.SurveyTitle, &i.SurveyType, &description, &questions, &targetAudience, &startDate, &endDate, &i.Status, &createdBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan feedback survey"}
		}
		if description.Valid {
			i.Description = &description.V
		}
		if len(questions) > 0 {
			i.Questions = questions
		}
		if targetAudience.Valid {
			i.TargetAudience = &targetAudience.V
		}
		if startDate.Valid {
			i.StartDate = &startDate.V
		}
		if endDate.Valid {
			i.EndDate = &endDate.V
		}
		if createdBy.Valid {
			i.CreatedBy = &createdBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate feedback surveys"}
	}
	return &FeedbackSurveyListResponse{Data: items}, nil
}

// ── 02 Feedback Survey Responses ─────────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-survey-responses auth
func (s *Service) ListFeedbackSurveyResponses(ctx context.Context) (*FeedbackSurveyResponseListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, survey_id, respondent_id, respondent_type, response_data, overall_score, submitted_at, ip_address, created_at FROM feedback_survey_responses WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list survey responses"}
	}
	defer rows.Close()
	var items []FeedbackSurveyResponse
	for rows.Next() {
		var i FeedbackSurveyResponse
		var respondentID sql.Null[uuid.UUID]
		var overallScore sql.Null[int]
		var ipAddress sql.Null[string]
		var responseData []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.SurveyID, &respondentID, &i.RespondentType, &responseData, &overallScore, &i.SubmittedAt, &ipAddress, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan survey response"}
		}
		if respondentID.Valid {
			i.RespondentID = &respondentID.V
		}
		if len(responseData) > 0 {
			i.ResponseData = responseData
		}
		if overallScore.Valid {
			i.OverallScore = &overallScore.V
		}
		if ipAddress.Valid {
			i.IPAddress = &ipAddress.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate survey responses"}
	}
	return &FeedbackSurveyResponseListResponse{Data: items}, nil
}

// ── 03 Feedback NPS Scores ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-nps-scores auth
func (s *Service) ListFeedbackNPSScores(ctx context.Context) (*FeedbackNPSScoreListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, department_id, doctor_id, score, category, response_id, period, calculated_at, created_at FROM feedback_nps_scores WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list NPS scores"}
	}
	defer rows.Close()
	var items []FeedbackNPSScore
	for rows.Next() {
		var i FeedbackNPSScore
		var departmentID, doctorID, responseID sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &departmentID, &doctorID, &i.Score, &i.Category, &responseID, &i.Period, &i.CalculatedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan NPS score"}
		}
		if departmentID.Valid {
			i.DepartmentID = &departmentID.V
		}
		if doctorID.Valid {
			i.DoctorID = &doctorID.V
		}
		if responseID.Valid {
			i.ResponseID = &responseID.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate NPS scores"}
	}
	return &FeedbackNPSScoreListResponse{Data: items}, nil
}

// ── 04 Feedback Department Ratings ───────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-department-ratings auth
func (s *Service) ListFeedbackDepartmentRatings(ctx context.Context) (*FeedbackDepartmentRatingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, department, rating_category, rating_value, review_count, period, calculated_at, created_at FROM feedback_department_ratings WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list department ratings"}
	}
	defer rows.Close()
	var items []FeedbackDepartmentRating
	for rows.Next() {
		var i FeedbackDepartmentRating
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Department, &i.RatingCategory, &i.RatingValue, &i.ReviewCount, &i.Period, &i.CalculatedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan department rating"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate department ratings"}
	}
	return &FeedbackDepartmentRatingListResponse{Data: items}, nil
}

// ── 05 Feedback Doctor Ratings ───────────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-doctor-ratings auth
func (s *Service) ListFeedbackDoctorRatings(ctx context.Context) (*FeedbackDoctorRatingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, doctor_id, rating_category, rating_value, review_count, period, calculated_at, created_at FROM feedback_doctor_ratings WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list doctor ratings"}
	}
	defer rows.Close()
	var items []FeedbackDoctorRating
	for rows.Next() {
		var i FeedbackDoctorRating
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DoctorID, &i.RatingCategory, &i.RatingValue, &i.ReviewCount, &i.Period, &i.CalculatedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan doctor rating"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate doctor ratings"}
	}
	return &FeedbackDoctorRatingListResponse{Data: items}, nil
}

// ── 06 Feedback Complaints ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-complaints auth
func (s *Service) ListFeedbackComplaints(ctx context.Context) (*FeedbackComplaintListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, complaint_number, complainant_name, complainant_contact, complaint_type, description, severity, status, assigned_to, resolution_notes, resolved_at, created_at, updated_at FROM feedback_complaints WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list complaints"}
	}
	defer rows.Close()
	var items []FeedbackComplaint
	for rows.Next() {
		var i FeedbackComplaint
		var complainantContact, resolutionNotes sql.Null[string]
		var assignedTo sql.Null[uuid.UUID]
		var resolvedAt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ComplaintNumber, &i.ComplainantName, &complainantContact, &i.ComplaintType, &i.Description, &i.Severity, &i.Status, &assignedTo, &resolutionNotes, &resolvedAt, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan complaint"}
		}
		if complainantContact.Valid {
			i.ComplainantContact = &complainantContact.V
		}
		if assignedTo.Valid {
			i.AssignedTo = &assignedTo.V
		}
		if resolutionNotes.Valid {
			i.ResolutionNotes = &resolutionNotes.V
		}
		if resolvedAt.Valid {
			i.ResolvedAt = &resolvedAt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate complaints"}
	}
	return &FeedbackComplaintListResponse{Data: items}, nil
}

// ── 07 Feedback Sentiment Analysis ───────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-sentiment-analysis auth
func (s *Service) ListFeedbackSentimentAnalysis(ctx context.Context) (*FeedbackSentimentAnalysisListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, source_type, source_id, text_content, sentiment_score, sentiment_label, confidence, keywords, analyzed_at, created_at FROM feedback_sentiment_analysis WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list sentiment analysis"}
	}
	defer rows.Close()
	var items []FeedbackSentimentAnalysis
	for rows.Next() {
		var i FeedbackSentimentAnalysis
		if err := rows.Scan(&i.ID, &i.TenantID, &i.SourceType, &i.SourceID, &i.TextContent, &i.SentimentScore, &i.SentimentLabel, &i.Confidence, &i.Keywords, &i.AnalyzedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan sentiment analysis"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate sentiment analysis"}
	}
	return &FeedbackSentimentAnalysisListResponse{Data: items}, nil
}

// ── 08 Feedback Improvement Tracking ─────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-improvement-tracking auth
func (s *Service) ListFeedbackImprovementTracking(ctx context.Context) (*FeedbackImprovementTrackingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, improvement_title, description, source_feedback_id, category, priority, status, assigned_to, target_date, completed_date, impact_score, created_at, updated_at FROM feedback_improvement_tracking WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list improvement tracking"}
	}
	defer rows.Close()
	var items []FeedbackImprovementTracking
	for rows.Next() {
		var i FeedbackImprovementTracking
		var description sql.Null[string]
		var sourceFeedbackID, assignedTo sql.Null[uuid.UUID]
		var targetDate, completedDate sql.Null[time.Time]
		var impactScore sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ImprovementTitle, &description, &sourceFeedbackID, &i.Category, &i.Priority, &i.Status, &assignedTo, &targetDate, &completedDate, &impactScore, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan improvement tracking"}
		}
		if description.Valid {
			i.Description = &description.V
		}
		if sourceFeedbackID.Valid {
			i.SourceFeedbackID = &sourceFeedbackID.V
		}
		if assignedTo.Valid {
			i.AssignedTo = &assignedTo.V
		}
		if targetDate.Valid {
			i.TargetDate = &targetDate.V
		}
		if completedDate.Valid {
			i.CompletedDate = &completedDate.V
		}
		if impactScore.Valid {
			i.ImpactScore = &impactScore.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate improvement tracking"}
	}
	return &FeedbackImprovementTrackingListResponse{Data: items}, nil
}

// ── 09 Feedback Forms ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-forms auth
func (s *Service) ListFeedbackForms(ctx context.Context) (*FeedbackFormListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, form_name, form_type, form_schema, is_active, created_by, created_at, updated_at FROM feedback_forms WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list feedback forms"}
	}
	defer rows.Close()
	var items []FeedbackForm
	for rows.Next() {
		var i FeedbackForm
		var createdBy sql.Null[uuid.UUID]
		var formSchema []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.FormName, &i.FormType, &formSchema, &i.IsActive, &createdBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan feedback form"}
		}
		if len(formSchema) > 0 {
			i.FormSchema = formSchema
		}
		if createdBy.Valid {
			i.CreatedBy = &createdBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate feedback forms"}
	}
	return &FeedbackFormListResponse{Data: items}, nil
}

// ── 10 Feedback Response Management ──────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-response-management auth
func (s *Service) ListFeedbackResponseManagement(ctx context.Context) (*FeedbackResponseManagementListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, feedback_id, feedback_type, response_text, responded_by, response_channel, is_public, responded_at, created_at FROM feedback_response_management WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list response management"}
	}
	defer rows.Close()
	var items []FeedbackResponseManagement
	for rows.Next() {
		var i FeedbackResponseManagement
		var respondedBy sql.Null[uuid.UUID]
		var responseChannel sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.FeedbackID, &i.FeedbackType, &i.ResponseText, &respondedBy, &responseChannel, &i.IsPublic, &i.RespondedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan response management"}
		}
		if respondedBy.Valid {
			i.RespondedBy = &respondedBy.V
		}
		if responseChannel.Valid {
			i.ResponseChannel = &responseChannel.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate response management"}
	}
	return &FeedbackResponseManagementListResponse{Data: items}, nil
}

// ── 11 Feedback Escalation Workflows ─────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-escalation-workflows auth
func (s *Service) ListFeedbackEscalationWorkflows(ctx context.Context) (*FeedbackEscalationWorkflowListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, escalation_name, trigger_condition, trigger_threshold, escalation_levels, notify_roles, auto_assign, sla_hours, is_active, created_at, updated_at FROM feedback_escalation_workflows WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list escalation workflows"}
	}
	defer rows.Close()
	var items []FeedbackEscalationWorkflow
	for rows.Next() {
		var i FeedbackEscalationWorkflow
		var triggerThreshold, slaHours sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.EscalationName, &i.TriggerCondition, &triggerThreshold, &i.EscalationLevels, &i.NotifyRoles, &i.AutoAssign, &slaHours, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan escalation workflow"}
		}
		if triggerThreshold.Valid {
			i.TriggerThreshold = &triggerThreshold.V
		}
		if slaHours.Valid {
			i.SLAHours = &slaHours.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate escalation workflows"}
	}
	return &FeedbackEscalationWorkflowListResponse{Data: items}, nil
}

// ── 12 Feedback Satisfaction Reports ─────────────────────────────────

//encore:api method=GET path=/inpatient/feedback-satisfaction-reports auth
func (s *Service) ListFeedbackSatisfactionReports(ctx context.Context) (*FeedbackSatisfactionReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, report_name, report_type, report_config, period_start, period_end, generated_by, file_url, status, created_at, updated_at FROM feedback_satisfaction_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list satisfaction reports"}
	}
	defer rows.Close()
	var items []FeedbackSatisfactionReport
	for rows.Next() {
		var i FeedbackSatisfactionReport
		var generatedBy sql.Null[uuid.UUID]
		var fileURL sql.Null[string]
		var reportConfig []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ReportName, &i.ReportType, &reportConfig, &i.PeriodStart, &i.PeriodEnd, &generatedBy, &fileURL, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan satisfaction report"}
		}
		if len(reportConfig) > 0 {
			i.ReportConfig = reportConfig
		}
		if generatedBy.Valid {
			i.GeneratedBy = &generatedBy.V
		}
		if fileURL.Valid {
			i.FileURL = &fileURL.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate satisfaction reports"}
	}
	return &FeedbackSatisfactionReportListResponse{Data: items}, nil
}
