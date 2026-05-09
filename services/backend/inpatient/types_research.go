package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type ResearchStudy struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	StudyTitle              string     `json:"study_title"`
	StudyCode               string     `json:"study_code"`
	ProtocolNumber          *string    `json:"protocol_number,omitempty"`
	Phase                   *string    `json:"phase,omitempty"`
	Status                  string     `json:"status"`
	Sponsor                 *string    `json:"sponsor,omitempty"`
	PrincipalInvestigatorID *uuid.UUID `json:"principal_investigator_id,omitempty"`
	StartDate               *time.Time `json:"start_date,omitempty"`
	EndDate                 *time.Time `json:"end_date,omitempty"`
	TargetEnrollment        int        `json:"target_enrollment"`
	ActualEnrollment        int        `json:"actual_enrollment"`
	Description             *string    `json:"description,omitempty"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type ResearchParticipant struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	StudyID          uuid.UUID  `json:"study_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	ParticipantCode  string     `json:"participant_code"`
	EnrollmentDate   time.Time  `json:"enrollment_date"`
	Status           string     `json:"status"`
	WithdrawalReason *string    `json:"withdrawal_reason,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type ResearchInformedConsent struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	StudyID            uuid.UUID  `json:"study_id"`
	ParticipantID      uuid.UUID  `json:"participant_id"`
	ConsentVersion     string     `json:"consent_version"`
	ConsentDate        time.Time  `json:"consent_date"`
	ConsentStatus      string     `json:"consent_status"`
	ConsentDocumentURL *string    `json:"consent_document_url,omitempty"`
	WitnessID          *uuid.UUID `json:"witness_id,omitempty"`
	Notes              *string    `json:"notes,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type ResearchAdverseEvent struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	StudyID             uuid.UUID  `json:"study_id"`
	ParticipantID       uuid.UUID  `json:"participant_id"`
	EventDescription    string     `json:"event_description"`
	Severity            string     `json:"severity"`
	Causality           *string    `json:"causality,omitempty"`
	OnsetDate           time.Time  `json:"onset_date"`
	ResolutionDate      *time.Time `json:"resolution_date,omitempty"`
	Outcome             *string    `json:"outcome,omitempty"`
	ReportedToRegulator bool       `json:"reported_to_regulator"`
	ReportDate          *time.Time `json:"report_date,omitempty"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type ResearchRandomization struct {
	ID                      uuid.UUID       `json:"id"`
	TenantID                uuid.UUID       `json:"tenant_id"`
	StudyID                 uuid.UUID       `json:"study_id"`
	ParticipantID           uuid.UUID       `json:"participant_id"`
	RandomizationCode       string          `json:"randomization_code"`
	ArmAssignment           string          `json:"arm_assignment"`
	RandomizationDate       time.Time       `json:"randomization_date"`
	StratificationFactors   json.RawMessage `json:"stratification_factors,omitempty"`
	CreatedAt               time.Time       `json:"created_at"`
	UpdatedAt               time.Time       `json:"updated_at"`
}

type ResearchRegulatorySubmission struct {
	ID                uuid.UUID       `json:"id"`
	TenantID          uuid.UUID       `json:"tenant_id"`
	StudyID           uuid.UUID       `json:"study_id"`
	SubmissionType    string          `json:"submission_type"`
	AuthorityName     string          `json:"authority_name"`
	SubmissionDate    time.Time       `json:"submission_date"`
	ApprovalDate      *time.Time      `json:"approval_date,omitempty"`
	ApprovalReference *string         `json:"approval_reference,omitempty"`
	Status            string          `json:"status"`
	Documents         json.RawMessage `json:"documents,omitempty"`
	CreatedAt         time.Time       `json:"created_at"`
	UpdatedAt         time.Time       `json:"updated_at"`
}

type ResearchDataCollection struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	StudyID      uuid.UUID  `json:"study_id"`
	ParticipantID uuid.UUID `json:"participant_id"`
	VisitNumber  int        `json:"visit_number"`
	VisitDate    time.Time  `json:"visit_date"`
	DataPoint    string     `json:"data_point"`
	DataValue    *string    `json:"data_value,omitempty"`
	DataType     *string    `json:"data_type,omitempty"`
	CollectedBy  *uuid.UUID `json:"collected_by,omitempty"`
	Verified     bool       `json:"verified"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type ResearchProtocol struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	StudyID            uuid.UUID  `json:"study_id"`
	ProtocolVersion    string     `json:"protocol_version"`
	ProtocolDocumentURL string    `json:"protocol_document_url"`
	EffectiveDate      time.Time  `json:"effective_date"`
	Status             string     `json:"status"`
	AmendmentReason    *string    `json:"amendment_reason,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type ResearchEthicsApproval struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	StudyID          uuid.UUID  `json:"study_id"`
	EthicsCommittee  string     `json:"ethics_committee"`
	ApprovalNumber   string     `json:"approval_number"`
	ApprovalDate     time.Time  `json:"approval_date"`
	ExpiryDate       *time.Time `json:"expiry_date,omitempty"`
	Status           string     `json:"status"`
	Conditions       *string    `json:"conditions,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type ResearchPublication struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	StudyID          uuid.UUID  `json:"study_id"`
	Title            string     `json:"title"`
	Authors          string     `json:"authors"`
	JournalName      *string    `json:"journal_name,omitempty"`
	PublicationDate  *time.Time `json:"publication_date,omitempty"`
	DOI              *string    `json:"doi,omitempty"`
	PubMedID         *string    `json:"pubmed_id,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type ResearchGrant struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	StudyID        uuid.UUID  `json:"study_id"`
	GrantTitle     string     `json:"grant_title"`
	FundingAgency  string     `json:"funding_agency"`
	GrantAmount    float64    `json:"grant_amount"`
	Currency       string     `json:"currency"`
	StartDate      *time.Time `json:"start_date,omitempty"`
	EndDate        *time.Time `json:"end_date,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type ResearchAnalytic struct {
	ID            uuid.UUID `json:"id"`
	TenantID      uuid.UUID `json:"tenant_id"`
	StudyID       uuid.UUID `json:"study_id"`
	MetricName    string    `json:"metric_name"`
	MetricValue   float64   `json:"metric_value"`
	MetricUnit    *string   `json:"metric_unit,omitempty"`
	Period        string    `json:"period"`
	CalculatedAt  time.Time `json:"calculated_at"`
	CreatedAt     time.Time `json:"created_at"`
}

// Response wrappers
type ResearchStudyListResponse struct{ Data []ResearchStudy `json:"data"` }
type ResearchParticipantListResponse struct{ Data []ResearchParticipant `json:"data"` }
type ResearchInformedConsentListResponse struct{ Data []ResearchInformedConsent `json:"data"` }
type ResearchAdverseEventListResponse struct{ Data []ResearchAdverseEvent `json:"data"` }
type ResearchRandomizationListResponse struct{ Data []ResearchRandomization `json:"data"` }
type ResearchRegulatorySubmissionListResponse struct{ Data []ResearchRegulatorySubmission `json:"data"` }
type ResearchDataCollectionListResponse struct{ Data []ResearchDataCollection `json:"data"` }
type ResearchProtocolListResponse struct{ Data []ResearchProtocol `json:"data"` }
type ResearchEthicsApprovalListResponse struct{ Data []ResearchEthicsApproval `json:"data"` }
type ResearchPublicationListResponse struct{ Data []ResearchPublication `json:"data"` }
type ResearchGrantListResponse struct{ Data []ResearchGrant `json:"data"` }
type ResearchAnalyticListResponse struct{ Data []ResearchAnalytic `json:"data"` }
