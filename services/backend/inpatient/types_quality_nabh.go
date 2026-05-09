package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// 01 Quality Indicators
type QualityIndicator struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	IndicatorName  string     `json:"indicator_name"`
	IndicatorType  string     `json:"indicator_type"`
	Department     *string    `json:"department,omitempty"`
	TargetValue    *float64   `json:"target_value,omitempty"`
	ActualValue    *float64   `json:"actual_value,omitempty"`
	Unit           *string    `json:"unit,omitempty"`
	Period         string     `json:"period"`
	Status         string     `json:"status"`
	CreatedBy      *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

// 02 Incident Reports
type IncidentReport struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	IncidentType     string     `json:"incident_type"`
	Severity         string     `json:"severity"`
	Department       *string    `json:"department,omitempty"`
	Description      *string    `json:"description,omitempty"`
	ReportedBy       *uuid.UUID `json:"reported_by,omitempty"`
	AssignedTo       *uuid.UUID `json:"assigned_to,omitempty"`
	Status           string     `json:"status"`
	ResolutionNotes  *string    `json:"resolution_notes,omitempty"`
	OccurredAt       *time.Time `json:"occurred_at,omitempty"`
	ResolvedAt       *time.Time `json:"resolved_at,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// 03 RCA & CAPA
type RCACAPA struct {
	ID                  uuid.UUID       `json:"id"`
	TenantID            uuid.UUID       `json:"tenant_id"`
	IncidentID          *uuid.UUID      `json:"incident_id,omitempty"`
	RCAMethod           *string         `json:"rca_method,omitempty"`
	RootCause           *string         `json:"root_cause,omitempty"`
	CorrectiveActions   json.RawMessage `json:"corrective_actions,omitempty"`
	PreventiveActions   json.RawMessage `json:"preventive_actions,omitempty"`
	AssignedTo          *uuid.UUID      `json:"assigned_to,omitempty"`
	DueDate             *time.Time      `json:"due_date,omitempty"`
	CompletionDate      *time.Time      `json:"completion_date,omitempty"`
	Status              string          `json:"status"`
	CreatedBy           *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt           time.Time       `json:"created_at"`
	UpdatedAt           time.Time       `json:"updated_at"`
}

// 04 Infection Control
type InfectionControl struct {
	ID               uuid.UUID       `json:"id"`
	TenantID         uuid.UUID       `json:"tenant_id"`
	InfectionType    string          `json:"infection_type"`
	Department       *string         `json:"department,omitempty"`
	PatientID        *uuid.UUID      `json:"patient_id,omitempty"`
	DiagnosisDate    *time.Time      `json:"diagnosis_date,omitempty"`
	Source           *string         `json:"source,omitempty"`
	ControlMeasures  json.RawMessage `json:"control_measures,omitempty"`
	Outcome          *string         `json:"outcome,omitempty"`
	ReportedBy       *uuid.UUID      `json:"reported_by,omitempty"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
}

// 05 Medication Safety
type MedicationSafety struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	EventType        string     `json:"event_type"`
	MedicationName   string     `json:"medication_name"`
	PatientID        *uuid.UUID `json:"patient_id,omitempty"`
	PrescribedBy     *uuid.UUID `json:"prescribed_by,omitempty"`
	AdministeredBy   *uuid.UUID `json:"administered_by,omitempty"`
	Severity         string     `json:"severity"`
	Description      *string    `json:"description,omitempty"`
	ActionTaken      *string    `json:"action_taken,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// 06 Patient Safety Goals
type PatientSafetyGoal struct {
	ID              uuid.UUID       `json:"id"`
	TenantID        uuid.UUID       `json:"tenant_id"`
	GoalName        string          `json:"goal_name"`
	GoalDescription *string         `json:"goal_description,omitempty"`
	Category        string          `json:"category"`
	TargetMetrics   json.RawMessage `json:"target_metrics,omitempty"`
	ComplianceRate  *float64        `json:"compliance_rate,omitempty"`
	Period          string          `json:"period"`
	Status          string          `json:"status"`
	CreatedBy       *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt       time.Time       `json:"created_at"`
	UpdatedAt       time.Time       `json:"updated_at"`
}

// 07 Clinical Audits
type ClinicalAudit struct {
	ID                uuid.UUID       `json:"id"`
	TenantID          uuid.UUID       `json:"tenant_id"`
	AuditName         string          `json:"audit_name"`
	AuditType         string          `json:"audit_type"`
	Department        *string         `json:"department,omitempty"`
	AuditorName       *string         `json:"auditor_name,omitempty"`
	Criteria          json.RawMessage `json:"criteria,omitempty"`
	Findings          json.RawMessage `json:"findings,omitempty"`
	Score             *float64        `json:"score,omitempty"`
	Recommendations   *string         `json:"recommendations,omitempty"`
	Status            string          `json:"status"`
	AuditDate         *time.Time      `json:"audit_date,omitempty"`
	CreatedBy         *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt         time.Time       `json:"created_at"`
	UpdatedAt         time.Time       `json:"updated_at"`
}

// 08 NABH Checklists
type NABHChecklist struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	Chapter           string     `json:"chapter"`
	Standard          string     `json:"standard"`
	ObjectiveElement  string     `json:"objective_element"`
	Requirement       *string    `json:"requirement,omitempty"`
	EvidenceRequired  json.RawMessage `json:"evidence_required,omitempty"`
	ComplianceStatus  string     `json:"compliance_status"`
	Notes             *string    `json:"notes,omitempty"`
	ReviewedBy        *uuid.UUID `json:"reviewed_by,omitempty"`
	ReviewDate        *time.Time `json:"review_date,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

// 09 Accreditation Documents
type AccreditationDoc struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	DocName             string     `json:"doc_name"`
	DocType             string     `json:"doc_type"`
	AccreditationBody   string     `json:"accreditation_body"`
	Version             *string    `json:"version,omitempty"`
	FileURL             *string    `json:"file_url,omitempty"`
	Status              string     `json:"status"`
	ApprovedBy          *uuid.UUID `json:"approved_by,omitempty"`
	EffectiveDate       *time.Time `json:"effective_date,omitempty"`
	ExpiryDate          *time.Time `json:"expiry_date,omitempty"`
	CreatedBy           *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// 10 Quality Dashboards
type QualityDashboard struct {
	ID               uuid.UUID       `json:"id"`
	TenantID         uuid.UUID       `json:"tenant_id"`
	DashboardName    string          `json:"dashboard_name"`
	DashboardConfig  json.RawMessage `json:"dashboard_config,omitempty"`
	Widgets          json.RawMessage `json:"widgets,omitempty"`
	RefreshInterval  *int            `json:"refresh_interval,omitempty"`
	Status           string          `json:"status"`
	CreatedBy        *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
}

// 11 Peer Reviews
type PeerReview struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	ReviewType       string     `json:"review_type"`
	PatientID        *uuid.UUID `json:"patient_id,omitempty"`
	ReviewerID       *uuid.UUID `json:"reviewer_id,omitempty"`
	RevieweeID       *uuid.UUID `json:"reviewee_id,omitempty"`
	Department       *string    `json:"department,omitempty"`
	Findings         *string    `json:"findings,omitempty"`
	Recommendations  *string    `json:"recommendations,omitempty"`
	Outcome          *string    `json:"outcome,omitempty"`
	ReviewDate       *time.Time `json:"review_date,omitempty"`
	Status           string     `json:"status"`
	CreatedBy        *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// 12 Benchmarking
type Benchmarking struct {
	ID               uuid.UUID       `json:"id"`
	TenantID         uuid.UUID       `json:"tenant_id"`
	MetricName       string          `json:"metric_name"`
	MetricCategory   string          `json:"metric_category"`
	OurValue         *float64        `json:"our_value,omitempty"`
	BenchmarkValue   *float64        `json:"benchmark_value,omitempty"`
	BenchmarkSource  *string         `json:"benchmark_source,omitempty"`
	Period           string          `json:"period"`
	Department       *string         `json:"department,omitempty"`
	GapAnalysis      *string         `json:"gap_analysis,omitempty"`
	ActionPlan       json.RawMessage `json:"action_plan,omitempty"`
	Status           string          `json:"status"`
	CreatedBy        *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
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
