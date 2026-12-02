package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type ComplianceDPDP struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           *uuid.UUID `json:"patient_id,omitempty"`
	ConsentType         string     `json:"consent_type"`
	ConsentGiven        bool       `json:"consent_given"`
	ConsentDate         *time.Time `json:"consent_date,omitempty"`
	WithdrawalDate      *time.Time `json:"withdrawal_date,omitempty"`
	Purpose             string     `json:"purpose"`
	DataElements        []string   `json:"data_elements,omitempty"`
	RetentionPeriodDays *int       `json:"retention_period_days,omitempty"`
	DPDPVersion         string     `json:"dpdp_version"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type ComplianceDataRetention struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PolicyName            string     `json:"policy_name"`
	DataCategory          string     `json:"data_category"`
	RetentionPeriodDays   int        `json:"retention_period_days"`
	ArchiveAfterDays      *int       `json:"archive_after_days,omitempty"`
	DeleteAfterDays       *int       `json:"delete_after_days,omitempty"`
	LegalHold             bool       `json:"legal_hold"`
	ApplicableRegulations []string   `json:"applicable_regulations,omitempty"`
	IsActive              bool       `json:"is_active"`
	CreatedBy             *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type ComplianceConsentAudit struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	PatientID   uuid.UUID  `json:"patient_id"`
	ConsentID   *uuid.UUID `json:"consent_id,omitempty"`
	Action      string     `json:"action"`
	PerformedBy *uuid.UUID `json:"performed_by,omitempty"`
	PerformedAt time.Time  `json:"performed_at"`
	IPAddress   *string    `json:"ip_address,omitempty"`
	UserAgent   *string    `json:"user_agent,omitempty"`
	Notes       *string    `json:"notes,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
}

type ComplianceNABHDoc struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	StandardCode       string     `json:"standard_code"`
	StandardName       string     `json:"standard_name"`
	Objective          string     `json:"objective"`
	EvidenceRequired   *string    `json:"evidence_required,omitempty"`
	EvidenceProvided   *string    `json:"evidence_provided,omitempty"`
	ComplianceStatus   string     `json:"compliance_status"`
	AssessedBy         *uuid.UUID `json:"assessed_by,omitempty"`
	AssessedAt         *time.Time `json:"assessed_at,omitempty"`
	NextAssessmentDate *time.Time `json:"next_assessment_date,omitempty"`
	Remarks            *string    `json:"remarks,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type ComplianceJCIDoc struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	Chapter              string     `json:"chapter"`
	Standard             string     `json:"standard"`
	MeasurableElement    string     `json:"measurable_element"`
	Requirement          string     `json:"requirement"`
	ImplementationStatus string     `json:"implementation_status"`
	EvidenceDocuments    []string   `json:"evidence_documents,omitempty"`
	ResponsiblePerson    *uuid.UUID `json:"responsible_person,omitempty"`
	TargetDate           *time.Time `json:"target_date,omitempty"`
	CompletedDate        *time.Time `json:"completed_date,omitempty"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type ComplianceISODoc struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	ISOStandard       string     `json:"iso_standard"`
	Clause            string     `json:"clause"`
	Requirement       string     `json:"requirement"`
	CurrentStatus     string     `json:"current_status"`
	GapAnalysis       *string    `json:"gap_analysis,omitempty"`
	ActionPlan        *string    `json:"action_plan,omitempty"`
	ResponsiblePerson *uuid.UUID `json:"responsible_person,omitempty"`
	TargetDate        *time.Time `json:"target_date,omitempty"`
	CompletionDate    *time.Time `json:"completion_date,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type ComplianceBreachResponse struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	BreachID              string     `json:"breach_id"`
	BreachType            string     `json:"breach_type"`
	Severity              string     `json:"severity"`
	Description           string     `json:"description"`
	AffectedRecordsCount  *int       `json:"affected_records_count,omitempty"`
	AffectedPatientsCount *int       `json:"affected_patients_count,omitempty"`
	DiscoveredAt          time.Time  `json:"discovered_at"`
	ReportedAt            *time.Time `json:"reported_at,omitempty"`
	ContainmentActions    *string    `json:"containment_actions,omitempty"`
	RemediationActions    *string    `json:"remediation_actions,omitempty"`
	Status                string     `json:"status"`
	ReportedToRegulator   bool       `json:"reported_to_regulator"`
	DPDPNotified          bool       `json:"dpdp_notified"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type ComplianceRiskRegister struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	RiskID             string     `json:"risk_id"`
	RiskDescription    string     `json:"risk_description"`
	RiskCategory       string     `json:"risk_category"`
	Likelihood         int        `json:"likelihood"`
	Impact             int        `json:"impact"`
	RiskScore          int        `json:"risk_score"`
	RiskLevel          string     `json:"risk_level"`
	MitigationStrategy *string    `json:"mitigation_strategy,omitempty"`
	RiskOwner          *uuid.UUID `json:"risk_owner,omitempty"`
	ReviewDate         *time.Time `json:"review_date,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type CompliancePolicy struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PolicyName     string     `json:"policy_name"`
	PolicyCategory string     `json:"policy_category"`
	Version        string     `json:"version"`
	EffectiveDate  time.Time  `json:"effective_date"`
	ReviewDate     *time.Time `json:"review_date,omitempty"`
	ExpiryDate     *time.Time `json:"expiry_date,omitempty"`
	Content        *string    `json:"content,omitempty"`
	ApprovedBy     *uuid.UUID `json:"approved_by,omitempty"`
	ApprovedAt     *time.Time `json:"approved_at,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type ComplianceTraining struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	TrainingName       string     `json:"training_name"`
	TrainingType       string     `json:"training_type"`
	Description        *string    `json:"description,omitempty"`
	TargetRoles        []string   `json:"target_roles,omitempty"`
	FrequencyMonths    *int       `json:"frequency_months,omitempty"`
	CompletionDeadline *time.Time `json:"completion_deadline,omitempty"`
	Status             string     `json:"status"`
	CreatedBy          *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type ComplianceAuditSchedule struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	AuditName       string     `json:"audit_name"`
	AuditType       string     `json:"audit_type"`
	Scope           *string    `json:"scope,omitempty"`
	ScheduledDate   time.Time  `json:"scheduled_date"`
	DurationDays    int        `json:"duration_days"`
	LeadAuditor     *uuid.UUID `json:"lead_auditor,omitempty"`
	AuditTeam       []string   `json:"audit_team,omitempty"`
	DepartmentScope []string   `json:"department_scope,omitempty"`
	Status          string     `json:"status"`
	FindingsCount   int        `json:"findings_count"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type ComplianceCorrectiveAction struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	ActionID            string     `json:"action_id"`
	SourceType          string     `json:"source_type"`
	SourceID            *uuid.UUID `json:"source_id,omitempty"`
	Description         string     `json:"description"`
	RootCause           *string    `json:"root_cause,omitempty"`
	CorrectiveAction    string     `json:"corrective_action"`
	PreventiveAction    *string    `json:"preventive_action,omitempty"`
	AssignedTo          *uuid.UUID `json:"assigned_to,omitempty"`
	DueDate             *time.Time `json:"due_date,omitempty"`
	CompletedDate       *time.Time `json:"completed_date,omitempty"`
	VerificationMethod  *string    `json:"verification_method,omitempty"`
	EffectivenessReview *string    `json:"effectiveness_review,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// Response wrappers
type ComplianceDPDPListResponse struct {
	Data []ComplianceDPDP `json:"data"`
}
type ComplianceDataRetentionListResponse struct {
	Data []ComplianceDataRetention `json:"data"`
}
type ComplianceConsentAuditListResponse struct {
	Data []ComplianceConsentAudit `json:"data"`
}
type ComplianceNABHDocListResponse struct {
	Data []ComplianceNABHDoc `json:"data"`
}
type ComplianceJCIDocListResponse struct {
	Data []ComplianceJCIDoc `json:"data"`
}
type ComplianceISODocListResponse struct {
	Data []ComplianceISODoc `json:"data"`
}
type ComplianceBreachResponseListResponse struct {
	Data []ComplianceBreachResponse `json:"data"`
}
type ComplianceRiskRegisterListResponse struct {
	Data []ComplianceRiskRegister `json:"data"`
}
type CompliancePolicyListResponse struct {
	Data []CompliancePolicy `json:"data"`
}
type ComplianceTrainingListResponse struct {
	Data []ComplianceTraining `json:"data"`
}
type ComplianceAuditScheduleListResponse struct {
	Data []ComplianceAuditSchedule `json:"data"`
}
type ComplianceCorrectiveActionListResponse struct {
	Data []ComplianceCorrectiveAction `json:"data"`
}
