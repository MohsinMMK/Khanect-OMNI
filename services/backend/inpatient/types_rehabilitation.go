package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type RehabAssessment struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              uuid.UUID  `json:"patient_id"`
	AssessmentDate         time.Time  `json:"assessment_date"`
	ReferrerID             *uuid.UUID `json:"referrer_id,omitempty"`
	Diagnosis              *string    `json:"diagnosis,omitempty"`
	ICD10Code              *string    `json:"icd10_code,omitempty"`
	ImpairmentCategory     *string    `json:"impairment_category,omitempty"`
	FunctionalStatus       []byte     `json:"functional_status,omitempty"`
	Goals                  []byte     `json:"goals,omitempty"`
	Prognosis              *string    `json:"prognosis,omitempty"`
	EstimatedDurationWeeks *int       `json:"estimated_duration_weeks,omitempty"`
	FrequencyPerWeek       *int       `json:"frequency_per_week,omitempty"`
	PrimaryTherapistID     *uuid.UUID `json:"primary_therapist_id,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type RehabPTSession struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	SessionDate          time.Time  `json:"session_date"`
	SessionNumber        *int       `json:"session_number,omitempty"`
	TherapistID          *uuid.UUID `json:"therapist_id,omitempty"`
	Interventions        []byte     `json:"interventions,omitempty"`
	Exercises            []byte     `json:"exercises,omitempty"`
	PainScorePre         *int       `json:"pain_score_pre,omitempty"`
	PainScorePost        *int       `json:"pain_score_post,omitempty"`
	ROMPre               *string    `json:"rom_pre,omitempty"`
	ROMPost              *string    `json:"rom_post,omitempty"`
	StrengthPre          *string    `json:"strength_pre,omitempty"`
	StrengthPost         *string    `json:"strength_post,omitempty"`
	FunctionalAbilityPre *string    `json:"functional_ability_pre,omitempty"`
	FunctionalAbilityPost *string   `json:"functional_ability_post,omitempty"`
	SessionNotes         *string    `json:"session_notes,omitempty"`
	NextSessionDate      *time.Time `json:"next_session_date,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type RehabOTSession struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	SessionDate          time.Time  `json:"session_date"`
	SessionNumber        *int       `json:"session_number,omitempty"`
	TherapistID          *uuid.UUID `json:"therapist_id,omitempty"`
	ADLAssessment        []byte     `json:"adl_assessment,omitempty"`
	Interventions        []byte     `json:"interventions,omitempty"`
	AdaptiveEquipment    []byte     `json:"adaptive_equipment,omitempty"`
	CognitiveAssessment  *string    `json:"cognitive_assessment,omitempty"`
	SensoryIntegration   *string    `json:"sensory_integration,omitempty"`
	FineMotorSkills      *string    `json:"fine_motor_skills,omitempty"`
	SessionNotes         *string    `json:"session_notes,omitempty"`
	HomeRecommendations  *string    `json:"home_recommendations,omitempty"`
	NextSessionDate      *time.Time `json:"next_session_date,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type RehabSpeechTherapy struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              uuid.UUID  `json:"patient_id"`
	SessionDate            time.Time  `json:"session_date"`
	SessionNumber          *int       `json:"session_number,omitempty"`
	TherapistID            *uuid.UUID `json:"therapist_id,omitempty"`
	SpeechAssessment       *string    `json:"speech_assessment,omitempty"`
	LanguageAssessment     *string    `json:"language_assessment,omitempty"`
	SwallowingAssessment   *string    `json:"swallowing_assessment,omitempty"`
	CognitiveCommunication *string    `json:"cognitive_communication,omitempty"`
	Interventions          []byte     `json:"interventions,omitempty"`
	Exercises              []byte     `json:"exercises,omitempty"`
	ProgressNotes          *string    `json:"progress_notes,omitempty"`
	NextSessionDate        *time.Time `json:"next_session_date,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type RehabNeuroRehab struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	EnrollmentDate       time.Time  `json:"enrollment_date"`
	Diagnosis            *string    `json:"diagnosis,omitempty"`
	LesionLocation       *string    `json:"lesion_location,omitempty"`
	CognitiveDeficits    []byte     `json:"cognitive_deficits,omitempty"`
	MotorDeficits        []byte     `json:"motor_deficits,omitempty"`
	SensoryDeficits      []byte     `json:"sensory_deficits,omitempty"`
	CommunicationDeficits []byte    `json:"communication_deficits,omitempty"`
	RehabPlan            []byte     `json:"rehab_plan,omitempty"`
	TeamMembers          []byte     `json:"team_members,omitempty"`
	FunctionalGoals      []byte     `json:"functional_goals,omitempty"`
	ProgressMetrics      []byte     `json:"progress_metrics,omitempty"`
	DischargeCriteria    *string    `json:"discharge_criteria,omitempty"`
	DischargeDate        *time.Time `json:"discharge_date,omitempty"`
	CoordinatorID        *uuid.UUID `json:"coordinator_id,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type RehabCardiacRehab struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	PatientID               uuid.UUID  `json:"patient_id"`
	EnrollmentDate          time.Time  `json:"enrollment_date"`
	CardiacEvent            *string    `json:"cardiac_event,omitempty"`
	EventDate               *time.Time `json:"event_date,omitempty"`
	EjectionFraction        *float64   `json:"ejection_fraction,omitempty"`
	RiskStratification      *string    `json:"risk_stratification,omitempty"`
	ExercisePrescription    []byte     `json:"exercise_prescription,omitempty"`
	EducationTopics         []byte     `json:"education_topics,omitempty"`
	PsychosocialSupport     *string    `json:"psychosocial_support,omitempty"`
	MedicationAdherence     *string    `json:"medication_adherence,omitempty"`
	RiskFactorModification  []byte     `json:"risk_factor_modification,omitempty"`
	FunctionalCapacityPre   *string    `json:"functional_capacity_pre,omitempty"`
	FunctionalCapacityPost  *string    `json:"functional_capacity_post,omitempty"`
	GraduationDate          *time.Time `json:"graduation_date,omitempty"`
	CoordinatorID           *uuid.UUID `json:"coordinator_id,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type RehabFunctionalOutcome struct {
	ID                                    uuid.UUID  `json:"id"`
	TenantID                              uuid.UUID  `json:"tenant_id"`
	PatientID                             uuid.UUID  `json:"patient_id"`
	AssessmentDate                        time.Time  `json:"assessment_date"`
	OutcomeMeasure                        *string    `json:"outcome_measure,omitempty"`
	RawScore                              *float64   `json:"raw_score,omitempty"`
	ScaledScore                           *float64   `json:"scaled_score,omitempty"`
	Percentile                            *float64   `json:"percentile,omitempty"`
	Interpretation                        *string    `json:"interpretation,omitempty"`
	ChangeFromBaseline                    *float64   `json:"change_from_baseline,omitempty"`
	MinimalClinicallyImportantDifference  *float64   `json:"minimal_clinically_important_difference,omitempty"`
	ResponderStatus                       *string    `json:"responder_status,omitempty"`
	AssessedBy                            *uuid.UUID `json:"assessed_by,omitempty"`
	Status                                string     `json:"status"`
	CreatedAt                             time.Time  `json:"created_at"`
	UpdatedAt                             time.Time  `json:"updated_at"`
}

type RehabHomeExercise struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	ProgramStartDate time.Time `json:"program_start_date"`
	ProgramEndDate  *time.Time `json:"program_end_date,omitempty"`
	Exercises       []byte     `json:"exercises,omitempty"`
	Frequency       *string    `json:"frequency,omitempty"`
	DurationMinutes *int       `json:"duration_minutes,omitempty"`
	AdherenceLog    []byte     `json:"adherence_log,omitempty"`
	ProgressNotes   *string    `json:"progress_notes,omitempty"`
	Modifications   *string    `json:"modifications,omitempty"`
	TherapistID     *uuid.UUID `json:"therapist_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type RehabWheelchairMobility struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	AssessmentDate    time.Time  `json:"assessment_date"`
	WheelchairType    *string    `json:"wheelchair_type,omitempty"`
	SeatingSystem     *string    `json:"seating_system,omitempty"`
	PressureMapping   []byte     `json:"pressure_mapping,omitempty"`
	PropulsionMethod  *string    `json:"propulsion_method,omitempty"`
	IndoorMobility    *string    `json:"indoor_mobility,omitempty"`
	OutdoorMobility   *string    `json:"outdoor_mobility,omitempty"`
	Transfers         *string    `json:"transfers,omitempty"`
	Transportation    *string    `json:"transportation,omitempty"`
	TrainingProvided  *bool      `json:"training_provided,omitempty"`
	TherapistID       *uuid.UUID `json:"therapist_id,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type RehabProstheticsOrthotics struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	PrescriptionDate time.Time  `json:"prescription_date"`
	DeviceType       *string    `json:"device_type,omitempty"`
	DeviceDescription *string   `json:"device_description,omitempty"`
	LimbLevel        *string    `json:"limb_level,omitempty"`
	SocketType       *string    `json:"socket_type,omitempty"`
	SuspensionSystem *string    `json:"suspension_system,omitempty"`
	FootAnkleSystem  *string    `json:"foot_ankle_system,omitempty"`
	Alignment        *string    `json:"alignment,omitempty"`
	GaitAnalysis     *string    `json:"gait_analysis,omitempty"`
	FittingDate      *time.Time `json:"fitting_date,omitempty"`
	FollowUpDate     *time.Time `json:"follow_up_date,omitempty"`
	ProsthetistID    *uuid.UUID `json:"prosthetist_id,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type RehabVocational struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	PatientID               uuid.UUID  `json:"patient_id"`
	EnrollmentDate          time.Time  `json:"enrollment_date"`
	PreInjuryOccupation     *string    `json:"pre_injury_occupation,omitempty"`
	EducationLevel          *string    `json:"education_level,omitempty"`
	SkillsAssessment        *string    `json:"skills_assessment,omitempty"`
	WorkTolerance           *string    `json:"work_tolerance,omitempty"`
	JobModifications        *string    `json:"job_modifications,omitempty"`
	AssistiveTechnology     []byte     `json:"assistive_technology,omitempty"`
	WorkHardening           *string    `json:"work_hardening,omitempty"`
	JobPlacement            *string    `json:"job_placement,omitempty"`
	EmployerContact         *string    `json:"employer_contact,omitempty"`
	Outcome                 *string    `json:"outcome,omitempty"`
	CounselorID             *uuid.UUID `json:"counselor_id,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type RehabEquipment struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	EquipmentName         string     `json:"equipment_name"`
	EquipmentType         *string    `json:"equipment_type,omitempty"`
	Manufacturer          *string    `json:"manufacturer,omitempty"`
	ModelNumber           *string    `json:"model_number,omitempty"`
	SerialNumber          *string    `json:"serial_number,omitempty"`
	PurchaseDate          *time.Time `json:"purchase_date,omitempty"`
	WarrantyExpiry        *time.Time `json:"warranty_expiry,omitempty"`
	MaintenanceSchedule   *string    `json:"maintenance_schedule,omitempty"`
	LastMaintenanceDate   *time.Time `json:"last_maintenance_date,omitempty"`
	NextMaintenanceDate   *time.Time `json:"next_maintenance_date,omitempty"`
	Location              *string    `json:"location,omitempty"`
	AssignedPatientID     *uuid.UUID `json:"assigned_patient_id,omitempty"`
	Condition             *string    `json:"condition,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type RehabAssessmentListResponse struct{ Data []RehabAssessment `json:"data"` }
type RehabPTSessionListResponse struct{ Data []RehabPTSession `json:"data"` }
type RehabOTSessionListResponse struct{ Data []RehabOTSession `json:"data"` }
type RehabSpeechTherapyListResponse struct{ Data []RehabSpeechTherapy `json:"data"` }
type RehabNeuroRehabListResponse struct{ Data []RehabNeuroRehab `json:"data"` }
type RehabCardiacRehabListResponse struct{ Data []RehabCardiacRehab `json:"data"` }
type RehabFunctionalOutcomeListResponse struct{ Data []RehabFunctionalOutcome `json:"data"` }
type RehabHomeExerciseListResponse struct{ Data []RehabHomeExercise `json:"data"` }
type RehabWheelchairMobilityListResponse struct{ Data []RehabWheelchairMobility `json:"data"` }
type RehabProstheticsOrthoticsListResponse struct{ Data []RehabProstheticsOrthotics `json:"data"` }
type RehabVocationalListResponse struct{ Data []RehabVocational `json:"data"` }
type RehabEquipmentListResponse struct{ Data []RehabEquipment `json:"data"` }
