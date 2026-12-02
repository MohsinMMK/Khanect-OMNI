package inpatient

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// 01 Eye Exam
type OphthalEyeExam struct {
	ID                       uuid.UUID  `json:"id"`
	TenantID                 uuid.UUID  `json:"tenant_id"`
	PatientID                uuid.UUID  `json:"patient_id"`
	ExamDate                 time.Time  `json:"exam_date"`
	ExamType                 string     `json:"exam_type"`
	ChiefComplaint           *string    `json:"chief_complaint,omitempty"`
	HistoryOfPresentIllness  *string    `json:"history_of_present_illness,omitempty"`
	PastOcularHistory        *string    `json:"past_ocular_history,omitempty"`
	FamilyHistory            *string    `json:"family_history,omitempty"`
	Medications              *string    `json:"medications,omitempty"`
	Allergies                *string    `json:"allergies,omitempty"`
	VisualAcuityRight        *string    `json:"visual_acuity_right,omitempty"`
	VisualAcuityLeft         *string    `json:"visual_acuity_left,omitempty"`
	IntraocularPressureRight *float64   `json:"intraocular_pressure_right,omitempty"`
	IntraocularPressureLeft  *float64   `json:"intraocular_pressure_left,omitempty"`
	RefractionRight          *string    `json:"refraction_right,omitempty"`
	RefractionLeft           *string    `json:"refraction_left,omitempty"`
	SlitLampExam             *string    `json:"slit_lamp_exam,omitempty"`
	FundusExam               *string    `json:"fundus_exam,omitempty"`
	Diagnosis                *string    `json:"diagnosis,omitempty"`
	Plan                     *string    `json:"plan,omitempty"`
	ExaminedBy               *uuid.UUID `json:"examined_by,omitempty"`
	Notes                    *string    `json:"notes,omitempty"`
	Status                   string     `json:"status"`
	CreatedAt                time.Time  `json:"created_at"`
	UpdatedAt                time.Time  `json:"updated_at"`
}

// 02 Visual Acuity
type OphthalVisualAcuity struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	TestDate        time.Time  `json:"test_date"`
	TestType        string     `json:"test_type"`
	RightEyeSnellen *string    `json:"right_eye_snellen,omitempty"`
	LeftEyeSnellen  *string    `json:"left_eye_snellen,omitempty"`
	RightEyeLogmar  *float64   `json:"right_eye_logmar,omitempty"`
	LeftEyeLogmar   *float64   `json:"left_eye_logmar,omitempty"`
	RightEyeDecimal *float64   `json:"right_eye_decimal,omitempty"`
	LeftEyeDecimal  *float64   `json:"left_eye_decimal,omitempty"`
	PinholeRight    *string    `json:"pinhole_right,omitempty"`
	PinholeLeft     *string    `json:"pinhole_left,omitempty"`
	NearVisionRight *string    `json:"near_vision_right,omitempty"`
	NearVisionLeft  *string    `json:"near_vision_left,omitempty"`
	TestedBy        *uuid.UUID `json:"tested_by,omitempty"`
	Notes           *string    `json:"notes,omitempty"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

// 03 IOP Monitoring
type OphthalIOPMonitoring struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	MeasurementDate       time.Time  `json:"measurement_date"`
	RightIOP              *float64   `json:"right_iop,omitempty"`
	LeftIOP               *float64   `json:"left_iop,omitempty"`
	Method                string     `json:"method"`
	TimeOfDay             *time.Time `json:"time_of_day,omitempty"`
	Medications           *string    `json:"medications,omitempty"`
	CornealThicknessRight *float64   `json:"corneal_thickness_right,omitempty"`
	CornealThicknessLeft  *float64   `json:"corneal_thickness_left,omitempty"`
	Notes                 *string    `json:"notes,omitempty"`
	RecordedBy            *uuid.UUID `json:"recorded_by,omitempty"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

// 04 Cataract Surgery
type OphthalCataractSurgery struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PatientID      uuid.UUID  `json:"patient_id"`
	SurgeryDate    time.Time  `json:"surgery_date"`
	Eye            string     `json:"eye"`
	SurgeryType    string     `json:"surgery_type"`
	IOLType        *string    `json:"iol_type,omitempty"`
	IOLPower       *float64   `json:"iol_power,omitempty"`
	SurgeonID      *uuid.UUID `json:"surgeon_id,omitempty"`
	AnesthesiaType *string    `json:"anesthesia_type,omitempty"`
	Complications  *string    `json:"complications,omitempty"`
	PostOpVARight  *string    `json:"post_op_va_right,omitempty"`
	PostOpVALeft   *string    `json:"post_op_va_left,omitempty"`
	Status         string     `json:"status"`
	Notes          *string    `json:"notes,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

// 05 Retinal Imaging
type OphthalRetinalImaging struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	PatientID     uuid.UUID  `json:"patient_id"`
	ImageDate     time.Time  `json:"image_date"`
	ImageType     string     `json:"image_type"`
	ImageURL      string     `json:"image_url"`
	Eye           string     `json:"eye"`
	Findings      *string    `json:"findings,omitempty"`
	Diagnosis     *string    `json:"diagnosis,omitempty"`
	TechnicianID  *uuid.UUID `json:"technician_id,omitempty"`
	RadiologistID *uuid.UUID `json:"radiologist_id,omitempty"`
	Report        *string    `json:"report,omitempty"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

// 06 Optical Dispensing
type OphthalOpticalDispensing struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PatientID      uuid.UUID  `json:"patient_id"`
	DispenseDate   time.Time  `json:"dispense_date"`
	PrescriptionID *uuid.UUID `json:"prescription_id,omitempty"`
	FrameType      *string    `json:"frame_type,omitempty"`
	FrameBrand     *string    `json:"frame_brand,omitempty"`
	LensType       *string    `json:"lens_type,omitempty"`
	LensMaterial   *string    `json:"lens_material,omitempty"`
	Coating        *string    `json:"coating,omitempty"`
	RightSph       *float64   `json:"right_sph,omitempty"`
	RightCyl       *float64   `json:"right_cyl,omitempty"`
	RightAxis      *int       `json:"right_axis,omitempty"`
	RightAdd       *float64   `json:"right_add,omitempty"`
	LeftSph        *float64   `json:"left_sph,omitempty"`
	LeftCyl        *float64   `json:"left_cyl,omitempty"`
	LeftAxis       *int       `json:"left_axis,omitempty"`
	LeftAdd        *float64   `json:"left_add,omitempty"`
	PD             *float64   `json:"pd,omitempty"`
	TotalCost      *float64   `json:"total_cost,omitempty"`
	DispensedBy    *uuid.UUID `json:"dispensed_by,omitempty"`
	Status         string     `json:"status"`
	Notes          *string    `json:"notes,omitempty"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

// 07 Contact Lens Tracking
type OphthalContactLens struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	FittingDate         time.Time  `json:"fitting_date"`
	LensType            string     `json:"lens_type"`
	LensBrand           *string    `json:"lens_brand,omitempty"`
	LensMaterial        *string    `json:"lens_material,omitempty"`
	WearingSchedule     *string    `json:"wearing_schedule,omitempty"`
	RightPower          *float64   `json:"right_power,omitempty"`
	RightBC             *float64   `json:"right_bc,omitempty"`
	RightDia            *float64   `json:"right_dia,omitempty"`
	LeftPower           *float64   `json:"left_power,omitempty"`
	LeftBC              *float64   `json:"left_bc,omitempty"`
	LeftDia             *float64   `json:"left_dia,omitempty"`
	ReplacementSchedule *string    `json:"replacement_schedule,omitempty"`
	FitAssessment       *string    `json:"fit_assessment,omitempty"`
	OverRefractionRight *string    `json:"over_refraction_right,omitempty"`
	OverRefractionLeft  *string    `json:"over_refraction_left,omitempty"`
	FittedBy            *uuid.UUID `json:"fitted_by,omitempty"`
	Status              string     `json:"status"`
	Notes               *string    `json:"notes,omitempty"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// 08 Glaucoma Monitoring
type OphthalGlaucomaMonitoring struct {
	ID                 uuid.UUID       `json:"id"`
	TenantID           uuid.UUID       `json:"tenant_id"`
	PatientID          uuid.UUID       `json:"patient_id"`
	AssessmentDate     time.Time       `json:"assessment_date"`
	Diagnosis          *string         `json:"diagnosis,omitempty"`
	Stage              *string         `json:"stage,omitempty"`
	RightCupDiscRatio  *float64        `json:"right_cup_disc_ratio,omitempty"`
	LeftCupDiscRatio   *float64        `json:"left_cup_disc_ratio,omitempty"`
	RightRNFLThickness *float64        `json:"right_rnfl_thickness,omitempty"`
	LeftRNFLThickness  *float64        `json:"left_rnfl_thickness,omitempty"`
	RightVisualField   *string         `json:"right_visual_field,omitempty"`
	LeftVisualField    *string         `json:"left_visual_field,omitempty"`
	Medications        json.RawMessage `json:"medications,omitempty"`
	TargetIOP          *float64        `json:"target_iop,omitempty"`
	Compliance         *string         `json:"compliance,omitempty"`
	NextFollowup       *time.Time      `json:"next_followup,omitempty"`
	AssessedBy         *uuid.UUID      `json:"assessed_by,omitempty"`
	Notes              *string         `json:"notes,omitempty"`
	CreatedAt          time.Time       `json:"created_at"`
	UpdatedAt          time.Time       `json:"updated_at"`
}

// 09 Pediatric Eye
type OphthalPediatricEye struct {
	ID                         uuid.UUID  `json:"id"`
	TenantID                   uuid.UUID  `json:"tenant_id"`
	PatientID                  uuid.UUID  `json:"patient_id"`
	VisitDate                  time.Time  `json:"visit_date"`
	AgeAtVisit                 int        `json:"age_at_visit"`
	Fixation                   *string    `json:"fixation,omitempty"`
	Tracking                   *string    `json:"tracking,omitempty"`
	Accommodation              *string    `json:"accommodation,omitempty"`
	Stereopsis                 *string    `json:"stereopsis,omitempty"`
	ColorVision                *string    `json:"color_vision,omitempty"`
	OcularAlignment            *string    `json:"ocular_alignment,omitempty"`
	CycloplegicRefractionRight *string    `json:"cycloplegic_refraction_right,omitempty"`
	CycloplegicRefractionLeft  *string    `json:"cycloplegic_refraction_left,omitempty"`
	AmblyopiaPresent           bool       `json:"amblyopia_present"`
	AmblyopiaTreatment         *string    `json:"amblyopia_treatment,omitempty"`
	PatchHours                 *int       `json:"patch_hours,omitempty"`
	GlassesPrescribed          bool       `json:"glasses_prescribed"`
	FollowUp                   *time.Time `json:"follow_up,omitempty"`
	ExaminedBy                 *uuid.UUID `json:"examined_by,omitempty"`
	Notes                      *string    `json:"notes,omitempty"`
	CreatedAt                  time.Time  `json:"created_at"`
	UpdatedAt                  time.Time  `json:"updated_at"`
}

// 10 Cornea Clinic
type OphthalCorneaClinic struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	VisitDate             time.Time  `json:"visit_date"`
	ChiefComplaint        *string    `json:"chief_complaint,omitempty"`
	RightCornea           *string    `json:"right_cornea,omitempty"`
	LeftCornea            *string    `json:"left_cornea,omitempty"`
	TopographyRight       *string    `json:"topography_right,omitempty"`
	TopographyLeft        *string    `json:"topography_left,omitempty"`
	PachymetryRight       *float64   `json:"pachymetry_right,omitempty"`
	PachymetryLeft        *float64   `json:"pachymetry_left,omitempty"`
	EndothelialCountRight *float64   `json:"endothelial_count_right,omitempty"`
	EndothelialCountLeft  *float64   `json:"endothelial_count_left,omitempty"`
	Diagnosis             *string    `json:"diagnosis,omitempty"`
	TreatmentPlan         *string    `json:"treatment_plan,omitempty"`
	SurgicalPlan          *string    `json:"surgical_plan,omitempty"`
	FollowUp              *time.Time `json:"follow_up,omitempty"`
	ExaminedBy            *uuid.UUID `json:"examined_by,omitempty"`
	Notes                 *string    `json:"notes,omitempty"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

// 11 Low Vision
type OphthalLowVision struct {
	ID                  uuid.UUID       `json:"id"`
	TenantID            uuid.UUID       `json:"tenant_id"`
	PatientID           uuid.UUID       `json:"patient_id"`
	AssessmentDate      time.Time       `json:"assessment_date"`
	VisualAcuityRight   *string         `json:"visual_acuity_right,omitempty"`
	VisualAcuityLeft    *string         `json:"visual_acuity_left,omitempty"`
	VisualFieldRight    *string         `json:"visual_field_right,omitempty"`
	VisualFieldLeft     *string         `json:"visual_field_left,omitempty"`
	ContrastSensitivity *string         `json:"contrast_sensitivity,omitempty"`
	GlareDisability     *string         `json:"glare_disability,omitempty"`
	RecommendedAids     json.RawMessage `json:"recommended_aids,omitempty"`
	TrainingProvided    bool            `json:"training_provided"`
	TrainingSessions    int             `json:"training_sessions"`
	FunctionalGoals     *string         `json:"functional_goals,omitempty"`
	Outcomes            *string         `json:"outcomes,omitempty"`
	AssessedBy          *uuid.UUID      `json:"assessed_by,omitempty"`
	Status              string          `json:"status"`
	Notes               *string         `json:"notes,omitempty"`
	CreatedAt           time.Time       `json:"created_at"`
	UpdatedAt           time.Time       `json:"updated_at"`
}

// 12 Oculoplasty
type OphthalOculoplasty struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	ProcedureDate      *time.Time `json:"procedure_date,omitempty"`
	ProcedureType      string     `json:"procedure_type"`
	Eye                string     `json:"eye"`
	SurgeonID          *uuid.UUID `json:"surgeon_id,omitempty"`
	AnesthesiaType     *string    `json:"anesthesia_type,omitempty"`
	PreOpDiagnosis     *string    `json:"pre_op_diagnosis,omitempty"`
	PostOpDiagnosis    *string    `json:"post_op_diagnosis,omitempty"`
	Complications      *string    `json:"complications,omitempty"`
	PostOpInstructions *string    `json:"post_op_instructions,omitempty"`
	FollowUp           *time.Time `json:"follow_up,omitempty"`
	Status             string     `json:"status"`
	Notes              *string    `json:"notes,omitempty"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

// Response wrappers
type OphthalEyeExamListResponse struct {
	Data []OphthalEyeExam `json:"data"`
}
type OphthalVisualAcuityListResponse struct {
	Data []OphthalVisualAcuity `json:"data"`
}
type OphthalIOPMonitoringListResponse struct {
	Data []OphthalIOPMonitoring `json:"data"`
}
type OphthalCataractSurgeryListResponse struct {
	Data []OphthalCataractSurgery `json:"data"`
}
type OphthalRetinalImagingListResponse struct {
	Data []OphthalRetinalImaging `json:"data"`
}
type OphthalOpticalDispensingListResponse struct {
	Data []OphthalOpticalDispensing `json:"data"`
}
type OphthalContactLensListResponse struct {
	Data []OphthalContactLens `json:"data"`
}
type OphthalGlaucomaMonitoringListResponse struct {
	Data []OphthalGlaucomaMonitoring `json:"data"`
}
type OphthalPediatricEyeListResponse struct {
	Data []OphthalPediatricEye `json:"data"`
}
type OphthalCorneaClinicListResponse struct {
	Data []OphthalCorneaClinic `json:"data"`
}
type OphthalLowVisionListResponse struct {
	Data []OphthalLowVision `json:"data"`
}
type OphthalOculoplastyListResponse struct {
	Data []OphthalOculoplasty `json:"data"`
}
