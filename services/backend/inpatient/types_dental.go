package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

type DentalCharting struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	PatientID   uuid.UUID  `json:"patient_id"`
	ToothNumber int        `json:"tooth_number"`
	Surface     *string    `json:"surface,omitempty"`
	Condition   string     `json:"condition"`
	Notes       *string    `json:"notes,omitempty"`
	ChartedBy   *uuid.UUID `json:"charted_by,omitempty"`
	ChartedAt   time.Time  `json:"charted_at"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type DentalTreatmentPlan struct {
	ID                 uuid.UUID       `json:"id"`
	TenantID           uuid.UUID       `json:"tenant_id"`
	PatientID          uuid.UUID       `json:"patient_id"`
	PlanName           string          `json:"plan_name"`
	Diagnosis          string          `json:"diagnosis"`
	ProposedTreatments json.RawMessage `json:"proposed_treatments,omitempty"`
	EstimatedCost      float64         `json:"estimated_cost"`
	Status             string          `json:"status"`
	ApprovedBy         *uuid.UUID      `json:"approved_by,omitempty"`
	ApprovedAt         *time.Time      `json:"approved_at,omitempty"`
	CreatedAt          time.Time       `json:"created_at"`
	UpdatedAt          time.Time       `json:"updated_at"`
}

type DentalOrthodonticTracking struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	TreatmentType    string     `json:"treatment_type"`
	StartDate        time.Time  `json:"start_date"`
	EstimatedEndDate *time.Time `json:"estimated_end_date,omitempty"`
	ActualEndDate    *time.Time `json:"actual_end_date,omitempty"`
	ProgressNotes    *string    `json:"progress_notes,omitempty"`
	AdjustmentCount  int        `json:"adjustment_count"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type DentalOralSurgery struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	ProcedureType      string     `json:"procedure_type"`
	ToothNumber        *int       `json:"tooth_number,omitempty"`
	SurgeonID          *uuid.UUID `json:"surgeon_id,omitempty"`
	SurgeryDate        time.Time  `json:"surgery_date"`
	AnesthesiaType     *string    `json:"anesthesia_type,omitempty"`
	Complications      *string    `json:"complications,omitempty"`
	PostOpInstructions *string    `json:"post_op_instructions,omitempty"`
	FollowUpRequired   bool       `json:"follow_up_required"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type DentalEndodontic struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	ToothNumber     int        `json:"tooth_number"`
	ProcedureType   string     `json:"procedure_type"`
	CanalsTreated   *int       `json:"canals_treated,omitempty"`
	FillingMaterial *string    `json:"filling_material,omitempty"`
	DentistID       *uuid.UUID `json:"dentist_id,omitempty"`
	ProcedureDate   time.Time  `json:"procedure_date"`
	Outcome         *string    `json:"outcome,omitempty"`
	Notes           *string    `json:"notes,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type DentalProsthodontic struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	RestorationType string     `json:"restoration_type"`
	ToothNumbers    []int      `json:"tooth_numbers,omitempty"`
	Material        *string    `json:"material,omitempty"`
	LabOrderID      *string    `json:"lab_order_id,omitempty"`
	Shade           *string    `json:"shade,omitempty"`
	DentistID       *uuid.UUID `json:"dentist_id,omitempty"`
	InsertionDate   *time.Time `json:"insertion_date,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type DentalImaging struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	ImageType       string     `json:"image_type"`
	ImageURL        string     `json:"image_url"`
	ToothNumbers    []int      `json:"tooth_numbers,omitempty"`
	Findings        *string    `json:"findings,omitempty"`
	RadiologistID   *uuid.UUID `json:"radiologist_id,omitempty"`
	ImageDate       time.Time  `json:"image_date"`
	RadiationDoseMs *float64   `json:"radiation_dose_msv,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type DentalPeriodontic struct {
	ID                uuid.UUID       `json:"id"`
	TenantID          uuid.UUID       `json:"tenant_id"`
	PatientID         uuid.UUID       `json:"patient_id"`
	Diagnosis         string          `json:"diagnosis"`
	PocketDepths      json.RawMessage `json:"pocket_depths,omitempty"`
	BleedingOnProbing bool            `json:"bleeding_on_probing"`
	MobilityGrades    json.RawMessage `json:"mobility_grades,omitempty"`
	RecessionMm       *float64        `json:"recession_mm,omitempty"`
	TreatmentPlan     *string         `json:"treatment_plan,omitempty"`
	DentistID         *uuid.UUID      `json:"dentist_id,omitempty"`
	AssessmentDate    time.Time       `json:"assessment_date"`
	CreatedAt         time.Time       `json:"created_at"`
	UpdatedAt         time.Time       `json:"updated_at"`
}

type DentalPediatric struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	AgeAtVisit            int        `json:"age_at_visit"`
	PrimaryTeethPresent   *int       `json:"primary_teeth_present,omitempty"`
	PermanentTeethPresent *int       `json:"permanent_teeth_present,omitempty"`
	CariesRisk            *string    `json:"caries_risk,omitempty"`
	FluorideApplied       bool       `json:"fluoride_applied"`
	SealantsApplied       bool       `json:"sealants_applied"`
	BehavioralNotes       *string    `json:"behavioral_notes,omitempty"`
	DentistID             *uuid.UUID `json:"dentist_id,omitempty"`
	VisitDate             time.Time  `json:"visit_date"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type DentalImplant struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PatientID      uuid.UUID  `json:"patient_id"`
	ImplantBrand   *string    `json:"implant_brand,omitempty"`
	ImplantSize    *string    `json:"implant_size,omitempty"`
	PlacementSite  string     `json:"placement_site"`
	SurgeonID      *uuid.UUID `json:"surgeon_id,omitempty"`
	PlacementDate  time.Time  `json:"placement_date"`
	LoadingDate    *time.Time `json:"loading_date,omitempty"`
	BoneQuality    *string    `json:"bone_quality,omitempty"`
	StabilityValue *float64   `json:"stability_value,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type DentalOralPathology struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	LesionLocation     string     `json:"lesion_location"`
	LesionDescription  string     `json:"lesion_description"`
	LesionType         *string    `json:"lesion_type,omitempty"`
	BiopsyTaken        bool       `json:"biopsy_taken"`
	BiopsyDate         *time.Time `json:"biopsy_date,omitempty"`
	HistopathDiagnosis *string    `json:"histopath_diagnosis,omitempty"`
	PathologistID      *uuid.UUID `json:"pathologist_id,omitempty"`
	DentistID          *uuid.UUID `json:"dentist_id,omitempty"`
	ExaminationDate    time.Time  `json:"examination_date"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type DentalLabOrder struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	LabName            string     `json:"lab_name"`
	OrderType          string     `json:"order_type"`
	WorkDescription    string     `json:"work_description"`
	DueDate            *time.Time `json:"due_date,omitempty"`
	ReceivedDate       *time.Time `json:"received_date,omitempty"`
	QualityCheckPassed *bool      `json:"quality_check_passed,omitempty"`
	Cost               *float64   `json:"cost,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// Response wrappers
type DentalChartingListResponse struct {
	Data []DentalCharting `json:"data"`
}
type DentalTreatmentPlanListResponse struct {
	Data []DentalTreatmentPlan `json:"data"`
}
type DentalOrthodonticTrackingListResponse struct {
	Data []DentalOrthodonticTracking `json:"data"`
}
type DentalOralSurgeryListResponse struct {
	Data []DentalOralSurgery `json:"data"`
}
type DentalEndodonticListResponse struct {
	Data []DentalEndodontic `json:"data"`
}
type DentalProsthodonticListResponse struct {
	Data []DentalProsthodontic `json:"data"`
}
type DentalImagingListResponse struct {
	Data []DentalImaging `json:"data"`
}
type DentalPeriodonticListResponse struct {
	Data []DentalPeriodontic `json:"data"`
}
type DentalPediatricListResponse struct {
	Data []DentalPediatric `json:"data"`
}
type DentalImplantListResponse struct {
	Data []DentalImplant `json:"data"`
}
type DentalOralPathologyListResponse struct {
	Data []DentalOralPathology `json:"data"`
}
type DentalLabOrderListResponse struct {
	Data []DentalLabOrder `json:"data"`
}
