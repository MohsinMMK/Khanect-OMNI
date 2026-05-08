package inpatient

import (
	"time"

	"github.com/google/uuid"
)

// --- 04 Clinical Decision Support ---

type DrugAlertRule struct {
	ID            uuid.UUID `json:"id"`
	TenantID      uuid.UUID `json:"tenant_id"`
	DrugName      string    `json:"drug_name"`
	AlertType     string    `json:"alert_type"`
	ConditionJSON []byte    `json:"condition_json"`
	Severity      string    `json:"severity"`
	Message       string    `json:"message"`
	Enabled       bool      `json:"enabled"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type ClinicalProtocol struct {
	ID        uuid.UUID `json:"id"`
	TenantID  uuid.UUID `json:"tenant_id"`
	Name      string    `json:"name"`
	Specialty *string   `json:"specialty,omitempty"`
	Steps     []byte    `json:"steps"`
	Version   int       `json:"version"`
	Active    bool      `json:"active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// --- 05 Care Plans ---

type CarePlan struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	PatientID   uuid.UUID  `json:"patient_id"`
	Title       string     `json:"title"`
	Description *string    `json:"description,omitempty"`
	Status      string     `json:"status"`
	StartDate   *time.Time `json:"start_date,omitempty"`
	EndDate     *time.Time `json:"end_date,omitempty"`
	CreatedBy   *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type CarePlanMilestone struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	CarePlanID   uuid.UUID  `json:"care_plan_id"`
	Title        string     `json:"title"`
	TargetDate   *time.Time `json:"target_date,omitempty"`
	CompletedAt  *time.Time `json:"completed_at,omitempty"`
	Status       string     `json:"status"`
	CreatedAt    time.Time  `json:"created_at"`
}

// --- 06 Nursing Documentation ---

type NursingNote struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	PatientID    uuid.UUID `json:"patient_id"`
	AdmissionID  *uuid.UUID `json:"admission_id,omitempty"`
	NoteType     string    `json:"note_type"`
	Body         string    `json:"body"`
	RecordedAt   time.Time `json:"recorded_at"`
	RecordedBy   *uuid.UUID `json:"recorded_by,omitempty"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type MedicationAdminRecord struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	MedicationID    uuid.UUID  `json:"medication_id"`
	ScheduledAt     time.Time  `json:"scheduled_at"`
	AdministeredAt  *time.Time `json:"administered_at,omitempty"`
	AdministeredBy  *uuid.UUID `json:"administered_by,omitempty"`
	Status          string     `json:"status"`
	Notes           *string    `json:"notes,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
}

type IntakeOutputRecord struct {
	ID          uuid.UUID `json:"id"`
	TenantID    uuid.UUID `json:"tenant_id"`
	PatientID   uuid.UUID `json:"patient_id"`
	RecordType  string    `json:"record_type"`
	Category    string    `json:"category"`
	AmountMl    int       `json:"amount_ml"`
	RecordedAt  time.Time `json:"recorded_at"`
	RecordedBy  *uuid.UUID `json:"recorded_by,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
}

// --- 07 Pathology ---

type LabSample struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	OrderID          *uuid.UUID `json:"order_id,omitempty"`
	SampleType       string     `json:"sample_type"`
	Barcode          *string    `json:"barcode,omitempty"`
	CollectedAt      *time.Time `json:"collected_at,omitempty"`
	CollectedBy      *uuid.UUID `json:"collected_by,omitempty"`
	Status           string     `json:"status"`
	RejectionReason  *string    `json:"rejection_reason,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type LabQCResult struct {
	ID              uuid.UUID `json:"id"`
	TenantID        uuid.UUID `json:"tenant_id"`
	SampleID        uuid.UUID `json:"sample_id"`
	QCParameter     string    `json:"qc_parameter"`
	ObservedValue   *float64  `json:"observed_value,omitempty"`
	ExpectedRange   *string   `json:"expected_range,omitempty"`
	Passed          bool      `json:"passed"`
	TestedAt        time.Time `json:"tested_at"`
	TestedBy        *uuid.UUID `json:"tested_by,omitempty"`
	CreatedAt       time.Time `json:"created_at"`
}

// --- 08 Radiology ---

type RadiologyOrder struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	PatientID    uuid.UUID  `json:"patient_id"`
	StudyType    string     `json:"study_type"`
	BodyPart     string     `json:"body_part"`
	Priority     string     `json:"priority"`
	Indication   *string    `json:"indication,omitempty"`
	Status       string     `json:"status"`
	ScheduledAt  *time.Time `json:"scheduled_at,omitempty"`
	CompletedAt  *time.Time `json:"completed_at,omitempty"`
	CreatedBy    *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type ImagingStudy struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	OrderID           uuid.UUID  `json:"order_id"`
	AccessionNumber   *string    `json:"accession_number,omitempty"`
	Modality          string     `json:"modality"`
	StudyDescription  *string    `json:"study_description,omitempty"`
	PerformedAt       *time.Time `json:"performed_at,omitempty"`
	PerformedBy       *uuid.UUID `json:"performed_by,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

// --- 09 Blood Bank ---

type BloodInventory struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	BloodGroup       string     `json:"blood_group"`
	ComponentType    string     `json:"component_type"`
	UnitsAvailable   int        `json:"units_available"`
	ExpiryDate       time.Time  `json:"expiry_date"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type CrossMatchRequest struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	BloodGroup       string     `json:"blood_group"`
	ComponentType    string     `json:"component_type"`
	UnitsRequired    int        `json:"units_required"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type TransfusionLog struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	CrossMatchID     uuid.UUID  `json:"cross_match_id"`
	UnitID           *uuid.UUID `json:"unit_id,omitempty"`
	StartedAt        time.Time  `json:"started_at"`
	CompletedAt      *time.Time `json:"completed_at,omitempty"`
	VitalSigns       []byte     `json:"vital_signs,omitempty"`
	ReactionObserved bool       `json:"reaction_observed"`
	ReactionDetails  *string    `json:"reaction_details,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
}

// --- 10 Dietary ---

type DietOrder struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	DietType         string     `json:"diet_type"`
	Texture          *string    `json:"texture,omitempty"`
	Allergies        []string   `json:"allergies,omitempty"`
	Restrictions     []string   `json:"restrictions,omitempty"`
	CaloriesPerDay   *int       `json:"calories_per_day,omitempty"`
	Status           string     `json:"status"`
	CreatedBy        *uuid.UUID `json:"created_by,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// --- 11 Physiotherapy ---

type PhysioSession struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	SessionType      string     `json:"session_type"`
	Goals            []string   `json:"goals,omitempty"`
	Exercises        []byte     `json:"exercises,omitempty"`
	DurationMinutes  *int       `json:"duration_minutes,omitempty"`
	PainScoreBefore  *int       `json:"pain_score_before,omitempty"`
	PainScoreAfter   *int       `json:"pain_score_after,omitempty"`
	Notes            *string    `json:"notes,omitempty"`
	SessionDate      time.Time  `json:"session_date"`
	TherapistID      *uuid.UUID `json:"therapist_id,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// --- 12 Clinical Alerts v2 ---

type AlertEscalationChain struct {
	ID                  uuid.UUID `json:"id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	AlertType           string    `json:"alert_type"`
	Level               int       `json:"level"`
	NotifyRole          string    `json:"notify_role"`
	NotifyAfterMinutes  int       `json:"notify_after_minutes"`
	CreatedAt           time.Time `json:"created_at"`
}

type AlertSnoozeRule struct {
	ID                    uuid.UUID `json:"id"`
	TenantID              uuid.UUID `json:"tenant_id"`
	AlertType             string    `json:"alert_type"`
	MaxSnoozeCount        int       `json:"max_snooze_count"`
	SnoozeDurationMinutes int       `json:"snooze_duration_minutes"`
	CreatedAt             time.Time `json:"created_at"`
}

// Response wrappers

type DrugAlertRuleListResponse struct {
	Data []DrugAlertRule `json:"data"`
}

type ClinicalProtocolListResponse struct {
	Data []ClinicalProtocol `json:"data"`
}

type CarePlanResponse struct {
	Data *CarePlan `json:"data"`
}

type CarePlanListResponse struct {
	Data []CarePlan `json:"data"`
}

type NursingNoteResponse struct {
	Data *NursingNote `json:"data"`
}

type NursingNoteListResponse struct {
	Data []NursingNote `json:"data"`
}

type LabSampleResponse struct {
	Data *LabSample `json:"data"`
}

type LabSampleListResponse struct {
	Data []LabSample `json:"data"`
}

type RadiologyOrderResponse struct {
	Data *RadiologyOrder `json:"data"`
}

type RadiologyOrderListResponse struct {
	Data []RadiologyOrder `json:"data"`
}

type BloodInventoryListResponse struct {
	Data []BloodInventory `json:"data"`
}

type CrossMatchResponse struct {
	Data *CrossMatchRequest `json:"data"`
}

type DietOrderResponse struct {
	Data *DietOrder `json:"data"`
}

type PhysioSessionResponse struct {
	Data *PhysioSession `json:"data"`
}

type PhysioSessionListResponse struct {
	Data []PhysioSession `json:"data"`
}
