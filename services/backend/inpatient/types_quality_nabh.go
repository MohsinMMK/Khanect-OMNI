package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type QualityIndicator struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	IndicatorName string    `json:"indicator_name"`
	Category      string    `json:"category"`
	TargetValue   float64   `json:"target_value"`
	ActualValue   *float64  `json:"actual_value,omitempty"`
	Unit          *string   `json:"unit,omitempty"`
	Period        string    `json:"period"`
	Department    *string   `json:"department,omitempty"`
	Status        string    `json:"status"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type IncidentReport struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	IncidentType    string     `json:"incident_type"`
	Severity        string     `json:"severity"`
	Description     string     `json:"description"`
	Department      *string    `json:"department,omitempty"`
	ReportedBy      *uuid.UUID `json:"reported_by,omitempty"`
	IncidentDate    time.Time  `json:"incident_date"`
	Status          string     `json:"status"`
	ResolutionNotes *string    `json:"resolution_notes,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type RCACAPA struct {
	ID                 uuid.UUID `json:"id"`
	TenantID           uuid.UUID `json:"tenant_id"`
	IncidentID         uuid.UUID `json:"incident_id"`
	RCAType            string    `json:"rca_type"`
	RootCauses         []string  `json:"root_causes,omitempty"`
	CorrectiveActions  []string  `json:"corrective_actions,omitempty"`
	PreventiveActions  []string  `json:"preventive_actions,omitempty"`
	AssignedTo         *uuid.UUID `json:"assigned_to,omitempty"`
	DueDate            *time.Time `json:"due_date,omitempty"`
	Status             string    `json:"status"`
	CreatedAt          time.Time `json:"created_at"`
	UpdatedAt          time.Time `json:"updated_at"`
}

type InfectionControl struct {
	ID              uuid.UUID `json:"id"`
	TenantID        uuid.UUID `json:"tenant_id"`
	InfectionType   string    `json:"infection_type"`
	Department      string    `json:"department"`
	PatientID       *uuid.UUID `json:"patient_id,omitempty"`
	DetectionDate   time.Time `json:"detection_date"`
	Status          string    `json:"status"`
	ControlMeasures *string   `json:"control_measures,omitempty"`
	Outcome         *string   `json:"outcome,omitempty"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

type MedicationSafety struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	ErrorType       string     `json:"error_type"`
	Severity        string     `json:"severity"`
	Description     string     `json:"description"`
	PatientID       *uuid.UUID `json:"patient_id,omitempty"`
	MedicationName  *string    `json:"medication_name,omitempty"`
	ReportedBy      *uuid.UUID `json:"reported_by,omitempty"`
	IncidentDate    time.Time  `json:"incident_date"`
	Status          string     `json:"status"`
	CorrectiveAction *string   `json:"corrective_action,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type PatientSafetyGoal struct {
	ID          uuid.UUID `json:"id"`
	TenantID    uuid.UUID `json:"tenant_id"`
	GoalName    string    `json:"goal_name"`
	GoalCode    string    `json:"goal_code"`
	Description string    `json:"description"`
	TargetValue float64   `json:"target_value"`
	ActualValue *float64  `json:"actual_value,omitempty"`
	Period      string    `json:"period"`
	Status      string    `json:"status"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type ClinicalAudit struct {
	ID           uuid.UUID       `json:"id"`
	TenantID     uuid.UUID       `json:"tenant_id"`
	AuditName    string          `json:"audit_name"`
	Department   string          `json:"department"`
	AuditorID    *uuid.UUID      `json:"auditor_id,omitempty"`
	AuditDate    time.Time       `json:"audit_date"`
	Findings     json.RawMessage `json:"findings,omitempty"`
	Score        *float64        `json:"score,omitempty"`
	Status       string          `json:"status"`
	CreatedAt    time.Time       `json:"created_at"`
	UpdatedAt    time.Time       `json:"updated_at"`
}

type NABHChecklist struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	Chapter        string    `json:"chapter"`
	StandardCode   string    `json:"standard_code"`
	Objective      string    `json:"objective"`
	Requirement    string    `json:"requirement"`
	Compliance     string    `json:"compliance"`
	EvidenceURL    *string   `json:"evidence_url,omitempty"`
	ReviewerID     *uuid.UUID `json:"reviewer_id,omitempty"`
	ReviewDate     *time.Time `json:"review_date,omitempty"`
	Status         string    `json:"status"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type AccreditationDoc struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	DocName      string     `json:"doc_name"`
	DocType      string     `json:"doc_type"`
	Accreditation string    `json:"accreditation"`
	FileURL      *string    `json:"file_url,omitempty"`
	UploadedBy   *uuid.UUID `json:"uploaded_by,omitempty"`
	Status       string     `json:"status"`
	ExpiryDate   *time.Time `json:"expiry_date,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type QualityDashboard struct {
	ID              uuid.UUID       `json:"id"`
	TenantID        uuid.UUID       `json:"tenant_id"`
	DashboardName   string          `json:"dashboard_name"`
	DashboardConfig json.RawMessage `json:"dashboard_config,omitempty"`
	WidgetTypes     []string        `json:"widget_types,omitempty"`
	Status          string          `json:"status"`
	CreatedAt       time.Time       `json:"created_at"`
	UpdatedAt       time.Time       `json:"updated_at"`
}

type PeerReview struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	ReviewType    string     `json:"review_type"`
	ReviewerID    uuid.UUID  `json:"reviewer_id"`
	RevieweeID    uuid.UUID  `json:"reviewee_id"`
	Department    string     `json:"department"`
	ReviewDate    time.Time  `json:"review_date"`
	Feedback      *string    `json:"feedback,omitempty"`
	Score         *float64   `json:"score,omitempty"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type Benchmarking struct {
	ID              uuid.UUID `json:"id"`
	TenantID        uuid.UUID `json:"tenant_id"`
	MetricName      string    `json:"metric_name"`
	Department      string    `json:"department"`
	OurValue        float64   `json:"our_value"`
	BenchmarkValue  float64   `json:"benchmark_value"`
	BenchmarkSource *string   `json:"benchmark_source,omitempty"`
	Period          string    `json:"period"`
	GapPercent      *float64  `json:"gap_percent,omitempty"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

// Response wrappers
type QualityIndicatorListResponse struct{ Data []QualityIndicator `json:"data"` }
type IncidentReportListResponse struct{ Data []IncidentReport `json:"data"` }
type RCACAPAListResponse struct{ Data []RCACAPA `json:"data"` }
type InfectionControlListResponse struct{ Data []InfectionControl `json:"data"` }
type MedicationSafetyListResponse struct{ Data []MedicationSafety `json:"data"` }
type PatientSafetyGoalListResponse struct{ Data []PatientSafetyGoal `json:"data"` }
type ClinicalAuditListResponse struct{ Data []ClinicalAudit `json:"data"` }
type NABHChecklistListResponse struct{ Data []NABHChecklist `json:"data"` }
type AccreditationDocListResponse struct{ Data []AccreditationDoc `json:"data"` }
type QualityDashboardListResponse struct{ Data []QualityDashboard `json:"data"` }
type PeerReviewListResponse struct{ Data []PeerReview `json:"data"` }
type BenchmarkingListResponse struct{ Data []Benchmarking `json:"data"` }
