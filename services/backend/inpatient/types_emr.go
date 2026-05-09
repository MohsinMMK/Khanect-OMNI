package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type EMRProblemList struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	ProblemDescription string    `json:"problem_description"`
	ICDCode           *string    `json:"icd_code,omitempty"`
	OnsetDate         *time.Time `json:"onset_date,omitempty"`
	Status            string     `json:"status"`
	Severity          *string    `json:"severity,omitempty"`
	RecordedBy        *uuid.UUID `json:"recorded_by,omitempty"`
	Notes             *string    `json:"notes,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type EMRAllergyAlert struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	Allergen           string     `json:"allergen"`
	AllergenType       *string    `json:"allergen_type,omitempty"`
	ReactionDescription string    `json:"reaction_description"`
	Severity           string     `json:"severity"`
	OnsetDate          *time.Time `json:"onset_date,omitempty"`
	VerifiedBy         *uuid.UUID `json:"verified_by,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type EMRMedicationHistory struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PatientID      uuid.UUID  `json:"patient_id"`
	MedicationName string     `json:"medication_name"`
	GenericName    *string    `json:"generic_name,omitempty"`
	Dosage         *string    `json:"dosage,omitempty"`
	Route          *string    `json:"route,omitempty"`
	Frequency      *string    `json:"frequency,omitempty"`
	PrescribedBy   *uuid.UUID `json:"prescribed_by,omitempty"`
	PrescribedDate *time.Time `json:"prescribed_date,omitempty"`
	StartDate      *time.Time `json:"start_date,omitempty"`
	EndDate        *time.Time `json:"end_date,omitempty"`
	Status         string     `json:"status"`
	Indication     *string    `json:"indication,omitempty"`
	Notes          *string    `json:"notes,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type EMRImmunizationRecord struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	VaccineName           string     `json:"vaccine_name"`
	VaccineCode           *string    `json:"vaccine_code,omitempty"`
	DoseNumber            *int       `json:"dose_number,omitempty"`
	AdministrationDate    time.Time  `json:"administration_date"`
	AdministeringProvider *uuid.UUID `json:"administering_provider,omitempty"`
	LotNumber             *string    `json:"lot_number,omitempty"`
	ExpirationDate        *time.Time `json:"expiration_date,omitempty"`
	Site                  *string    `json:"site,omitempty"`
	Route                 *string    `json:"route,omitempty"`
	Reaction              *string    `json:"reaction,omitempty"`
	NextDueDate           *time.Time `json:"next_due_date,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type EMRClinicalNote struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	EncounterID          *uuid.UUID `json:"encounter_id,omitempty"`
	NoteType             string     `json:"note_type"`
	ChiefComplaint       *string    `json:"chief_complaint,omitempty"`
	HistoryOfPresentIllness *string `json:"history_of_present_illness,omitempty"`
	Assessment           *string    `json:"assessment,omitempty"`
	Plan                 *string    `json:"plan,omitempty"`
	Subjective           *string    `json:"subjective,omitempty"`
	Objective            *string    `json:"objective,omitempty"`
	AuthorID             uuid.UUID  `json:"author_id"`
	CosignerID           *uuid.UUID `json:"cosigner_id,omitempty"`
	Status               string     `json:"status"`
	SignedAt             *time.Time `json:"signed_at,omitempty"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type EMRDigitalSignature struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	DocumentID      uuid.UUID  `json:"document_id"`
	DocumentType    string     `json:"document_type"`
	SignerID        uuid.UUID  `json:"signer_id"`
	SignatureHash   string     `json:"signature_hash"`
	SignedAt        time.Time  `json:"signed_at"`
	IPAddress       *string    `json:"ip_address,omitempty"`
	UserAgent       *string    `json:"user_agent,omitempty"`
	ValidityStatus  string     `json:"validity_status"`
	CreatedAt       time.Time  `json:"created_at"`
}

type EMREncounterSummary struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              uuid.UUID  `json:"patient_id"`
	EncounterID            uuid.UUID  `json:"encounter_id"`
	EncounterType          string     `json:"encounter_type"`
	EncounterDate          time.Time  `json:"encounter_date"`
	ProviderID             *uuid.UUID `json:"provider_id,omitempty"`
	Department             *string    `json:"department,omitempty"`
	ChiefComplaint         *string    `json:"chief_complaint,omitempty"`
	Diagnosis              *string    `json:"diagnosis,omitempty"`
	Procedures             *string    `json:"procedures,omitempty"`
	Medications            *string    `json:"medications,omitempty"`
	FollowUpInstructions   *string    `json:"follow_up_instructions,omitempty"`
	DischargeDisposition   *string    `json:"discharge_disposition,omitempty"`
	SummaryText            *string    `json:"summary_text,omitempty"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type EMRCareTransition struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	PatientID               uuid.UUID  `json:"patient_id"`
	FromLocation            string     `json:"from_location"`
	ToLocation              string     `json:"to_location"`
	TransitionType          string     `json:"transition_type"`
	TransitionDate          time.Time  `json:"transition_date"`
	HandoffProviderID       *uuid.UUID `json:"handoff_provider_id,omitempty"`
	ReceivingProviderID     *uuid.UUID `json:"receiving_provider_id,omitempty"`
	HandoffNotes            *string    `json:"handoff_notes,omitempty"`
	CriticalItems           *string    `json:"critical_items,omitempty"`
	MedicationsReconciled   bool       `json:"medications_reconciled"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type EMRDocumentVersion struct {
	ID               uuid.UUID       `json:"id"`
	TenantID         uuid.UUID       `json:"tenant_id"`
	DocumentID       uuid.UUID       `json:"document_id"`
	DocumentType     string          `json:"document_type"`
	VersionNumber    int             `json:"version_number"`
	Content          *string         `json:"content,omitempty"`
	ContentHash      *string         `json:"content_hash,omitempty"`
	ChangesSummary   *string         `json:"changes_summary,omitempty"`
	ChangedBy        *uuid.UUID      `json:"changed_by,omitempty"`
	ChangeReason     *string         `json:"change_reason,omitempty"`
	IsCurrent        bool            `json:"is_current"`
	CreatedAt        time.Time       `json:"created_at"`
}

type EMRAuditTrail struct {
	ID            uuid.UUID       `json:"id"`
	TenantID      uuid.UUID       `json:"tenant_id"`
	PatientID     *uuid.UUID      `json:"patient_id,omitempty"`
	RecordID      uuid.UUID       `json:"record_id"`
	RecordType    string          `json:"record_type"`
	Action        string          `json:"action"`
	PerformedBy   *uuid.UUID      `json:"performed_by,omitempty"`
	PerformedAt   time.Time       `json:"performed_at"`
	IPAddress     *string         `json:"ip_address,omitempty"`
	UserAgent     *string         `json:"user_agent,omitempty"`
	OldValues     json.RawMessage `json:"old_values,omitempty"`
	NewValues     json.RawMessage `json:"new_values,omitempty"`
	AccessReason  *string         `json:"access_reason,omitempty"`
	CreatedAt     time.Time       `json:"created_at"`
}

type EMRDataExport struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PatientID      *uuid.UUID `json:"patient_id,omitempty"`
	ExportType     string     `json:"export_type"`
	ExportFormat   string     `json:"export_format"`
	Sections       []string   `json:"sections,omitempty"`
	RequestedBy    *uuid.UUID `json:"requested_by,omitempty"`
	RequestReason  *string    `json:"request_reason,omitempty"`
	Status         string     `json:"status"`
	FileURL        *string    `json:"file_url,omitempty"`
	CompletedAt    *time.Time `json:"completed_at,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type EMRPatientPortal struct {
	ID                         uuid.UUID       `json:"id"`
	TenantID                   uuid.UUID       `json:"tenant_id"`
	PatientID                  uuid.UUID       `json:"patient_id"`
	PortalAccessEnabled        bool            `json:"portal_access_enabled"`
	AccessLevel                string          `json:"access_level"`
	LastLogin                  *time.Time      `json:"last_login,omitempty"`
	PreferredLanguage          *string         `json:"preferred_language,omitempty"`
	CommunicationPreferences   json.RawMessage `json:"communication_preferences,omitempty"`
	EmergencyContactName       *string         `json:"emergency_contact_name,omitempty"`
	EmergencyContactPhone      *string         `json:"emergency_contact_phone,omitempty"`
	EmergencyContactRelationship *string       `json:"emergency_contact_relationship,omitempty"`
	Status                     string          `json:"status"`
	CreatedAt                  time.Time       `json:"created_at"`
	UpdatedAt                  time.Time       `json:"updated_at"`
}

// Response wrappers
type EMRProblemListListResponse struct{ Data []EMRProblemList `json:"data"` }
type EMRAllergyAlertListResponse struct{ Data []EMRAllergyAlert `json:"data"` }
type EMRMedicationHistoryListResponse struct{ Data []EMRMedicationHistory `json:"data"` }
type EMRImmunizationRecordListResponse struct{ Data []EMRImmunizationRecord `json:"data"` }
type EMRClinicalNoteListResponse struct{ Data []EMRClinicalNote `json:"data"` }
type EMRDigitalSignatureListResponse struct{ Data []EMRDigitalSignature `json:"data"` }
type EMREncounterSummaryListResponse struct{ Data []EMREncounterSummary `json:"data"` }
type EMRCareTransitionListResponse struct{ Data []EMRCareTransition `json:"data"` }
type EMRDocumentVersionListResponse struct{ Data []EMRDocumentVersion `json:"data"` }
type EMRAuditTrailListResponse struct{ Data []EMRAuditTrail `json:"data"` }
type EMRDataExportListResponse struct{ Data []EMRDataExport `json:"data"` }
type EMRPatientPortalListResponse struct{ Data []EMRPatientPortal `json:"data"` }