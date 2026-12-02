package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type PedGrowthChart struct {
	ID                          uuid.UUID  `json:"id"`
	TenantID                    uuid.UUID  `json:"tenant_id"`
	PatientID                   uuid.UUID  `json:"patient_id"`
	MeasurementDate             time.Time  `json:"measurement_date"`
	AgeMonths                   *int       `json:"age_months,omitempty"`
	WeightKg                    *float64   `json:"weight_kg,omitempty"`
	HeightCm                    *float64   `json:"height_cm,omitempty"`
	HeadCircumferenceCm         *float64   `json:"head_circumference_cm,omitempty"`
	BMI                         *float64   `json:"bmi,omitempty"`
	WeightForAgePercentile      *float64   `json:"weight_for_age_percentile,omitempty"`
	HeightForAgePercentile      *float64   `json:"height_for_age_percentile,omitempty"`
	WeightForHeightPercentile   *float64   `json:"weight_for_height_percentile,omitempty"`
	HeadCircumferencePercentile *float64   `json:"head_circumference_percentile,omitempty"`
	Notes                       *string    `json:"notes,omitempty"`
	MeasuredBy                  *uuid.UUID `json:"measured_by,omitempty"`
	Status                      string     `json:"status"`
	CreatedAt                   time.Time  `json:"created_at"`
	UpdatedAt                   time.Time  `json:"updated_at"`
}

type PedDevMilestone struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	AssessmentDate     time.Time  `json:"assessment_date"`
	AgeGroup           *string    `json:"age_group,omitempty"`
	GrossMotor         *string    `json:"gross_motor,omitempty"`
	FineMotor          *string    `json:"fine_motor,omitempty"`
	Language           *string    `json:"language,omitempty"`
	SocialEmotional    *string    `json:"social_emotional,omitempty"`
	Cognitive          *string    `json:"cognitive,omitempty"`
	MilestonesAchieved []byte     `json:"milestones_achieved,omitempty"`
	MilestonesDelayed  []byte     `json:"milestones_delayed,omitempty"`
	Concerns           *string    `json:"concerns,omitempty"`
	Recommendations    *string    `json:"recommendations,omitempty"`
	AssessedBy         *uuid.UUID `json:"assessed_by,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type PedVaccination struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       uuid.UUID  `json:"patient_id"`
	VaccineName     string     `json:"vaccine_name"`
	DoseNumber      *int       `json:"dose_number,omitempty"`
	DateGiven       *time.Time `json:"date_given,omitempty"`
	DueDate         *time.Time `json:"due_date,omitempty"`
	Site            *string    `json:"site,omitempty"`
	BatchNumber     *string    `json:"batch_number,omitempty"`
	Manufacturer    *string    `json:"manufacturer,omitempty"`
	ExpiryDate      *time.Time `json:"expiry_date,omitempty"`
	AdverseReaction *string    `json:"adverse_reaction,omitempty"`
	AdministeredBy  *uuid.UUID `json:"administered_by,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type PedWellChildVisit struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              uuid.UUID  `json:"patient_id"`
	VisitDate              time.Time  `json:"visit_date"`
	AgeMonths              *int       `json:"age_months,omitempty"`
	WeightKg               *float64   `json:"weight_kg,omitempty"`
	HeightCm               *float64   `json:"height_cm,omitempty"`
	Temperature            *float64   `json:"temperature,omitempty"`
	HeartRate              *int       `json:"heart_rate,omitempty"`
	RespiratoryRate        *int       `json:"respiratory_rate,omitempty"`
	BloodPressure          *string    `json:"blood_pressure,omitempty"`
	PhysicalExam           *string    `json:"physical_exam,omitempty"`
	VisionScreening        *string    `json:"vision_screening,omitempty"`
	HearingScreening       *string    `json:"hearing_screening,omitempty"`
	DevelopmentalScreening *string    `json:"developmental_screening,omitempty"`
	NutritionalAssessment  *string    `json:"nutritional_assessment,omitempty"`
	AdviceGiven            *string    `json:"advice_given,omitempty"`
	NextVisitDate          *time.Time `json:"next_visit_date,omitempty"`
	DoctorID               *uuid.UUID `json:"doctor_id,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type PedDosing struct {
	ID                  uuid.UUID `json:"id"`
	TenantID            uuid.UUID `json:"tenant_id"`
	PatientID           uuid.UUID `json:"patient_id"`
	DrugName            string    `json:"drug_name"`
	GenericName         *string   `json:"generic_name,omitempty"`
	Indication          *string   `json:"indication,omitempty"`
	WeightBasedDoseMgKg *float64  `json:"weight_based_dose_mg_kg,omitempty"`
	FixedDoseMg         *float64  `json:"fixed_dose_mg,omitempty"`
	Frequency           *string   `json:"frequency,omitempty"`
	Route               *string   `json:"route,omitempty"`
	MaxDoseMg           *float64  `json:"max_dose_mg,omitempty"`
	DurationDays        *int      `json:"duration_days,omitempty"`
	SpecialPopulation   *string   `json:"special_population,omitempty"`
	AgeRange            *string   `json:"age_range,omitempty"`
	WeightRangeKg       *string   `json:"weight_range_kg,omitempty"`
	Status              string    `json:"status"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

type PedSchoolHealth struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	SchoolName         *string    `json:"school_name,omitempty"`
	Grade              *string    `json:"grade,omitempty"`
	AcademicYear       *string    `json:"academic_year,omitempty"`
	ScreeningDate      *time.Time `json:"screening_date,omitempty"`
	HeightCm           *float64   `json:"height_cm,omitempty"`
	WeightKg           *float64   `json:"weight_kg,omitempty"`
	BMI                *float64   `json:"bmi,omitempty"`
	Vision             *string    `json:"vision,omitempty"`
	Hearing            *string    `json:"hearing,omitempty"`
	Dental             *string    `json:"dental,omitempty"`
	Skin               *string    `json:"skin,omitempty"`
	NutritionalStatus  *string    `json:"nutritional_status,omitempty"`
	ImmunizationStatus *string    `json:"immunization_status,omitempty"`
	Referrals          *string    `json:"referrals,omitempty"`
	FollowUpNeeded     *bool      `json:"follow_up_needed,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type PedNutrition struct {
	ID                       uuid.UUID  `json:"id"`
	TenantID                 uuid.UUID  `json:"tenant_id"`
	PatientID                uuid.UUID  `json:"patient_id"`
	AssessmentDate           time.Time  `json:"assessment_date"`
	FeedingType              *string    `json:"feeding_type,omitempty"`
	BreastFeedingFrequency   *string    `json:"breast_feeding_frequency,omitempty"`
	FormulaDetails           *string    `json:"formula_details,omitempty"`
	ComplementaryFoods       *string    `json:"complementary_foods,omitempty"`
	Appetite                 *string    `json:"appetite,omitempty"`
	Allergies                []byte     `json:"allergies,omitempty"`
	MicronutrientSupplements []byte     `json:"micronutrient_supplements,omitempty"`
	NutritionalRisk          *string    `json:"nutritional_risk,omitempty"`
	Anthropometry            []byte     `json:"anthropometry,omitempty"`
	Recommendations          *string    `json:"recommendations,omitempty"`
	DietitianID              *uuid.UUID `json:"dietitian_id,omitempty"`
	Status                   string     `json:"status"`
	CreatedAt                time.Time  `json:"created_at"`
	UpdatedAt                time.Time  `json:"updated_at"`
}

type PedNeurology struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	ConsultationDate time.Time  `json:"consultation_date"`
	ChiefComplaint   *string    `json:"chief_complaint,omitempty"`
	History          *string    `json:"history,omitempty"`
	Examination      *string    `json:"examination,omitempty"`
	Milestones       *string    `json:"milestones,omitempty"`
	Tone             *string    `json:"tone,omitempty"`
	Reflexes         *string    `json:"reflexes,omitempty"`
	Sensory          *string    `json:"sensory,omitempty"`
	Gait             *string    `json:"gait,omitempty"`
	Diagnosis        *string    `json:"diagnosis,omitempty"`
	Investigations   []byte     `json:"investigations,omitempty"`
	TreatmentPlan    *string    `json:"treatment_plan,omitempty"`
	FollowUpDate     *time.Time `json:"follow_up_date,omitempty"`
	NeurologistID    *uuid.UUID `json:"neurologist_id,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type PedCardiology struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	ConsultationDate time.Time  `json:"consultation_date"`
	ChiefComplaint   *string    `json:"chief_complaint,omitempty"`
	History          *string    `json:"history,omitempty"`
	Examination      *string    `json:"examination,omitempty"`
	Murmur           *string    `json:"murmur,omitempty"`
	ECGFindings      *string    `json:"ecg_findings,omitempty"`
	EchoFindings     *string    `json:"echo_findings,omitempty"`
	ChestXray        *string    `json:"chest_xray,omitempty"`
	Diagnosis        *string    `json:"diagnosis,omitempty"`
	Treatment        *string    `json:"treatment,omitempty"`
	SurgeryNeeded    *bool      `json:"surgery_needed,omitempty"`
	FollowUpDate     *time.Time `json:"follow_up_date,omitempty"`
	CardiologistID   *uuid.UUID `json:"cardiologist_id,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type PedRespiratory struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	ConsultationDate time.Time  `json:"consultation_date"`
	ChiefComplaint   *string    `json:"chief_complaint,omitempty"`
	History          *string    `json:"history,omitempty"`
	Examination      *string    `json:"examination,omitempty"`
	RespiratoryRate  *int       `json:"respiratory_rate,omitempty"`
	OxygenSaturation *float64   `json:"oxygen_saturation,omitempty"`
	Auscultation     *string    `json:"auscultation,omitempty"`
	ChestXray        *string    `json:"chest_xray,omitempty"`
	Spirometry       *string    `json:"spirometry,omitempty"`
	Diagnosis        *string    `json:"diagnosis,omitempty"`
	Treatment        *string    `json:"treatment,omitempty"`
	InhalerTeaching  *bool      `json:"inhaler_teaching,omitempty"`
	FollowUpDate     *time.Time `json:"follow_up_date,omitempty"`
	PulmonologistID  *uuid.UUID `json:"pulmonologist_id,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type PedGastroenterology struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	ConsultationDate     time.Time  `json:"consultation_date"`
	ChiefComplaint       *string    `json:"chief_complaint,omitempty"`
	History              *string    `json:"history,omitempty"`
	Examination          *string    `json:"examination,omitempty"`
	Abdomen              *string    `json:"abdomen,omitempty"`
	StoolPattern         *string    `json:"stool_pattern,omitempty"`
	FeedingHistory       *string    `json:"feeding_history,omitempty"`
	WeightTrend          *string    `json:"weight_trend,omitempty"`
	Diagnosis            *string    `json:"diagnosis,omitempty"`
	Investigations       []byte     `json:"investigations,omitempty"`
	Treatment            *string    `json:"treatment,omitempty"`
	DietaryAdvice        *string    `json:"dietary_advice,omitempty"`
	FollowUpDate         *time.Time `json:"follow_up_date,omitempty"`
	GastroenterologistID *uuid.UUID `json:"gastroenterologist_id,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type PedInfectiousDisease struct {
	ID                            uuid.UUID  `json:"id"`
	TenantID                      uuid.UUID  `json:"tenant_id"`
	PatientID                     uuid.UUID  `json:"patient_id"`
	ConsultationDate              time.Time  `json:"consultation_date"`
	FeverDuration                 *string    `json:"fever_duration,omitempty"`
	Rash                          *string    `json:"rash,omitempty"`
	ExposureHistory               *string    `json:"exposure_history,omitempty"`
	TravelHistory                 *string    `json:"travel_history,omitempty"`
	ImmunizationStatus            *string    `json:"immunization_status,omitempty"`
	Diagnosis                     *string    `json:"diagnosis,omitempty"`
	Organism                      *string    `json:"organism,omitempty"`
	Treatment                     *string    `json:"treatment,omitempty"`
	IsolationNeeded               *bool      `json:"isolation_needed,omitempty"`
	ContactTracing                []byte     `json:"contact_tracing,omitempty"`
	FollowUpDate                  *time.Time `json:"follow_up_date,omitempty"`
	InfectiousDiseaseSpecialistID *uuid.UUID `json:"infectious_disease_specialist_id,omitempty"`
	Status                        string     `json:"status"`
	CreatedAt                     time.Time  `json:"created_at"`
	UpdatedAt                     time.Time  `json:"updated_at"`
}

type PedGrowthChartListResponse struct {
	Data []PedGrowthChart `json:"data"`
}
type PedDevMilestoneListResponse struct {
	Data []PedDevMilestone `json:"data"`
}
type PedVaccinationListResponse struct {
	Data []PedVaccination `json:"data"`
}
type PedWellChildVisitListResponse struct {
	Data []PedWellChildVisit `json:"data"`
}
type PedDosingListResponse struct {
	Data []PedDosing `json:"data"`
}
type PedSchoolHealthListResponse struct {
	Data []PedSchoolHealth `json:"data"`
}
type PedNutritionListResponse struct {
	Data []PedNutrition `json:"data"`
}
type PedNeurologyListResponse struct {
	Data []PedNeurology `json:"data"`
}
type PedCardiologyListResponse struct {
	Data []PedCardiology `json:"data"`
}
type PedRespiratoryListResponse struct {
	Data []PedRespiratory `json:"data"`
}
type PedGastroenterologyListResponse struct {
	Data []PedGastroenterology `json:"data"`
}
type PedInfectiousDiseaseListResponse struct {
	Data []PedInfectiousDisease `json:"data"`
}
