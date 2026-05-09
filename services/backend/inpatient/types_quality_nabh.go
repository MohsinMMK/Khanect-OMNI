package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// ── 01 Quality Indicators ──────────────────────────────────────────────

type QualityIndicator struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	IndicatorName  string    `json:"indicator_name"`
	IndicatorType  *string   `json:"indicator_type,omitempty"`
	TargetValue    *float64  `json:"target_value,omitempty"`
	ActualValue    *float64  `json:"actual_value,omitempty"`
	Period         *string   `json:"period,omitempty"`
	Department     *string   `json:"department,omitempty"`
	Status         string    `json:"status"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

// ── 02 Incident Reports ────────────────────────────────────────────────

type IncidentReport struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	IncidentType     string     `json:"incident_type"`
	Severity         *string    `json:"severity,omitempty"`
	Description      *string    `json:"description,omitempty"`
	ReportedBy       *uuid.UUID `json:"reported_by,omitempty"`
	AssignedTo       *uuid.UUID `json:"assigned_to,omitempty"`
	Status           string     `json:"status"`
	ResolutionNotes  *string    `json:"resolution_notes,omitempty"`
	OccurredAt       *time.Time `json:"occurred_at,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// ── 03 RCA & CAPA ──────────────────────────────────────────────────────

type RcaCapa struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	IncidentID          *uuid.UUID `json:"incident_id,omitempty"`
	RcaSummary          *string    `json:"rca_summary,omitempty"`
	RootCauses          []string   `json:"root_causes,omitempty"`
	CorrectiveActions   []string   `json:"corrective_actions,omitempty"`
	PreventiveActions   []string   `json:"preventive_actions,omitempty"`
	CapaOwner           *uuid.UUID `json:"capa_owner,omitempty"`
	DueDate             *time.Time `json:"due_date,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// ── 04 Infection Control ───────────────────────────────────────────────

type InfectionControl struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	WardID            *uuid.UUID `json:"ward_id,omitempty"`
	InfectionType     *string    `json:"infection_type,omitempty"`
	Pathogen          *string    `json:"pathogen,omitempty"`
	AffectedPatients  int        `json:"affected_patients"`
	ControlMeasures   *string    `json:"control_measures,omitempty"`
	IsolationRequired bool       `json:"isolation_required"`
	ReportedAt        *time.Time `json:"reported_at,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

// ── 05 Medication Safety ───────────────────────────────────────────────

type MedicationSafety struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	EventType       string     `json:"event_type"`
	MedicationName  *string    `json:"medication_name,omitempty"`
	PatientID       *uuid.UUID `json:"patient_id,omitempty"`
	PrescribedBy    *uuid.UUID `json:"prescribed_by,omitempty"`
	AdministeredBy  *uuid.UUID `json:"administered_by,omitempty"`
	ErrorCategory   *string    `json:"error_category,omitempty"`
	Severity        *string    `json:"severity,omitempty"`
	ActionTaken     *string    `json:"action_taken,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 06 Patient Safety Goals ────────────────────────────────────────────

type PatientSafetyGoal struct {
	ID               uuid.UUID `json:"id"`
	TenantID         uuid.UUID `json:"tenant_id"`
	GoalName         string    `json:"goal_name"`
	GoalDescription  *string   `json:"goal_description,omitempty"`
	TargetMetric     *float64  `json:"target_metric,omitempty"`
	CurrentMetric    *float64  `json:"current_metric,omitempty"`
	ComplianceRate   *float64  `json:"compliance_rate,omitempty"`
	Period           *string   `json:"period,omitempty"`
	Status           string    `json:"status"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}

// ── 07 Clinical Audits ─────────────────────────────────────────────────

type ClinicalAudit struct {
	ID               uuid.UUID       `json:"id"`
	TenantID         uuid.UUID       `json:"tenant_id"`
	AuditName        string          `json:"audit_name"`
	AuditType        *string         `json:"audit_type,omitempty"`
	Department       *string         `json:"department,omitempty"`
	AuditorID        *uuid.UUID      `json:"auditor_id,omitempty"`
	Findings         json.RawMessage `json:"findings,omitempty"`
	Recommendations  *string         `json:"recommendations,omitempty"`
	Score            *float64        `json:"score,omitempty"`
	ConductedAt      *time.Time      `json:"conducted_at,omitempty"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
}

// ── 08 NABH Checklists ─────────────────────────────────────────────────

type NabhChecklist struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ChecklistName      string     `json:"checklist_name"`
	Chapter            *string    `json:"chapter,omitempty"`
	Standard           *string    `json:"standard,omitempty"`
	ObjectiveElement   *string    `json:"objective_element,omitempty"`
	ComplianceStatus   *string    `json:"compliance_status,omitempty"`
	Evidence           *string    `json:"evidence,omitempty"`
	ReviewedBy         *uuid.UUID `json:"reviewed_by,omitempty"`
	ReviewedAt         *time.Time `json:"reviewed_at,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// ── 09 Accreditation Docs ──────────────────────────────────────────────

type AccreditationDoc struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	DocName             string     `json:"doc_name"`
	DocType             *string    `json:"doc_type,omitempty"`
	AccreditationBody   *string    `json:"accreditation_body,omitempty"`
	Version             *string    `json:"version,omitempty"`
	FileURL             *string    `json:"file_url,omitempty"`
	Status              string     `json:"status"`
	ValidUntil          *time.Time `json:"valid_until,omitempty"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// ── 10 Quality Dashboards ──────────────────────────────────────────────

type QualityDashboard struct {
	ID               uuid.UUID       `json:"id"`
	TenantID         uuid.UUID       `json:"tenant_id"`
	DashboardName    string          `json:"dashboard_name"`
	DashboardConfig  json.RawMessage `json:"dashboard_config,omitempty"`
	WidgetTypes      []string        `json:"widget_types,omitempty"`
	RefreshInterval  *int            `json:"refresh_interval,omitempty"`
	IsPublic         bool            `json:"is_public"`
	CreatedBy        *uuid.UUID      `json:"created_by,omitempty"`
	CreatedAt        time.Time       `json:"created_at"`
	UpdatedAt        time.Time       `json:"updated_at"`
}

// ── 11 Peer Reviews ────────────────────────────────────────────────────

type PeerReview struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	RevieweeID      uuid.UUID  `json:"reviewee_id"`
	ReviewerID      uuid.UUID  `json:"reviewer_id"`
	ReviewType      *string    `json:"review_type,omitempty"`
	ClinicalCaseID  *uuid.UUID `json:"clinical_case_id,omitempty"`
	Feedback        *string    `json:"feedback,omitempty"`
	Rating          *float64   `json:"rating,omitempty"`
	ReviewedAt      *time.Time `json:"reviewed_at,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 12 Benchmarking ────────────────────────────────────────────────────

type Benchmarking struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	BenchmarkName    string     `json:"benchmark_name"`
	MetricName       *string    `json:"metric_name,omitempty"`
	InternalValue    *float64   `json:"internal_value,omitempty"`
	ExternalValue    *float64   `json:"external_value,omitempty"`
	BenchmarkSource  *string    `json:"benchmark_source,omitempty"`
	Period           *string    `json:"period,omitempty"`
	Department       *string    `json:"department,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// ── Response wrappers ──────────────────────────────────────────────────

type QualityIndicatorListResponse struct{ Data []QualityIndicator `json:"data"` }
type IncidentReportListResponse struct{ Data []IncidentReport `json:"data"` }
type RcaCapaListResponse struct{ Data []RcaCapa `json:"data"` }
type InfectionControlListResponse struct{ Data []InfectionControl `json:"data"` }
type MedicationSafetyListResponse struct{ Data []MedicationSafety `json:"data"` }
type PatientSafetyGoalListResponse struct{ Data []PatientSafetyGoal `json:"data"` }
type ClinicalAuditListResponse struct{ Data []ClinicalAudit `json:"data"` }
type NabhChecklistListResponse struct{ Data []NabhChecklist `json:"data"` }
type AccreditationDocListResponse struct{ Data []AccreditationDoc `json:"data"` }
type QualityDashboardListResponse struct{ Data []QualityDashboard `json:"data"` }
type PeerReviewListResponse struct{ Data []PeerReview `json:"data"` }
type BenchmarkingListResponse struct{ Data []Benchmarking `json:"data"` }
