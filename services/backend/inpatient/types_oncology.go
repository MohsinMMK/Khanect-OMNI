package inpatient

import (
	"time"

	"github.com/google/uuid"
)

// ── 01 Cancer Registry ───────────────────────────────────────────────

type OncoCancerRegistry struct {
	ID                 uuid.UUID       `json:"id"`
	TenantID           uuid.UUID       `json:"tenant_id"`
	PatientID          uuid.UUID       `json:"patient_id"`
	DiagnosisDate      time.Time       `json:"diagnosis_date"`
	CancerType         string          `json:"cancer_type"`
	CancerSite         *string         `json:"cancer_site,omitempty"`
	Histology          *string         `json:"histology,omitempty"`
	Grade              *string         `json:"grade,omitempty"`
	Stage              *string         `json:"stage,omitempty"`
	TnmStage           *string         `json:"tnm_stage,omitempty"`
	Biomarkers         []byte          `json:"biomarkers,omitempty"`
	StagingSystem      *string         `json:"staging_system,omitempty"`
	PrimaryPhysicianID *uuid.UUID      `json:"primary_physician_id,omitempty"`
	Status             string          `json:"status"`
	CreatedAt          time.Time       `json:"created_at"`
	UpdatedAt          time.Time       `json:"updated_at"`
}

// ── 02 Chemo Protocols ───────────────────────────────────────────────

type OncoChemoProtocol struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	ProtocolName          string     `json:"protocol_name"`
	CancerType            string     `json:"cancer_type"`
	Regimen               string     `json:"regimen"`
	CycleCount            int        `json:"cycle_count"`
	CycleLengthDays       *int       `json:"cycle_length_days,omitempty"`
	Drugs                 []byte     `json:"drugs,omitempty"`
	PreMedications        []byte     `json:"pre_medications,omitempty"`
	EligibilityCriteria   *string    `json:"eligibility_criteria,omitempty"`
	Contraindications     *string    `json:"contraindications,omitempty"`
	ReferenceStudy        *string    `json:"reference_study,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

// ── 03 Day Care Chemo ────────────────────────────────────────────────

type OncoDayCareChemo struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	SessionDate         time.Time  `json:"session_date"`
	ProtocolID          *uuid.UUID `json:"protocol_id,omitempty"`
	CycleNumber         int        `json:"cycle_number"`
	DayNumber           *int       `json:"day_number,omitempty"`
	PreMedicationsGiven []byte     `json:"pre_medications_given,omitempty"`
	ChemoDrugsGiven     []byte     `json:"chemo_drugs_given,omitempty"`
	VitalSignsPre       []byte     `json:"vital_signs_pre,omitempty"`
	VitalSignsPost      []byte     `json:"vital_signs_post,omitempty"`
	AdverseEvents       []byte     `json:"adverse_events,omitempty"`
	NurseID             *uuid.UUID `json:"nurse_id,omitempty"`
	OncologistID        *uuid.UUID `json:"oncologist_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// ── 04 Radiation Therapy ─────────────────────────────────────────────

type OncoRadiationTherapy struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	StartDate       time.Time  `json:"start_date"`
	EndDate         *time.Time `json:"end_date,omitempty"`
	CancerSite      string     `json:"cancer_site"`
	TotalDoseCGy    *int       `json:"total_dose_cgy,omitempty"`
	FractionCount   *int       `json:"fraction_count,omitempty"`
	FractionDoseCGy *int       `json:"fraction_dose_cgy,omitempty"`
	RadiationType   *string    `json:"radiation_type,omitempty"`
	Technique       *string    `json:"technique,omitempty"`
	Machine         *string    `json:"machine,omitempty"`
	SimulationDate  *time.Time `json:"simulation_date,omitempty"`
	PlanningCTDate  *time.Time `json:"planning_ct_date,omitempty"`
	OncologistID    *uuid.UUID `json:"oncologist_id,omitempty"`
	PhysicistID     *uuid.UUID `json:"physicist_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 05 Tumor Board ───────────────────────────────────────────────────

type OncoTumorBoard struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	MeetingDate            time.Time  `json:"meeting_date"`
	CasePatientID          uuid.UUID  `json:"case_patient_id"`
	CancerType             string     `json:"cancer_type"`
	Stage                  *string    `json:"stage,omitempty"`
	PresentingPhysicianID  *uuid.UUID `json:"presenting_physician_id,omitempty"`
	DiscussionSummary      *string    `json:"discussion_summary,omitempty"`
	Recommendations        []byte     `json:"recommendations,omitempty"`
	Attendees              []byte     `json:"attendees,omitempty"`
	FollowUpRequired       *bool      `json:"follow_up_required,omitempty"`
	FollowUpDate           *time.Time `json:"follow_up_date,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

// ── 06 Biopsy Tracking ───────────────────────────────────────────────

type OncoBiopsyTracking struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              uuid.UUID  `json:"patient_id"`
	BiopsyDate             time.Time  `json:"biopsy_date"`
	BiopsySite             string     `json:"biopsy_site"`
	BiopsyType             *string    `json:"biopsy_type,omitempty"`
	SpecimenID             *string    `json:"specimen_id,omitempty"`
	PathologistID          *uuid.UUID `json:"pathologist_id,omitempty"`
	GrossDescription       *string    `json:"gross_description,omitempty"`
	MicroscopicDescription *string    `json:"microscopic_description,omitempty"`
	Diagnosis              *string    `json:"diagnosis,omitempty"`
	Immunohistochemistry   []byte     `json:"immunohistochemistry,omitempty"`
	MolecularTesting       []byte     `json:"molecular_testing,omitempty"`
	ReportDate             *time.Time `json:"report_date,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

// ── 07 Palliative Care ───────────────────────────────────────────────

type OncoPalliativeCare struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	EnrollmentDate      time.Time  `json:"enrollment_date"`
	ReferralReason      *string    `json:"referral_reason,omitempty"`
	PainScore           *int       `json:"pain_score,omitempty"`
	Symptoms            []byte     `json:"symptoms,omitempty"`
	QualityOfLifeScore  *int       `json:"quality_of_life_score,omitempty"`
	CarePlan            []byte     `json:"care_plan,omitempty"`
	FamilyMeetingDate   *time.Time `json:"family_meeting_date,omitempty"`
	AdvanceDirectives   *bool      `json:"advance_directives,omitempty"`
	DNRStatus           *bool      `json:"dnr_status,omitempty"`
	PalliativeTeam      []byte     `json:"palliative_team,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// ── 08 Immunotherapy ─────────────────────────────────────────────────

type OncoImmunotherapy struct {
	ID                         uuid.UUID  `json:"id"`
	TenantID                   uuid.UUID  `json:"tenant_id"`
	PatientID                  uuid.UUID  `json:"patient_id"`
	StartDate                  time.Time  `json:"start_date"`
	DrugName                   string     `json:"drug_name"`
	DoseMg                     *float64   `json:"dose_mg,omitempty"`
	Schedule                   *string    `json:"schedule,omitempty"`
	CycleNumber                *int       `json:"cycle_number,omitempty"`
	ResponseAssessment         *string    `json:"response_assessment,omitempty"`
	ImmuneRelatedAdverseEvents []byte     `json:"immune_related_adverse_events,omitempty"`
	Biomarkers                 []byte     `json:"biomarkers,omitempty"`
	OncologistID               *uuid.UUID `json:"oncologist_id,omitempty"`
	Status                     string     `json:"status"`
	CreatedAt                  time.Time  `json:"created_at"`
	UpdatedAt                  time.Time  `json:"updated_at"`
}

// ── 09 Hormone Therapy ───────────────────────────────────────────────

type OncoHormoneTherapy struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	StartDate       time.Time  `json:"start_date"`
	DrugName        string     `json:"drug_name"`
	Dose            *string    `json:"dose,omitempty"`
	Route           *string    `json:"route,omitempty"`
	Frequency       *string    `json:"frequency,omitempty"`
	Indication      *string    `json:"indication,omitempty"`
	MenopausalStatus *string   `json:"menopausal_status,omitempty"`
	ReceptorStatus  []byte     `json:"receptor_status,omitempty"`
	SideEffects     []byte     `json:"side_effects,omitempty"`
	OncologistID    *uuid.UUID `json:"oncologist_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// ── 10 Stem Cell Transplant ──────────────────────────────────────────

type OncoStemCellTransplant struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	TransplantDate      time.Time  `json:"transplant_date"`
	TransplantType      string     `json:"transplant_type"`
	DonorType           *string    `json:"donor_type,omitempty"`
	ConditioningRegimen *string    `json:"conditioning_regimen,omitempty"`
	StemCellSource      *string    `json:"stem_cell_source,omitempty"`
	CellDose            *float64   `json:"cell_dose,omitempty"`
	EngraftmentDate     *time.Time `json:"engraftment_date,omitempty"`
	Complications       []byte     `json:"complications,omitempty"`
	GVHDStatus          *string    `json:"gvhd_status,omitempty"`
	Chimerism           []byte     `json:"chimerism,omitempty"`
	OncologistID        *uuid.UUID `json:"oncologist_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// ── 11 Supportive Care ───────────────────────────────────────────────

type OncoSupportiveCare struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	InterventionDate    time.Time  `json:"intervention_date"`
	InterventionType    string     `json:"intervention_type"`
	Description         *string    `json:"description,omitempty"`
	Medications         []byte     `json:"medications,omitempty"`
	BloodTransfusions   []byte     `json:"blood_transfusions,omitempty"`
	NutritionSupport    []byte     `json:"nutrition_support,omitempty"`
	PsychosocialSupport []byte     `json:"psychosocial_support,omitempty"`
	Response            *string    `json:"response,omitempty"`
	NurseID             *uuid.UUID `json:"nurse_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// ── 12 Oncology Pharmacy ─────────────────────────────────────────────

type OncoPharmacy struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	DrugName         string     `json:"drug_name"`
	GenericName      *string    `json:"generic_name,omitempty"`
	Category         *string    `json:"category,omitempty"`
	DosageForms      []byte     `json:"dosage_forms,omitempty"`
	StorageConditions *string   `json:"storage_conditions,omitempty"`
	StockQuantity    int        `json:"stock_quantity"`
	ReorderLevel     *int       `json:"reorder_level,omitempty"`
	SupplierID       *uuid.UUID `json:"supplier_id,omitempty"`
	CostPerUnit      *float64   `json:"cost_per_unit,omitempty"`
	ExpiryTracking   *bool      `json:"expiry_tracking,omitempty"`
	Narcotic         *bool      `json:"narcotic,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

// Response wrappers
type OncoCancerRegistryListResponse struct{ Data []OncoCancerRegistry `json:"data"` }
type OncoChemoProtocolListResponse struct{ Data []OncoChemoProtocol `json:"data"` }
type OncoDayCareChemoListResponse struct{ Data []OncoDayCareChemo `json:"data"` }
type OncoRadiationTherapyListResponse struct{ Data []OncoRadiationTherapy `json:"data"` }
type OncoTumorBoardListResponse struct{ Data []OncoTumorBoard `json:"data"` }
type OncoBiopsyTrackingListResponse struct{ Data []OncoBiopsyTracking `json:"data"` }
type OncoPalliativeCareListResponse struct{ Data []OncoPalliativeCare `json:"data"` }
type OncoImmunotherapyListResponse struct{ Data []OncoImmunotherapy `json:"data"` }
type OncoHormoneTherapyListResponse struct{ Data []OncoHormoneTherapy `json:"data"` }
type OncoStemCellTransplantListResponse struct{ Data []OncoStemCellTransplant `json:"data"` }
type OncoSupportiveCareListResponse struct{ Data []OncoSupportiveCare `json:"data"` }
type OncoPharmacyListResponse struct{ Data []OncoPharmacy `json:"data"` }
