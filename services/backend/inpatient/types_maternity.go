package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type MaternityAntenatalReg struct {
	ID                             uuid.UUID  `json:"id"`
	TenantID                       uuid.UUID  `json:"tenant_id"`
	PatientID                      uuid.UUID  `json:"patient_id"`
	RegistrationDate               time.Time  `json:"registration_date"`
	LMP                            *time.Time `json:"lmp,omitempty"`
	EDD                            *time.Time `json:"edd,omitempty"`
	Gravida                        *int       `json:"gravida,omitempty"`
	Para                           *int       `json:"para,omitempty"`
	Abortions                      *int       `json:"abortions,omitempty"`
	BloodGroup                     *string    `json:"blood_group,omitempty"`
	RhFactor                       *string    `json:"rh_factor,omitempty"`
	PreviousPregnancyComplications *string    `json:"previous_pregnancy_complications,omitempty"`
	MedicalHistory                 *string    `json:"medical_history,omitempty"`
	ObstetricHistory               *string    `json:"obstetric_history,omitempty"`
	HusbandName                    *string    `json:"husband_name,omitempty"`
	HusbandBloodGroup              *string    `json:"husband_blood_group,omitempty"`
	ContactNumber                  *string    `json:"contact_number,omitempty"`
	Address                        *string    `json:"address,omitempty"`
	RiskStratification             *string    `json:"risk_stratification,omitempty"`
	Status                         string     `json:"status"`
	CreatedAt                      time.Time  `json:"created_at"`
	UpdatedAt                      time.Time  `json:"updated_at"`
}

type MaternityANCVisit struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           uuid.UUID  `json:"patient_id"`
	VisitDate           time.Time  `json:"visit_date"`
	GestationalAgeWeeks *int       `json:"gestational_age_weeks,omitempty"`
	WeightKg            *float64   `json:"weight_kg,omitempty"`
	BloodPressure       *string    `json:"blood_pressure,omitempty"`
	FundalHeightCm      *float64   `json:"fundal_height_cm,omitempty"`
	FetalHeartRate      *int       `json:"fetal_heart_rate,omitempty"`
	FetalMovement       *bool      `json:"fetal_movement,omitempty"`
	Hemoglobin          *float64   `json:"hemoglobin,omitempty"`
	UrineProtein        *string    `json:"urine_protein,omitempty"`
	UrineSugar          *string    `json:"urine_sugar,omitempty"`
	Complaints          *string    `json:"complaints,omitempty"`
	ExaminationFindings *string    `json:"examination_findings,omitempty"`
	Advice              *string    `json:"advice,omitempty"`
	NextVisitDate       *time.Time `json:"next_visit_date,omitempty"`
	DoctorID            *uuid.UUID `json:"doctor_id,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type MaternityHighRisk struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	RiskIdentifiedDate time.Time  `json:"risk_identified_date"`
	RiskCategory       string     `json:"risk_category"`
	RiskFactors        []byte     `json:"risk_factors,omitempty"`
	Severity           *string    `json:"severity,omitempty"`
	ManagementPlan     *string    `json:"management_plan,omitempty"`
	ReferralNeeded     *bool      `json:"referral_needed,omitempty"`
	ReferredTo         *string    `json:"referred_to,omitempty"`
	FollowUpFrequency  *string    `json:"follow_up_frequency,omitempty"`
	Outcome            *string    `json:"outcome,omitempty"`
	DoctorID           *uuid.UUID `json:"doctor_id,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type MaternityLaborDelivery struct {
	ID                       uuid.UUID  `json:"id"`
	TenantID                 uuid.UUID  `json:"tenant_id"`
	PatientID                uuid.UUID  `json:"patient_id"`
	AdmissionDate            time.Time  `json:"admission_date"`
	DeliveryDate             *time.Time `json:"delivery_date,omitempty"`
	GestationalAgeAtDelivery *int       `json:"gestational_age_at_delivery,omitempty"`
	ModeOfDelivery           *string    `json:"mode_of_delivery,omitempty"`
	LaborOnset               *string    `json:"labor_onset,omitempty"`
	Induction                *bool      `json:"induction,omitempty"`
	Augmentation             *bool      `json:"augmentation,omitempty"`
	Analgesia                *string    `json:"analgesia,omitempty"`
	Episiotomy               *bool      `json:"episiotomy,omitempty"`
	LacerationDegree         *string    `json:"laceration_degree,omitempty"`
	BloodLossML              *int       `json:"blood_loss_ml,omitempty"`
	Placenta                 *string    `json:"placenta,omitempty"`
	BabyWeightG              *int       `json:"baby_weight_g,omitempty"`
	BabyApgar1               *int       `json:"baby_apgar_1,omitempty"`
	BabyApgar5               *int       `json:"baby_apgar_5,omitempty"`
	BabyGender               *string    `json:"baby_gender,omitempty"`
	BabyOutcome              *string    `json:"baby_outcome,omitempty"`
	DoctorID                 *uuid.UUID `json:"doctor_id,omitempty"`
	MidwifeID                *uuid.UUID `json:"midwife_id,omitempty"`
	Status                   string     `json:"status"`
	CreatedAt                time.Time  `json:"created_at"`
	UpdatedAt                time.Time  `json:"updated_at"`
}

type MaternityNICUAdmission struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	BabyID              uuid.UUID  `json:"baby_id"`
	MotherID            uuid.UUID  `json:"mother_id"`
	AdmissionDate       time.Time  `json:"admission_date"`
	GestationalAgeWeeks *int       `json:"gestational_age_weeks,omitempty"`
	BirthWeightG        *int       `json:"birth_weight_g,omitempty"`
	AdmissionWeightG    *int       `json:"admission_weight_g,omitempty"`
	ReasonForAdmission  *string    `json:"reason_for_admission,omitempty"`
	Diagnosis           []byte     `json:"diagnosis,omitempty"`
	VentilationSupport  *string    `json:"ventilation_support,omitempty"`
	FeedingMethod       *string    `json:"feeding_method,omitempty"`
	Phototherapy        *bool      `json:"phototherapy,omitempty"`
	IVAccess            *string    `json:"iv_access,omitempty"`
	DoctorID            *uuid.UUID `json:"doctor_id,omitempty"`
	NurseID             *uuid.UUID `json:"nurse_id,omitempty"`
	DischargeDate       *time.Time `json:"discharge_date,omitempty"`
	DischargeWeightG    *int       `json:"discharge_weight_g,omitempty"`
	DischargeStatus     *string    `json:"discharge_status,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type MaternityNeonatalVitals struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	BabyID          uuid.UUID  `json:"baby_id"`
	RecordedAt      time.Time  `json:"recorded_at"`
	Temperature     *float64   `json:"temperature,omitempty"`
	HeartRate       *int       `json:"heart_rate,omitempty"`
	RespiratoryRate *int       `json:"respiratory_rate,omitempty"`
	BloodPressure   *string    `json:"blood_pressure,omitempty"`
	SpO2            *float64   `json:"spo2,omitempty"`
	WeightG         *int       `json:"weight_g,omitempty"`
	BloodGlucose    *float64   `json:"blood_glucose,omitempty"`
	JaundiceLevel   *float64   `json:"jaundice_level,omitempty"`
	Activity        *string    `json:"activity,omitempty"`
	PulseOximetry   *float64   `json:"pulse_oximetry,omitempty"`
	NurseID         *uuid.UUID `json:"nurse_id,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type MaternityLactationSupport struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	MotherID                uuid.UUID  `json:"mother_id"`
	ConsultationDate        time.Time  `json:"consultation_date"`
	ConsultationType        *string    `json:"consultation_type,omitempty"`
	BreastfeedingChallenges *string    `json:"breastfeeding_challenges,omitempty"`
	NippleCondition         *string    `json:"nipple_condition,omitempty"`
	MilkSupply              *string    `json:"milk_supply,omitempty"`
	LatchAssessment         *string    `json:"latch_assessment,omitempty"`
	Positioning             *string    `json:"positioning,omitempty"`
	Interventions           []byte     `json:"interventions,omitempty"`
	FollowUpPlan            *string    `json:"follow_up_plan,omitempty"`
	LactationConsultantID   *uuid.UUID `json:"lactation_consultant_id,omitempty"`
	SatisfactionScore       *int       `json:"satisfaction_score,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type MaternityPostpartumCare struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	PatientID               uuid.UUID  `json:"patient_id"`
	DeliveryID              *uuid.UUID `json:"delivery_id,omitempty"`
	VisitDate               time.Time  `json:"visit_date"`
	DaysPostpartum          *int       `json:"days_postpartum,omitempty"`
	UterineInvolution       *string    `json:"uterine_involution,omitempty"`
	Lochia                  *string    `json:"lochia,omitempty"`
	Perineum                *string    `json:"perineum,omitempty"`
	BreastCondition         *string    `json:"breast_condition,omitempty"`
	MoodAssessment          *string    `json:"mood_assessment,omitempty"`
	ContraceptionCounseling *string    `json:"contraception_counseling,omitempty"`
	VaccinationGiven        []byte     `json:"vaccination_given,omitempty"`
	Complications           *string    `json:"complications,omitempty"`
	DoctorID                *uuid.UUID `json:"doctor_id,omitempty"`
	NextVisitDate           *time.Time `json:"next_visit_date,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type MaternityNewbornScreening struct {
	ID                              uuid.UUID  `json:"id"`
	TenantID                        uuid.UUID  `json:"tenant_id"`
	BabyID                          uuid.UUID  `json:"baby_id"`
	ScreeningDate                   time.Time  `json:"screening_date"`
	HearingScreen                   *bool      `json:"hearing_screen,omitempty"`
	HearingResult                   *string    `json:"hearing_result,omitempty"`
	MetabolicScreen                 *bool      `json:"metabolic_screen,omitempty"`
	MetabolicResult                 *string    `json:"metabolic_result,omitempty"`
	CongenitalHeartScreen           *bool      `json:"congenital_heart_screen,omitempty"`
	CongenitalHeartResult           *string    `json:"congenital_heart_result,omitempty"`
	HipDysplasiaScreen              *bool      `json:"hip_dysplasia_screen,omitempty"`
	HipDysplasiaResult              *string    `json:"hip_dysplasia_result,omitempty"`
	OphthalmiaNeonatorumProphylaxis *bool      `json:"ophthalmia_neonatorum_prophylaxis,omitempty"`
	VitaminKGiven                   *bool      `json:"vitamin_k_given,omitempty"`
	HepatitisBVaccineGiven          *bool      `json:"hepatitis_b_vaccine_given,omitempty"`
	BcgVaccineGiven                 *bool      `json:"bcg_vaccine_given,omitempty"`
	Remarks                         *string    `json:"remarks,omitempty"`
	NurseID                         *uuid.UUID `json:"nurse_id,omitempty"`
	Status                          string     `json:"status"`
	CreatedAt                       time.Time  `json:"created_at"`
	UpdatedAt                       time.Time  `json:"updated_at"`
}

type MaternityPrenatalDiagnostics struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	TestDate              time.Time  `json:"test_date"`
	TestType              string     `json:"test_type"`
	GestationalAgeWeeks   *int       `json:"gestational_age_weeks,omitempty"`
	NTMeasurement         *float64   `json:"nt_measurement,omitempty"`
	NuchalTranslucency    *string    `json:"nuchal_translucency,omitempty"`
	CVSResult             *string    `json:"cvs_result,omitempty"`
	AmniocentesisResult   *string    `json:"amniocentesis_result,omitempty"`
	QuadrupleScreenResult *string    `json:"quadruple_screen_result,omitempty"`
	NIPTResult            *string    `json:"nipt_result,omitempty"`
	AnomalyScanFindings   *string    `json:"anomaly_scan_findings,omitempty"`
	FetalEchoFindings     *string    `json:"fetal_echo_findings,omitempty"`
	DoctorID              *uuid.UUID `json:"doctor_id,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type MaternityWard struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	WardName    string     `json:"ward_name"`
	WardType    *string    `json:"ward_type,omitempty"`
	Capacity    int        `json:"capacity"`
	Occupied    int        `json:"occupied"`
	Floor       *string    `json:"floor,omitempty"`
	Wing        *string    `json:"wing,omitempty"`
	HeadNurseID *uuid.UUID `json:"head_nurse_id,omitempty"`
	Facilities  []byte     `json:"facilities,omitempty"`
	Status      string     `json:"status"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type MaternityPharmacy struct {
	ID                         uuid.UUID  `json:"id"`
	TenantID                   uuid.UUID  `json:"tenant_id"`
	DrugName                   string     `json:"drug_name"`
	GenericName                *string    `json:"generic_name,omitempty"`
	Category                   *string    `json:"category,omitempty"`
	DosageForms                []byte     `json:"dosage_forms,omitempty"`
	Indications                *string    `json:"indications,omitempty"`
	ContraindicationsPregnancy *string    `json:"contraindications_pregnancy,omitempty"`
	FDACategory                *string    `json:"fda_category,omitempty"`
	StockQuantity              int        `json:"stock_quantity"`
	ReorderLevel               *int       `json:"reorder_level,omitempty"`
	SupplierID                 *uuid.UUID `json:"supplier_id,omitempty"`
	Status                     string     `json:"status"`
	CreatedAt                  time.Time  `json:"created_at"`
	UpdatedAt                  time.Time  `json:"updated_at"`
}

type MaternityAntenatalRegListResponse struct {
	Data []MaternityAntenatalReg `json:"data"`
}
type MaternityANCVisitListResponse struct {
	Data []MaternityANCVisit `json:"data"`
}
type MaternityHighRiskListResponse struct {
	Data []MaternityHighRisk `json:"data"`
}
type MaternityLaborDeliveryListResponse struct {
	Data []MaternityLaborDelivery `json:"data"`
}
type MaternityNICUAdmissionListResponse struct {
	Data []MaternityNICUAdmission `json:"data"`
}
type MaternityNeonatalVitalsListResponse struct {
	Data []MaternityNeonatalVitals `json:"data"`
}
type MaternityLactationSupportListResponse struct {
	Data []MaternityLactationSupport `json:"data"`
}
type MaternityPostpartumCareListResponse struct {
	Data []MaternityPostpartumCare `json:"data"`
}
type MaternityNewbornScreeningListResponse struct {
	Data []MaternityNewbornScreening `json:"data"`
}
type MaternityPrenatalDiagnosticsListResponse struct {
	Data []MaternityPrenatalDiagnostics `json:"data"`
}
type MaternityWardListResponse struct {
	Data []MaternityWard `json:"data"`
}
type MaternityPharmacyListResponse struct {
	Data []MaternityPharmacy `json:"data"`
}
