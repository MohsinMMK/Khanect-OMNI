package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type CardioECG struct {
	ID           uuid.UUID  `json:"id"`
	TenantID     uuid.UUID  `json:"tenant_id"`
	PatientID    uuid.UUID  `json:"patient_id"`
	ECGDate      time.Time  `json:"ecg_date"`
	ECGType      string     `json:"ecg_type"`
	HeartRate    *int       `json:"heart_rate,omitempty"`
	Rhythm       *string    `json:"rhythm,omitempty"`
	PRInterval   *float64   `json:"pr_interval,omitempty"`
	QRSDuration  *float64   `json:"qrs_duration,omitempty"`
	QTInterval   *float64   `json:"qt_interval,omitempty"`
	Axis         *string    `json:"axis,omitempty"`
	Findings     *string    `json:"findings,omitempty"`
	Diagnosis    *string    `json:"diagnosis,omitempty"`
	TechnicianID *uuid.UUID `json:"technician_id,omitempty"`
	ReviewedBy   *uuid.UUID `json:"reviewed_by,omitempty"`
	Status       string     `json:"status"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
}

type CardioEcho struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	EchoDate        time.Time  `json:"echo_date"`
	EchoType        string     `json:"echo_type"`
	LeftVentricleEF *float64   `json:"left_ventricle_ef,omitempty"`
	LeftAtriumSize  *float64   `json:"left_atrium_size,omitempty"`
	AorticRoot      *float64   `json:"aortic_root,omitempty"`
	MitralValve     *string    `json:"mitral_valve,omitempty"`
	AorticValve     *string    `json:"aortic_valve,omitempty"`
	TricuspidValve  *string    `json:"tricuspid_valve,omitempty"`
	PulmonaryValve  *string    `json:"pulmonary_valve,omitempty"`
	Pericardium     *string    `json:"pericardium,omitempty"`
	Findings        *string    `json:"findings,omitempty"`
	Diagnosis       *string    `json:"diagnosis,omitempty"`
	TechnicianID    *uuid.UUID `json:"technician_id,omitempty"`
	CardiologistID  *uuid.UUID `json:"cardiologist_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type CardioStressTest struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	TestDate        time.Time  `json:"test_date"`
	TestType        string     `json:"test_type"`
	BaselineHR      *int       `json:"baseline_hr,omitempty"`
	PeakHR          *int       `json:"peak_hr,omitempty"`
	BaselineBP      *string    `json:"baseline_bp,omitempty"`
	PeakBP          *string    `json:"peak_bp,omitempty"`
	MaxWorkload     *string    `json:"max_workload,omitempty"`
	DurationMinutes *int       `json:"duration_minutes,omitempty"`
	Symptoms        *string    `json:"symptoms,omitempty"`
	ECGChanges      *string    `json:"ecg_changes,omitempty"`
	ImagingFindings *string    `json:"imaging_findings,omitempty"`
	TestResult      *string    `json:"test_result,omitempty"`
	Conclusion      *string    `json:"conclusion,omitempty"`
	ConductedBy     *uuid.UUID `json:"conducted_by,omitempty"`
	ReviewedBy      *uuid.UUID `json:"reviewed_by,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type CardioCathLab struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	ScheduledDate         time.Time  `json:"scheduled_date"`
	ProcedureType         string     `json:"procedure_type"`
	Urgency               string     `json:"urgency"`
	OperatorID            *uuid.UUID `json:"operator_id,omitempty"`
	AssistantID           *uuid.UUID `json:"assistant_id,omitempty"`
	AnesthesiaPlan        *string    `json:"anesthesia_plan,omitempty"`
	ContrastAllergy       *bool      `json:"contrast_allergy,omitempty"`
	AnticoagulationStatus *string    `json:"anticoagulation_status,omitempty"`
	RenalFunction         *float64   `json:"renal_function,omitempty"`
	ScheduledBy           *uuid.UUID `json:"scheduled_by,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type CardioAngiography struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	PatientID      uuid.UUID  `json:"patient_id"`
	ProcedureDate  time.Time  `json:"procedure_date"`
	AccessSite     *string    `json:"access_site,omitempty"`
	ContrastVolume *float64   `json:"contrast_volume,omitempty"`
	LMStenosis     *float64   `json:"lm_stenosis,omitempty"`
	LADStenosis    *float64   `json:"lad_stenosis,omitempty"`
	LCXStenosis    *float64   `json:"lcx_stenosis,omitempty"`
	RCAStenosis    *float64   `json:"rca_stenosis,omitempty"`
	GraftFindings  *string    `json:"graft_findings,omitempty"`
	Complications  *string    `json:"complications,omitempty"`
	Recommendation *string    `json:"recommendation,omitempty"`
	OperatorID     *uuid.UUID `json:"operator_id,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type CardioPacemaker struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	ImplantDate         time.Time  `json:"implant_date"`
	DeviceType          string     `json:"device_type"`
	DeviceModel         *string    `json:"device_model,omitempty"`
	SerialNumber        *string    `json:"serial_number,omitempty"`
	Manufacturer        *string    `json:"manufacturer,omitempty"`
	LeadConfiguration   *string    `json:"lead_configuration,omitempty"`
	LowerRateLimit      *int       `json:"lower_rate_limit,omitempty"`
	UpperRateLimit      *int       `json:"upper_rate_limit,omitempty"`
	Mode                *string    `json:"mode,omitempty"`
	ImplantingPhysician *uuid.UUID `json:"implanting_physician,omitempty"`
	LastInterrogation   *time.Time `json:"last_interrogation,omitempty"`
	BatteryStatus       *string    `json:"battery_status,omitempty"`
	Notes               *string    `json:"notes,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type CardioRehab struct {
	ID                       uuid.UUID  `json:"id"`
	TenantID                 uuid.UUID  `json:"tenant_id"`
	PatientID                uuid.UUID  `json:"patient_id"`
	EnrollmentDate           time.Time  `json:"enrollment_date"`
	ProgramPhase             string     `json:"program_phase"`
	SessionsCompleted        *int       `json:"sessions_completed,omitempty"`
	TotalSessions            *int       `json:"total_sessions,omitempty"`
	ExerciseCapacityBaseline *float64   `json:"exercise_capacity_baseline,omitempty"`
	ExerciseCapacityCurrent  *float64   `json:"exercise_capacity_current,omitempty"`
	WeightChange             *float64   `json:"weight_change,omitempty"`
	BPControl                *bool      `json:"bp_control,omitempty"`
	DiabetesControl          *bool      `json:"diabetes_control,omitempty"`
	SmokingStatus            *string    `json:"smoking_status,omitempty"`
	MedicationsAdherence     *float64   `json:"medications_adherence,omitempty"`
	PsychosocialNotes        *string    `json:"psychosocial_notes,omitempty"`
	RehabSpecialist          *uuid.UUID `json:"rehab_specialist,omitempty"`
	Status                   string     `json:"status"`
	CreatedAt                time.Time  `json:"created_at"`
	UpdatedAt                time.Time  `json:"updated_at"`
}

type CardioCatheterization struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	ProcedureDate        time.Time  `json:"procedure_date"`
	Indication           string     `json:"indication"`
	AccessSite           *string    `json:"access_site,omitempty"`
	Hemodynamics         *string    `json:"hemodynamics,omitempty"`
	OxygenSaturationData *string    `json:"oxygen_saturation_data,omitempty"`
	ShuntAssessment      *string    `json:"shunt_assessment,omitempty"`
	BiopsyPerformed      *bool      `json:"biopsy_performed,omitempty"`
	BiopsyFindings       *string    `json:"biopsy_findings,omitempty"`
	Complications        *string    `json:"complications,omitempty"`
	OperatorID           *uuid.UUID `json:"operator_id,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type CardioHolter struct {
	ID                       uuid.UUID  `json:"id"`
	TenantID                 uuid.UUID  `json:"tenant_id"`
	PatientID                uuid.UUID  `json:"patient_id"`
	MonitoringDate           time.Time  `json:"monitoring_date"`
	DurationHours            *int       `json:"duration_hours,omitempty"`
	TotalBeats               *int64     `json:"total_beats,omitempty"`
	AvgHR                    *int       `json:"avg_hr,omitempty"`
	MinHR                    *int       `json:"min_hr,omitempty"`
	MaxHR                    *int       `json:"max_hr,omitempty"`
	VentricularEpisodes      *int       `json:"ventricular_episodes,omitempty"`
	SupraventricularEpisodes *int       `json:"supraventricular_episodes,omitempty"`
	Pauses                   *string    `json:"pauses,omitempty"`
	STChanges                *string    `json:"st_changes,omitempty"`
	SymptomsCorrelation      *string    `json:"symptoms_correlation,omitempty"`
	TechnicianID             *uuid.UUID `json:"technician_id,omitempty"`
	InterpretingPhysician    *uuid.UUID `json:"interpreting_physician,omitempty"`
	Status                   string     `json:"status"`
	CreatedAt                time.Time  `json:"created_at"`
	UpdatedAt                time.Time  `json:"updated_at"`
}

type CardioSurgery struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	SurgeryDate      time.Time  `json:"surgery_date"`
	SurgeryType      string     `json:"surgery_type"`
	SurgeonID        *uuid.UUID `json:"surgeon_id,omitempty"`
	AssistantSurgeon *uuid.UUID `json:"assistant_surgeon,omitempty"`
	AnesthesiaType   *string    `json:"anesthesia_type,omitempty"`
	BypassTime       *int       `json:"bypass_time,omitempty"`
	CrossClampTime   *int       `json:"cross_clamp_time,omitempty"`
	ValveReplaced    *string    `json:"valve_replaced,omitempty"`
	ValveSize        *float64   `json:"valve_size,omitempty"`
	GraftsUsed       *int       `json:"grafts_used,omitempty"`
	IABPUsed         *bool      `json:"iabp_used,omitempty"`
	Complications    *string    `json:"complications,omitempty"`
	ICUStayHours     *int       `json:"icu_stay_hours,omitempty"`
	Outcome          *string    `json:"outcome,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type CardioHeartFailure struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	VisitDate         time.Time  `json:"visit_date"`
	NYHAClass         *string    `json:"nyha_class,omitempty"`
	Weight            *float64   `json:"weight,omitempty"`
	BP                *string    `json:"bp,omitempty"`
	HR                *int       `json:"hr,omitempty"`
	JVP               *string    `json:"jvp,omitempty"`
	Edema             *string    `json:"edema,omitempty"`
	LungSounds        *string    `json:"lung_sounds,omitempty"`
	EFCurrent         *float64   `json:"ef_current,omitempty"`
	BNPLevel          *float64   `json:"bnp_level,omitempty"`
	Creatinine        *float64   `json:"creatinine,omitempty"`
	Sodium            *float64   `json:"sodium,omitempty"`
	MedicationChanges *string    `json:"medication_changes,omitempty"`
	DeviceTherapy     *string    `json:"device_therapy,omitempty"`
	FollowUpPlan      *string    `json:"follow_up_plan,omitempty"`
	CardiologistID    *uuid.UUID `json:"cardiologist_id,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type CardioArrhythmia struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	VisitDate           time.Time  `json:"visit_date"`
	ArrhythmiaType      string     `json:"arrhythmia_type"`
	Frequency           *string    `json:"frequency,omitempty"`
	Duration            *string    `json:"duration,omitempty"`
	Symptoms            *string    `json:"symptoms,omitempty"`
	Triggers            *string    `json:"triggers,omitempty"`
	EKGFindings         *string    `json:"ekg_findings,omitempty"`
	AblationOffered     *bool      `json:"ablation_offered,omitempty"`
	AblationPerformed   *bool      `json:"ablation_performed,omitempty"`
	AblationDate        *time.Time `json:"ablation_date,omitempty"`
	DeviceIndicated     *bool      `json:"device_indicated,omitempty"`
	DeviceImplanted     *bool      `json:"device_implanted,omitempty"`
	AntiarrhythmicDrugs *string    `json:"antiarrhythmic_drugs,omitempty"`
	Anticoagulation     *string    `json:"anticoagulation,omitempty"`
	StrokeRiskScore     *float64   `json:"stroke_risk_score,omitempty"`
	CardiologistID      *uuid.UUID `json:"cardiologist_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

// Response wrappers
type CardioECGListResponse struct {
	Data []CardioECG `json:"data"`
}
type CardioEchoListResponse struct {
	Data []CardioEcho `json:"data"`
}
type CardioStressTestListResponse struct {
	Data []CardioStressTest `json:"data"`
}
type CardioCathLabListResponse struct {
	Data []CardioCathLab `json:"data"`
}
type CardioAngiographyListResponse struct {
	Data []CardioAngiography `json:"data"`
}
type CardioPacemakerListResponse struct {
	Data []CardioPacemaker `json:"data"`
}
type CardioRehabListResponse struct {
	Data []CardioRehab `json:"data"`
}
type CardioCatheterizationListResponse struct {
	Data []CardioCatheterization `json:"data"`
}
type CardioHolterListResponse struct {
	Data []CardioHolter `json:"data"`
}
type CardioSurgeryListResponse struct {
	Data []CardioSurgery `json:"data"`
}
type CardioHeartFailureListResponse struct {
	Data []CardioHeartFailure `json:"data"`
}
type CardioArrhythmiaListResponse struct {
	Data []CardioArrhythmia `json:"data"`
}
