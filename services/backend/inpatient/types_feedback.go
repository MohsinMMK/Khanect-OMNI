package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type FeedbackSurvey struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	SurveyTitle    string          `json:"survey_title"`
	SurveyType     string          `json:"survey_type"`
	Description    *string         `json:"description,omitempty"`
	Questions      json.RawMessage `json:"questions,omitempty"`
	TargetAudience *string         `json:"target_audience,omitempty"`
	StartDate      *time.Time      `json:"start_date,omitempty"`
	EndDate        *time.Time      `json:"end_date,omitempty"`
	Status         string          `json:"status"`
	CreatedBy      *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt      time.Time       `json:"created_at"`
	UpdatedAt      time.Time       `json:"updated_at"`
}

type FeedbackSurveyResponse struct {
	ID             uuid.UUID       `json:"id"`
	TenantID       uuid.UUID       `json:"tenant_id"`
	SurveyID       uuid.UUID       `json:"survey_id"`
	RespondentID   *uuid.UUID      `json:"respondent_id,omitempty"`
	RespondentType string          `json:"respondent_type"`
	ResponseData   json.RawMessage `json:"response_data,omitempty"`
	OverallScore   *int            `json:"overall_score,omitempty"`
	SubmittedAt    time.Time       `json:"submitted_at"`
	IPAddress      *string         `json:"ip_address,omitempty"`
	CreatedAt      time.Time       `json:"created_at"`
}

type FeedbackNPSScore struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	DepartmentID *uuid.UUID `json:"department_id,omitempty"`
	DoctorID     *uuid.UUID `json:"doctor_id,omitempty"`
	Score        int        `json:"score"`
	Category     string     `json:"category"`
	ResponseID   *uuid.UUID `json:"response_id,omitempty"`
	Period       string     `json:"period"`
	CalculatedAt time.Time  `json:"calculated_at"`
	CreatedAt    time.Time  `json:"created_at"`
}

type FeedbackDepartmentRating struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	Department     string    `json:"department"`
	RatingCategory string    `json:"rating_category"`
	RatingValue    float64   `json:"rating_value"`
	ReviewCount    int       `json:"review_count"`
	Period         string    `json:"period"`
	CalculatedAt   time.Time `json:"calculated_at"`
	CreatedAt      time.Time `json:"created_at"`
}

type FeedbackDoctorRating struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	DoctorID       uuid.UUID `json:"doctor_id"`
	RatingCategory string    `json:"rating_category"`
	RatingValue    float64   `json:"rating_value"`
	ReviewCount    int       `json:"review_count"`
	Period         string    `json:"period"`
	CalculatedAt   time.Time `json:"calculated_at"`
	CreatedAt      time.Time `json:"created_at"`
}

type FeedbackComplaint struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ComplaintNumber    string     `json:"complaint_number"`
	ComplainantName    string     `json:"complainant_name"`
	ComplainantContact *string    `json:"complainant_contact,omitempty"`
	ComplaintType      string     `json:"complaint_type"`
	Description        string     `json:"description"`
	Severity           string     `json:"severity"`
	Status             string     `json:"status"`
	AssignedTo         *uuid.UUID `json:"assigned_to,omitempty"`
	ResolutionNotes    *string    `json:"resolution_notes,omitempty"`
	ResolvedAt         *time.Time `json:"resolved_at,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type FeedbackSentimentAnalysis struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	SourceType     string    `json:"source_type"`
	SourceID       uuid.UUID `json:"source_id"`
	TextContent    string    `json:"text_content"`
	SentimentScore float64   `json:"sentiment_score"`
	SentimentLabel string    `json:"sentiment_label"`
	Confidence     float64   `json:"confidence"`
	Keywords       []string  `json:"keywords,omitempty"`
	AnalyzedAt     time.Time `json:"analyzed_at"`
	CreatedAt      time.Time `json:"created_at"`
}

type FeedbackImprovementTracking struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	ImprovementTitle string     `json:"improvement_title"`
	Description      *string    `json:"description,omitempty"`
	SourceFeedbackID *uuid.UUID `json:"source_feedback_id,omitempty"`
	Category         string     `json:"category"`
	Priority         string     `json:"priority"`
	Status           string     `json:"status"`
	AssignedTo       *uuid.UUID `json:"assigned_to,omitempty"`
	TargetDate       *time.Time `json:"target_date,omitempty"`
	CompletedDate    *time.Time `json:"completed_date,omitempty"`
	ImpactScore      *int       `json:"impact_score,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type FeedbackForm struct {
	ID         uuid.UUID       `json:"id"`
	TenantID   uuid.UUID       `json:"tenant_id"`
	FormName   string          `json:"form_name"`
	FormType   string          `json:"form_type"`
	FormSchema json.RawMessage `json:"form_schema,omitempty"`
	IsActive   bool            `json:"is_active"`
	CreatedBy  *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt  time.Time       `json:"created_at"`
	UpdatedAt  time.Time       `json:"updated_at"`
}

type FeedbackResponseManagement struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	FeedbackID      uuid.UUID  `json:"feedback_id"`
	FeedbackType    string     `json:"feedback_type"`
	ResponseText    string     `json:"response_text"`
	RespondedBy     *uuid.UUID `json:"responded_by,omitempty"`
	ResponseChannel *string    `json:"response_channel,omitempty"`
	IsPublic        bool       `json:"is_public"`
	RespondedAt     time.Time  `json:"responded_at"`
	CreatedAt       time.Time  `json:"created_at"`
}

type FeedbackEscalationWorkflow struct {
	ID               uuid.UUID `json:"id"`
	TenantID         uuid.UUID `json:"tenant_id"`
	EscalationName   string    `json:"escalation_name"`
	TriggerCondition string    `json:"trigger_condition"`
	TriggerThreshold *int      `json:"trigger_threshold,omitempty"`
	EscalationLevels int       `json:"escalation_levels"`
	NotifyRoles      []string  `json:"notify_roles,omitempty"`
	AutoAssign       bool      `json:"auto_assign"`
	SLAHours         *int      `json:"sla_hours,omitempty"`
	IsActive         bool      `json:"is_active"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

type FeedbackSatisfactionReport struct {
	ID           uuid.UUID       `json:"id"`
	TenantID     uuid.UUID       `json:"tenant_id"`
	ReportName   string          `json:"report_name"`
	ReportType   string          `json:"report_type"`
	ReportConfig json.RawMessage `json:"report_config,omitempty"`
	PeriodStart  time.Time       `json:"period_start"`
	PeriodEnd    time.Time       `json:"period_end"`
	GeneratedBy  *uuid.UUID      `json:"generated_by,omitempty"`
	FileURL      *string         `json:"file_url,omitempty"`
	Status       string          `json:"status"`
	CreatedAt    time.Time       `json:"created_at"`
	UpdatedAt    time.Time       `json:"updated_at"`
}

// Response wrappers
type FeedbackSurveyListResponse struct {
	Data []FeedbackSurvey `json:"data"`
}
type FeedbackSurveyResponseListResponse struct {
	Data []FeedbackSurveyResponse `json:"data"`
}
type FeedbackNPSScoreListResponse struct {
	Data []FeedbackNPSScore `json:"data"`
}
type FeedbackDepartmentRatingListResponse struct {
	Data []FeedbackDepartmentRating `json:"data"`
}
type FeedbackDoctorRatingListResponse struct {
	Data []FeedbackDoctorRating `json:"data"`
}
type FeedbackComplaintListResponse struct {
	Data []FeedbackComplaint `json:"data"`
}
type FeedbackSentimentAnalysisListResponse struct {
	Data []FeedbackSentimentAnalysis `json:"data"`
}
type FeedbackImprovementTrackingListResponse struct {
	Data []FeedbackImprovementTracking `json:"data"`
}
type FeedbackFormListResponse struct {
	Data []FeedbackForm `json:"data"`
}
type FeedbackResponseManagementListResponse struct {
	Data []FeedbackResponseManagement `json:"data"`
}
type FeedbackEscalationWorkflowListResponse struct {
	Data []FeedbackEscalationWorkflow `json:"data"`
}
type FeedbackSatisfactionReportListResponse struct {
	Data []FeedbackSatisfactionReport `json:"data"`
}
