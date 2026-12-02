package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type OrthoExam struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	PatientID               uuid.UUID  `json:"patient_id"`
	ExamDate                time.Time  `json:"exam_date"`
	ExamType                string     `json:"exam_type"`
	ChiefComplaint          *string    `json:"chief_complaint,omitempty"`
	HistoryOfPresentIllness *string    `json:"history_of_present_illness,omitempty"`
	PastMedicalHistory      *string    `json:"past_medical_history,omitempty"`
	PhysicalExamination     *string    `json:"physical_examination,omitempty"`
	RangeOfMotion           *string    `json:"range_of_motion,omitempty"`
	SpecialTests            *string    `json:"special_tests,omitempty"`
	Diagnosis               *string    `json:"diagnosis,omitempty"`
	TreatmentPlan           *string    `json:"treatment_plan,omitempty"`
	SurgeonID               *uuid.UUID `json:"surgeon_id,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type OrthoFracture struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	InjuryDate         time.Time  `json:"injury_date"`
	FractureType       string     `json:"fracture_type"`
	Bone               string     `json:"bone"`
	Location           *string    `json:"location,omitempty"`
	Classification     *string    `json:"classification,omitempty"`
	Displacement       *string    `json:"displacement,omitempty"`
	OpenFracture       *bool      `json:"open_fracture,omitempty"`
	AssociatedInjuries *string    `json:"associated_injuries,omitempty"`
	TreatmentType      *string    `json:"treatment_type,omitempty"`
	SurgeryDate        *time.Time `json:"surgery_date,omitempty"`
	FixationMethod     *string    `json:"fixation_method,omitempty"`
	SurgeonID          *uuid.UUID `json:"surgeon_id,omitempty"`
	HealingStatus      *string    `json:"healing_status,omitempty"`
	Complications      *string    `json:"complications,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type OrthoJointReplacement struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	SurgeryDate         time.Time  `json:"surgery_date"`
	JointType           string     `json:"joint_type"`
	Approach            *string    `json:"approach,omitempty"`
	ImplantManufacturer *string    `json:"implant_manufacturer,omitempty"`
	ImplantModel        *string    `json:"implant_model,omitempty"`
	ImplantSize         *string    `json:"implant_size,omitempty"`
	FixationMethod      *string    `json:"fixation_method,omitempty"`
	BearingSurface      *string    `json:"bearing_surface,omitempty"`
	PreOpScore          *float64   `json:"pre_op_score,omitempty"`
	PostOpScore         *float64   `json:"post_op_score,omitempty"`
	RangeOfMotionPre    *float64   `json:"range_of_motion_pre,omitempty"`
	RangeOfMotionPost   *float64   `json:"range_of_motion_post,omitempty"`
	Complications       *string    `json:"complications,omitempty"`
	RevisionRequired    *bool      `json:"revision_required,omitempty"`
	SurgeonID           *uuid.UUID `json:"surgeon_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type OrthoArthroscopy struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	ProcedureDate       time.Time  `json:"procedure_date"`
	Joint               string     `json:"joint"`
	Indication          *string    `json:"indication,omitempty"`
	Findings            *string    `json:"findings,omitempty"`
	ProceduresPerformed *string    `json:"procedures_performed,omitempty"`
	CartilageStatus     *string    `json:"cartilage_status,omitempty"`
	MeniscusStatus      *string    `json:"meniscus_status,omitempty"`
	LigamentStatus      *string    `json:"ligament_status,omitempty"`
	SynoviumStatus      *string    `json:"synovium_status,omitempty"`
	Complications       *string    `json:"complications,omitempty"`
	PostOpProtocol      *string    `json:"post_op_protocol,omitempty"`
	SurgeonID           *uuid.UUID `json:"surgeon_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type OrthoSportsInjury struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	InjuryDate           time.Time  `json:"injury_date"`
	Sport                *string    `json:"sport,omitempty"`
	Mechanism            *string    `json:"mechanism,omitempty"`
	InjuryType           string     `json:"injury_type"`
	BodyPart             string     `json:"body_part"`
	Severity             *string    `json:"severity,omitempty"`
	ImagingFindings      *string    `json:"imaging_findings,omitempty"`
	Diagnosis            *string    `json:"diagnosis,omitempty"`
	TreatmentPlan        *string    `json:"treatment_plan,omitempty"`
	ReturnToPlayTimeline *string    `json:"return_to_play_timeline,omitempty"`
	PhysiotherapistID    *uuid.UUID `json:"physiotherapist_id,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type OrthoPhysio struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	SessionDate         time.Time  `json:"session_date"`
	SessionType         string     `json:"session_type"`
	TreatmentGoals      *string    `json:"treatment_goals,omitempty"`
	Interventions       *string    `json:"interventions,omitempty"`
	Exercises           *string    `json:"exercises,omitempty"`
	PainScorePre        *int       `json:"pain_score_pre,omitempty"`
	PainScorePost       *int       `json:"pain_score_post,omitempty"`
	FunctionalScorePre  *float64   `json:"functional_score_pre,omitempty"`
	FunctionalScorePost *float64   `json:"functional_score_post,omitempty"`
	ProgressNotes       *string    `json:"progress_notes,omitempty"`
	HomeExerciseProgram *string    `json:"home_exercise_program,omitempty"`
	NextSessionDate     *time.Time `json:"next_session_date,omitempty"`
	PhysiotherapistID   *uuid.UUID `json:"physiotherapist_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type OrthoOrthotic struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	PrescriptionDate  time.Time  `json:"prescription_date"`
	DeviceType        string     `json:"device_type"`
	DeviceDescription *string    `json:"device_description,omitempty"`
	Indication        *string    `json:"indication,omitempty"`
	Measurements      *string    `json:"measurements,omitempty"`
	Manufacturer      *string    `json:"manufacturer,omitempty"`
	FittingDate       *time.Time `json:"fitting_date,omitempty"`
	FollowUpDate      *time.Time `json:"follow_up_date,omitempty"`
	PatientCompliance *string    `json:"patient_compliance,omitempty"`
	Adjustments       *string    `json:"adjustments,omitempty"`
	OrthotistID       *uuid.UUID `json:"orthotist_id,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type OrthoSpine struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              uuid.UUID  `json:"patient_id"`
	SurgeryDate            time.Time  `json:"surgery_date"`
	Diagnosis              string     `json:"diagnosis"`
	ProcedureType          string     `json:"procedure_type"`
	Levels                 *string    `json:"levels,omitempty"`
	Approach               *string    `json:"approach,omitempty"`
	ImplantType            *string    `json:"implant_type,omitempty"`
	BloodLossML            *int       `json:"blood_loss_ml,omitempty"`
	SurgeryDurationMinutes *int       `json:"surgery_duration_minutes,omitempty"`
	Complications          *string    `json:"complications,omitempty"`
	NeurologicOutcome      *string    `json:"neurologic_outcome,omitempty"`
	PainScorePre           *float64   `json:"pain_score_pre,omitempty"`
	PainScorePost          *float64   `json:"pain_score_post,omitempty"`
	FunctionalScorePre     *float64   `json:"functional_score_pre,omitempty"`
	FunctionalScorePost    *float64   `json:"functional_score_post,omitempty"`
	SurgeonID              *uuid.UUID `json:"surgeon_id,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type OrthoTrauma struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	AdmissionDate       time.Time  `json:"admission_date"`
	Mechanism           *string    `json:"mechanism,omitempty"`
	InjurySeverityScore *int       `json:"injury_severity_score,omitempty"`
	Fractures           *string    `json:"fractures,omitempty"`
	Dislocations        *string    `json:"dislocations,omitempty"`
	SoftTissueInjuries  *string    `json:"soft_tissue_injuries,omitempty"`
	VascularInjuries    *string    `json:"vascular_injuries,omitempty"`
	NeurologicInjuries  *string    `json:"neurologic_injuries,omitempty"`
	InitialManagement   *string    `json:"initial_management,omitempty"`
	Surgeries           *string    `json:"surgeries,omitempty"`
	ICURequired         *bool      `json:"icu_required,omitempty"`
	ICUDays             *int       `json:"icu_days,omitempty"`
	Complications       *string    `json:"complications,omitempty"`
	Outcome             *string    `json:"outcome,omitempty"`
	SurgeonID           *uuid.UUID `json:"surgeon_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type OrthoPediatric struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	VisitDate            time.Time  `json:"visit_date"`
	Condition            string     `json:"condition"`
	AgeAtDiagnosis       *int       `json:"age_at_diagnosis,omitempty"`
	DevelopmentalHistory *string    `json:"developmental_history,omitempty"`
	FamilyHistory        *string    `json:"family_history,omitempty"`
	PhysicalExam         *string    `json:"physical_exam,omitempty"`
	ImagingFindings      *string    `json:"imaging_findings,omitempty"`
	Diagnosis            *string    `json:"diagnosis,omitempty"`
	TreatmentPlan        *string    `json:"treatment_plan,omitempty"`
	SurgicalPlan         *string    `json:"surgical_plan,omitempty"`
	GrowthProjection     *string    `json:"growth_projection,omitempty"`
	FollowUpSchedule     *string    `json:"follow_up_schedule,omitempty"`
	SurgeonID            *uuid.UUID `json:"surgeon_id,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type OrthoRehab struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	EnrollmentDate        time.Time  `json:"enrollment_date"`
	ProgramType           string     `json:"program_type"`
	SurgeryType           *string    `json:"surgery_type,omitempty"`
	SurgeryDate           *time.Time `json:"surgery_date,omitempty"`
	BaselineFunction      *float64   `json:"baseline_function,omitempty"`
	CurrentFunction       *float64   `json:"current_function,omitempty"`
	PainBaseline          *float64   `json:"pain_baseline,omitempty"`
	PainCurrent           *float64   `json:"pain_current,omitempty"`
	RangeOfMotionBaseline *string    `json:"range_of_motion_baseline,omitempty"`
	RangeOfMotionCurrent  *string    `json:"range_of_motion_current,omitempty"`
	StrengthBaseline      *string    `json:"strength_baseline,omitempty"`
	StrengthCurrent       *string    `json:"strength_current,omitempty"`
	SessionsCompleted     *int       `json:"sessions_completed,omitempty"`
	TotalSessions         *int       `json:"total_sessions,omitempty"`
	Goals                 *string    `json:"goals,omitempty"`
	OutcomeMeasures       *string    `json:"outcome_measures,omitempty"`
	RehabSpecialistID     *uuid.UUID `json:"rehab_specialist_id,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type OrthoImaging struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	ImagingDate          time.Time  `json:"imaging_date"`
	ImagingType          string     `json:"imaging_type"`
	BodyPart             string     `json:"body_part"`
	Findings             *string    `json:"findings,omitempty"`
	Diagnosis            *string    `json:"diagnosis,omitempty"`
	ComparisonPrior      *string    `json:"comparison_prior,omitempty"`
	Recommendation       *string    `json:"recommendation,omitempty"`
	RadiologistID        *uuid.UUID `json:"radiologist_id,omitempty"`
	ReferringPhysicianID *uuid.UUID `json:"referring_physician_id,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

// Response wrappers
type OrthoExamListResponse struct {
	Data []OrthoExam `json:"data"`
}
type OrthoFractureListResponse struct {
	Data []OrthoFracture `json:"data"`
}
type OrthoJointReplacementListResponse struct {
	Data []OrthoJointReplacement `json:"data"`
}
type OrthoArthroscopyListResponse struct {
	Data []OrthoArthroscopy `json:"data"`
}
type OrthoSportsInjuryListResponse struct {
	Data []OrthoSportsInjury `json:"data"`
}
type OrthoPhysioListResponse struct {
	Data []OrthoPhysio `json:"data"`
}
type OrthoOrthoticListResponse struct {
	Data []OrthoOrthotic `json:"data"`
}
type OrthoSpineListResponse struct {
	Data []OrthoSpine `json:"data"`
}
type OrthoTraumaListResponse struct {
	Data []OrthoTrauma `json:"data"`
}
type OrthoPediatricListResponse struct {
	Data []OrthoPediatric `json:"data"`
}
type OrthoRehabListResponse struct {
	Data []OrthoRehab `json:"data"`
}
type OrthoImagingListResponse struct {
	Data []OrthoImaging `json:"data"`
}
