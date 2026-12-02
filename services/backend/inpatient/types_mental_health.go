package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type MentalHealthAssessment struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	PatientID               uuid.UUID  `json:"patient_id"`
	AssessmentDate          time.Time  `json:"assessment_date"`
	AssessorID              *uuid.UUID `json:"assessor_id,omitempty"`
	PresentingComplaint     *string    `json:"presenting_complaint,omitempty"`
	HistoryOfPresentIllness *string    `json:"history_of_present_illness,omitempty"`
	PastPsychiatricHistory  *string    `json:"past_psychiatric_history,omitempty"`
	FamilyHistory           *string    `json:"family_history,omitempty"`
	PersonalHistory         *string    `json:"personal_history,omitempty"`
	SubstanceUse            *string    `json:"substance_use,omitempty"`
	MentalStatusExamination *string    `json:"mental_status_examination,omitempty"`
	RiskAssessment          []byte     `json:"risk_assessment,omitempty"`
	Diagnosis               *string    `json:"diagnosis,omitempty"`
	ICD10Code               *string    `json:"icd10_code,omitempty"`
	TreatmentPlan           *string    `json:"treatment_plan,omitempty"`
	FollowUpDate            *time.Time `json:"follow_up_date,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type MentalHealthMoodTracking struct {
	ID                uuid.UUID `json:"id"`
	TenantID          uuid.UUID `json:"tenant_id"`
	PatientID         uuid.UUID `json:"patient_id"`
	RecordedDate      time.Time `json:"recorded_date"`
	MoodScore         *int      `json:"mood_score,omitempty"`
	AnxietyScore      *int      `json:"anxiety_score,omitempty"`
	SleepQuality      *int      `json:"sleep_quality,omitempty"`
	EnergyLevel       *int      `json:"energy_level,omitempty"`
	Appetite          *int      `json:"appetite,omitempty"`
	Concentration     *int      `json:"concentration,omitempty"`
	SocialInteraction *string   `json:"social_interaction,omitempty"`
	Notes             *string   `json:"notes,omitempty"`
	Triggers          []byte    `json:"triggers,omitempty"`
	MedicationsTaken  []byte    `json:"medications_taken,omitempty"`
	Status            string    `json:"status"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

type MentalHealthTherapyNote struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	SessionDate     time.Time  `json:"session_date"`
	TherapistID     *uuid.UUID `json:"therapist_id,omitempty"`
	SessionType     *string    `json:"session_type,omitempty"`
	DurationMinutes *int       `json:"duration_minutes,omitempty"`
	Subjective      *string    `json:"subjective,omitempty"`
	Objective       *string    `json:"objective,omitempty"`
	Assessment      *string    `json:"assessment,omitempty"`
	Plan            *string    `json:"plan,omitempty"`
	Homework        *string    `json:"homework,omitempty"`
	ProgressNotes   *string    `json:"progress_notes,omitempty"`
	NextSessionDate *time.Time `json:"next_session_date,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type MentalHealthCrisisIntervention struct {
	ID                       uuid.UUID  `json:"id"`
	TenantID                 uuid.UUID  `json:"tenant_id"`
	PatientID                uuid.UUID  `json:"patient_id"`
	CrisisDate               time.Time  `json:"crisis_date"`
	TriggerEvent             *string    `json:"trigger_event,omitempty"`
	Severity                 *string    `json:"severity,omitempty"`
	RiskLevel                *string    `json:"risk_level,omitempty"`
	PresentingSymptoms       []byte     `json:"presenting_symptoms,omitempty"`
	InterventionProvided     *string    `json:"intervention_provided,omitempty"`
	MedicationsGiven         []byte     `json:"medications_given,omitempty"`
	RestraintUsed            *bool      `json:"restraint_used,omitempty"`
	RestraintDurationMinutes *int       `json:"restraint_duration_minutes,omitempty"`
	Outcome                  *string    `json:"outcome,omitempty"`
	Disposition              *string    `json:"disposition,omitempty"`
	FollowUpRequired         *bool      `json:"follow_up_required,omitempty"`
	FollowUpDate             *time.Time `json:"follow_up_date,omitempty"`
	InterveningClinicianID   *uuid.UUID `json:"intervening_clinician_id,omitempty"`
	Status                   string     `json:"status"`
	CreatedAt                time.Time  `json:"created_at"`
	UpdatedAt                time.Time  `json:"updated_at"`
}

type MentalHealthECTScheduling struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              uuid.UUID  `json:"patient_id"`
	SessionDate            time.Time  `json:"session_date"`
	SessionNumber          *int       `json:"session_number,omitempty"`
	AnesthesiologistID     *uuid.UUID `json:"anesthesiologist_id,omitempty"`
	PsychiatristID         *uuid.UUID `json:"psychiatrist_id,omitempty"`
	PreProcedureAssessment *string    `json:"pre_procedure_assessment,omitempty"`
	SeizureDurationSeconds *int       `json:"seizure_duration_seconds,omitempty"`
	MotorSeizureDuration   *int       `json:"motor_seizure_duration,omitempty"`
	EEGSeizureDuration     *int       `json:"eeg_seizure_duration,omitempty"`
	RecoveryTimeMinutes    *int       `json:"recovery_time_minutes,omitempty"`
	Complications          *string    `json:"complications,omitempty"`
	CognitiveStatusPost    *string    `json:"cognitive_status_post,omitempty"`
	NextSessionDate        *time.Time `json:"next_session_date,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type MentalHealthGroupTherapy struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	GroupName           string     `json:"group_name"`
	SessionDate         time.Time  `json:"session_date"`
	FacilitatorID       *uuid.UUID `json:"facilitator_id,omitempty"`
	CoFacilitatorID     *uuid.UUID `json:"co_facilitator_id,omitempty"`
	Topic               *string    `json:"topic,omitempty"`
	Objectives          *string    `json:"objectives,omitempty"`
	Activities          []byte     `json:"activities,omitempty"`
	Attendance          []byte     `json:"attendance,omitempty"`
	ParticipantFeedback *string    `json:"participant_feedback,omitempty"`
	Outcomes            *string    `json:"outcomes,omitempty"`
	NextSessionDate     *time.Time `json:"next_session_date,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type MentalHealthRehabPsychiatry struct {
	ID                       uuid.UUID  `json:"id"`
	TenantID                 uuid.UUID  `json:"tenant_id"`
	PatientID                uuid.UUID  `json:"patient_id"`
	EnrollmentDate           time.Time  `json:"enrollment_date"`
	RehabGoals               []byte     `json:"rehab_goals,omitempty"`
	CognitiveRehabilitation  *string    `json:"cognitive_rehabilitation,omitempty"`
	SocialSkillsTraining     *string    `json:"social_skills_training,omitempty"`
	VocationalRehabilitation *string    `json:"vocational_rehabilitation,omitempty"`
	FamilyPsychoeducation    *string    `json:"family_psychoeducation,omitempty"`
	ProgressAssessment       *string    `json:"progress_assessment,omitempty"`
	FunctionalOutcomes       *string    `json:"functional_outcomes,omitempty"`
	DischargePlan            *string    `json:"discharge_plan,omitempty"`
	DischargeDate            *time.Time `json:"discharge_date,omitempty"`
	RehabCoordinatorID       *uuid.UUID `json:"rehab_coordinator_id,omitempty"`
	Status                   string     `json:"status"`
	CreatedAt                time.Time  `json:"created_at"`
	UpdatedAt                time.Time  `json:"updated_at"`
}

type MentalHealthMedicationManagement struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	PrescriptionDate  time.Time  `json:"prescription_date"`
	DrugName          string     `json:"drug_name"`
	Dose              *string    `json:"dose,omitempty"`
	Frequency         *string    `json:"frequency,omitempty"`
	Route             *string    `json:"route,omitempty"`
	Indication        *string    `json:"indication,omitempty"`
	SideEffects       []byte     `json:"side_effects,omitempty"`
	AdherenceScore    *int       `json:"adherence_score,omitempty"`
	BloodLevelChecked *bool      `json:"blood_level_checked,omitempty"`
	BloodLevelResult  *string    `json:"blood_level_result,omitempty"`
	PsychiatristID    *uuid.UUID `json:"psychiatrist_id,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type MentalHealthSuicideRiskAssessment struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	AssessmentDate     time.Time  `json:"assessment_date"`
	Ideation           *bool      `json:"ideation,omitempty"`
	Plan               *bool      `json:"plan,omitempty"`
	Intent             *bool      `json:"intent,omitempty"`
	MeansAccess        *string    `json:"means_access,omitempty"`
	ProtectiveFactors  []byte     `json:"protective_factors,omitempty"`
	RiskFactors        []byte     `json:"risk_factors,omitempty"`
	OverallRiskLevel   *string    `json:"overall_risk_level,omitempty"`
	SafetyPlanCreated  *bool      `json:"safety_plan_created,omitempty"`
	SafetyPlanDetails  *string    `json:"safety_plan_details,omitempty"`
	AssessorID         *uuid.UUID `json:"assessor_id,omitempty"`
	NextAssessmentDate *time.Time `json:"next_assessment_date,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type MentalHealthPsychologicalTesting struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	TestDate        time.Time  `json:"test_date"`
	TestName        string     `json:"test_name"`
	TestType        *string    `json:"test_type,omitempty"`
	RawScore        *float64   `json:"raw_score,omitempty"`
	ScaledScore     *float64   `json:"scaled_score,omitempty"`
	Percentile      *float64   `json:"percentile,omitempty"`
	Interpretation  *string    `json:"interpretation,omitempty"`
	Recommendations *string    `json:"recommendations,omitempty"`
	PsychologistID  *uuid.UUID `json:"psychologist_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type MentalHealthCaseManagement struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	PatientID     uuid.UUID  `json:"patient_id"`
	AssignedDate  time.Time  `json:"assigned_date"`
	CaseManagerID *uuid.UUID `json:"case_manager_id,omitempty"`
	CarePlan      []byte     `json:"care_plan,omitempty"`
	Referrals     []byte     `json:"referrals,omitempty"`
	Appointments  []byte     `json:"appointments,omitempty"`
	Barriers      *string    `json:"barriers,omitempty"`
	ProgressNotes *string    `json:"progress_notes,omitempty"`
	Outcomes      *string    `json:"outcomes,omitempty"`
	ClosureDate   *time.Time `json:"closure_date,omitempty"`
	ClosureReason *string    `json:"closure_reason,omitempty"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type MentalHealthFamilyTherapy struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	SessionDate      time.Time  `json:"session_date"`
	FamilyMembers    []byte     `json:"family_members,omitempty"`
	TherapistID      *uuid.UUID `json:"therapist_id,omitempty"`
	PresentingIssues *string    `json:"presenting_issues,omitempty"`
	FamilyDynamics   *string    `json:"family_dynamics,omitempty"`
	Interventions    *string    `json:"interventions,omitempty"`
	Homework         *string    `json:"homework,omitempty"`
	Progress         *string    `json:"progress,omitempty"`
	NextSessionDate  *time.Time `json:"next_session_date,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type MentalHealthAssessmentListResponse struct {
	Data []MentalHealthAssessment `json:"data"`
}
type MentalHealthMoodTrackingListResponse struct {
	Data []MentalHealthMoodTracking `json:"data"`
}
type MentalHealthTherapyNoteListResponse struct {
	Data []MentalHealthTherapyNote `json:"data"`
}
type MentalHealthCrisisInterventionListResponse struct {
	Data []MentalHealthCrisisIntervention `json:"data"`
}
type MentalHealthECTSchedulingListResponse struct {
	Data []MentalHealthECTScheduling `json:"data"`
}
type MentalHealthGroupTherapyListResponse struct {
	Data []MentalHealthGroupTherapy `json:"data"`
}
type MentalHealthRehabPsychiatryListResponse struct {
	Data []MentalHealthRehabPsychiatry `json:"data"`
}
type MentalHealthMedicationManagementListResponse struct {
	Data []MentalHealthMedicationManagement `json:"data"`
}
type MentalHealthSuicideRiskAssessmentListResponse struct {
	Data []MentalHealthSuicideRiskAssessment `json:"data"`
}
type MentalHealthPsychologicalTestingListResponse struct {
	Data []MentalHealthPsychologicalTesting `json:"data"`
}
type MentalHealthCaseManagementListResponse struct {
	Data []MentalHealthCaseManagement `json:"data"`
}
type MentalHealthFamilyTherapyListResponse struct {
	Data []MentalHealthFamilyTherapy `json:"data"`
}
