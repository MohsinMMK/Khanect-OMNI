package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type CorporateClient struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	CompanyName        string     `json:"company_name"`
	CompanyCode        *string    `json:"company_code,omitempty"`
	IndustryType       *string    `json:"industry_type,omitempty"`
	ContactPersonName  *string    `json:"contact_person_name,omitempty"`
	ContactEmail       *string    `json:"contact_email,omitempty"`
	ContactPhone       *string    `json:"contact_phone,omitempty"`
	Address            *string    `json:"address,omitempty"`
	City               *string    `json:"city,omitempty"`
	State              *string    `json:"state,omitempty"`
	Pincode            *string    `json:"pincode,omitempty"`
	Country            *string    `json:"country,omitempty"`
	AgreementStartDate *time.Time `json:"agreement_start_date,omitempty"`
	AgreementEndDate   *time.Time `json:"agreement_end_date,omitempty"`
	ContractValue      *float64   `json:"contract_value,omitempty"`
	EmployeeCount      *int       `json:"employee_count,omitempty"`
	PaymentTerms       *string    `json:"payment_terms,omitempty"`
	CreditLimit        *float64   `json:"credit_limit,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type CorporateHealthCheckup struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	ClientID       uuid.UUID  `json:"client_id"`
	CheckupName    string     `json:"checkup_name"`
	CheckupType    string     `json:"checkup_type"`
	PackageCode    *string    `json:"package_code,omitempty"`
	ScheduledDate  *time.Time `json:"scheduled_date,omitempty"`
	CompletedDate  *time.Time `json:"completed_date,omitempty"`
	Location       *string    `json:"location,omitempty"`
	TotalEmployees int        `json:"total_employees"`
	CompletedCount int        `json:"completed_count"`
	PendingCount   int        `json:"pending_count"`
	AbnormalCount  int        `json:"abnormal_count"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type CorporatePreEmployment struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	ClientID             uuid.UUID  `json:"client_id"`
	CandidateName        string     `json:"candidate_name"`
	CandidateEmail       *string    `json:"candidate_email,omitempty"`
	CandidatePhone       *string    `json:"candidate_phone,omitempty"`
	PositionApplied      *string    `json:"position_applied,omitempty"`
	Department           *string    `json:"department,omitempty"`
	ScreeningDate        *time.Time `json:"screening_date,omitempty"`
	ScreeningType        *string    `json:"screening_type,omitempty"`
	MedicalFitnessStatus *string    `json:"medical_fitness_status,omitempty"`
	DrugTestResult       *string    `json:"drug_test_result,omitempty"`
	VisionTestResult     *string    `json:"vision_test_result,omitempty"`
	HearingTestResult    *string    `json:"hearing_test_result,omitempty"`
	ChestXrayResult      *string    `json:"chest_xray_result,omitempty"`
	ECGResult            *string    `json:"ecg_result,omitempty"`
	OverallStatus        string     `json:"overall_status"`
	Remarks              *string    `json:"remarks,omitempty"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type CorporateOccupationalHealth struct {
	ID                       uuid.UUID  `json:"id"`
	TenantID                 uuid.UUID  `json:"tenant_id"`
	ClientID                 uuid.UUID  `json:"client_id"`
	EmployeeID               string     `json:"employee_id"`
	EmployeeName             string     `json:"employee_name"`
	Department               *string    `json:"department,omitempty"`
	Designation              *string    `json:"designation,omitempty"`
	WorkLocation             *string    `json:"work_location,omitempty"`
	HazardExposure           *string    `json:"hazard_exposure,omitempty"`
	PPEProvided              *string    `json:"ppe_provided,omitempty"`
	PPECompliance            *bool      `json:"ppe_compliance,omitempty"`
	MedicalSurveillanceDue   *time.Time `json:"medical_surveillance_due,omitempty"`
	LastMedicalExam          *time.Time `json:"last_medical_exam,omitempty"`
	NextMedicalExam          *time.Time `json:"next_medical_exam,omitempty"`
	FitnessCertificateStatus *string    `json:"fitness_certificate_status,omitempty"`
	HealthRiskLevel          *string    `json:"health_risk_level,omitempty"`
	Status                   string     `json:"status"`
	CreatedAt                time.Time  `json:"created_at"`
	UpdatedAt                time.Time  `json:"updated_at"`
}

type CorporateWellnessProgram struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ClientID           uuid.UUID  `json:"client_id"`
	ProgramName        string     `json:"program_name"`
	ProgramType        string     `json:"program_type"`
	Description        *string    `json:"description,omitempty"`
	StartDate          *time.Time `json:"start_date,omitempty"`
	EndDate            *time.Time `json:"end_date,omitempty"`
	TargetParticipants int        `json:"target_participants"`
	EnrolledCount      int        `json:"enrolled_count"`
	CompletedCount     int        `json:"completed_count"`
	ProgramCost        *float64   `json:"program_cost,omitempty"`
	FacilitatorName    *string    `json:"facilitator_name,omitempty"`
	Location           *string    `json:"location,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type CorporateGroupBilling struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	ClientID             uuid.UUID  `json:"client_id"`
	InvoiceNumber        string     `json:"invoice_number"`
	InvoiceDate          *time.Time `json:"invoice_date,omitempty"`
	DueDate              *time.Time `json:"due_date,omitempty"`
	BillingPeriodStart   *time.Time `json:"billing_period_start,omitempty"`
	BillingPeriodEnd     *time.Time `json:"billing_period_end,omitempty"`
	HealthCheckupCharges float64    `json:"health_checkup_charges"`
	ConsultationCharges  float64    `json:"consultation_charges"`
	ProcedureCharges     float64    `json:"procedure_charges"`
	MedicineCharges      float64    `json:"medicine_charges"`
	OtherCharges         float64    `json:"other_charges"`
	DiscountAmount       float64    `json:"discount_amount"`
	TaxAmount            float64    `json:"tax_amount"`
	TotalAmount          float64    `json:"total_amount"`
	AmountPaid           float64    `json:"amount_paid"`
	BalanceDue           float64    `json:"balance_due"`
	PaymentStatus        string     `json:"payment_status"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type CorporateHealthCamp struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ClientID           uuid.UUID  `json:"client_id"`
	CampName           string     `json:"camp_name"`
	CampType           string     `json:"camp_type"`
	CampDate           *time.Time `json:"camp_date,omitempty"`
	Location           *string    `json:"location,omitempty"`
	Address            *string    `json:"address,omitempty"`
	City               *string    `json:"city,omitempty"`
	State              *string    `json:"state,omitempty"`
	TotalRegistrations int        `json:"total_registrations"`
	AttendedCount      int        `json:"attended_count"`
	DoctorsAssigned    int        `json:"doctors_assigned"`
	ParamedicsAssigned int        `json:"paramedics_assigned"`
	CampCost           *float64   `json:"camp_cost,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type CorporateEmployeeHealthRecord struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	ClientID              uuid.UUID  `json:"client_id"`
	EmployeeID            string     `json:"employee_id"`
	EmployeeName          string     `json:"employee_name"`
	Gender                *string    `json:"gender,omitempty"`
	DateOfBirth           *time.Time `json:"date_of_birth,omitempty"`
	BloodGroup            *string    `json:"blood_group,omitempty"`
	Department            *string    `json:"department,omitempty"`
	Designation           *string    `json:"designation,omitempty"`
	ContactPhone          *string    `json:"contact_phone,omitempty"`
	ContactEmail          *string    `json:"contact_email,omitempty"`
	EmergencyContactName  *string    `json:"emergency_contact_name,omitempty"`
	EmergencyContactPhone *string    `json:"emergency_contact_phone,omitempty"`
	KnownAllergies        *string    `json:"known_allergies,omitempty"`
	ChronicConditions     *string    `json:"chronic_conditions,omitempty"`
	CurrentMedications    *string    `json:"current_medications,omitempty"`
	LastCheckupDate       *time.Time `json:"last_checkup_date,omitempty"`
	NextCheckupDue        *time.Time `json:"next_checkup_due,omitempty"`
	BMI                   *float64   `json:"bmi,omitempty"`
	BloodPressure         *string    `json:"blood_pressure,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type CorporateSafetyAudit struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	ClientID          uuid.UUID  `json:"client_id"`
	AuditDate         *time.Time `json:"audit_date,omitempty"`
	AuditorName       *string    `json:"auditor_name,omitempty"`
	AuditType         *string    `json:"audit_type,omitempty"`
	WorkArea          *string    `json:"work_area,omitempty"`
	FindingsCount     int        `json:"findings_count"`
	CriticalFindings  int        `json:"critical_findings"`
	MajorFindings     int        `json:"major_findings"`
	MinorFindings     int        `json:"minor_findings"`
	Recommendations   *string    `json:"recommendations,omitempty"`
	CorrectiveActions *string    `json:"corrective_actions,omitempty"`
	ComplianceScore   *float64   `json:"compliance_score,omitempty"`
	NextAuditDue      *time.Time `json:"next_audit_due,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type CorporateVaccinationDrive struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	ClientID           uuid.UUID  `json:"client_id"`
	VaccineName        string     `json:"vaccine_name"`
	VaccineType        *string    `json:"vaccine_type,omitempty"`
	Manufacturer       *string    `json:"manufacturer,omitempty"`
	BatchNumber        *string    `json:"batch_number,omitempty"`
	DriveDate          *time.Time `json:"drive_date,omitempty"`
	Location           *string    `json:"location,omitempty"`
	TargetCount        int        `json:"target_count"`
	VaccinatedCount    int        `json:"vaccinated_count"`
	AdverseEventsCount int        `json:"adverse_events_count"`
	ConductingDoctor   *string    `json:"conducting_doctor,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type CorporateMentalWellness struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	ClientID              uuid.UUID  `json:"client_id"`
	ProgramName           string     `json:"program_name"`
	ProgramType           *string    `json:"program_type,omitempty"`
	CounselorName         *string    `json:"counselor_name,omitempty"`
	SessionCount          int        `json:"session_count"`
	ParticipantsEnrolled  int        `json:"participants_enrolled"`
	SessionsCompleted     int        `json:"sessions_completed"`
	StressAssessmentScore *float64   `json:"stress_assessment_score,omitempty"`
	EAPHotlineNumber      *string    `json:"eap_hotline_number,omitempty"`
	StartDate             *time.Time `json:"start_date,omitempty"`
	EndDate               *time.Time `json:"end_date,omitempty"`
	ProgramCost           *float64   `json:"program_cost,omitempty"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type CorporateHealthReport struct {
	ID                           uuid.UUID  `json:"id"`
	TenantID                     uuid.UUID  `json:"tenant_id"`
	ClientID                     uuid.UUID  `json:"client_id"`
	ReportName                   string     `json:"report_name"`
	ReportPeriod                 *string    `json:"report_period,omitempty"`
	ReportType                   *string    `json:"report_type,omitempty"`
	TotalEmployees               int        `json:"total_employees"`
	ActiveEmployees              int        `json:"active_employees"`
	HealthCheckupsCompleted      int        `json:"health_checkups_completed"`
	AbnormalResultsCount         int        `json:"abnormal_results_count"`
	HighRiskEmployees            int        `json:"high_risk_employees"`
	WellnessProgramParticipation *float64   `json:"wellness_program_participation,omitempty"`
	VaccinationCoverage          *float64   `json:"vaccination_coverage,omitempty"`
	TotalRevenue                 *float64   `json:"total_revenue,omitempty"`
	OutstandingAmount            *float64   `json:"outstanding_amount,omitempty"`
	GeneratedBy                  *uuid.UUID `json:"generated_by,omitempty"`
	Status                       string     `json:"status"`
	CreatedAt                    time.Time  `json:"created_at"`
	UpdatedAt                    time.Time  `json:"updated_at"`
}

// Response wrappers
type CorporateClientListResponse struct {
	Data []CorporateClient `json:"data"`
}
type CorporateHealthCheckupListResponse struct {
	Data []CorporateHealthCheckup `json:"data"`
}
type CorporatePreEmploymentListResponse struct {
	Data []CorporatePreEmployment `json:"data"`
}
type CorporateOccupationalHealthListResponse struct {
	Data []CorporateOccupationalHealth `json:"data"`
}
type CorporateWellnessProgramListResponse struct {
	Data []CorporateWellnessProgram `json:"data"`
}
type CorporateGroupBillingListResponse struct {
	Data []CorporateGroupBilling `json:"data"`
}
type CorporateHealthCampListResponse struct {
	Data []CorporateHealthCamp `json:"data"`
}
type CorporateEmployeeHealthRecordListResponse struct {
	Data []CorporateEmployeeHealthRecord `json:"data"`
}
type CorporateSafetyAuditListResponse struct {
	Data []CorporateSafetyAudit `json:"data"`
}
type CorporateVaccinationDriveListResponse struct {
	Data []CorporateVaccinationDrive `json:"data"`
}
type CorporateMentalWellnessListResponse struct {
	Data []CorporateMentalWellness `json:"data"`
}
type CorporateHealthReportListResponse struct {
	Data []CorporateHealthReport `json:"data"`
}
