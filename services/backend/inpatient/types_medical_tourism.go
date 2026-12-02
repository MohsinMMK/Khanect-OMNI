package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type MedicalTourismPatient struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientName           string     `json:"patient_name"`
	PassportNumber        *string    `json:"passport_number,omitempty"`
	Nationality           *string    `json:"nationality,omitempty"`
	DateOfBirth           *time.Time `json:"date_of_birth,omitempty"`
	Gender                *string    `json:"gender,omitempty"`
	ContactEmail          *string    `json:"contact_email,omitempty"`
	ContactPhone          *string    `json:"contact_phone,omitempty"`
	HomeAddress           *string    `json:"home_address,omitempty"`
	LocalAddress          *string    `json:"local_address,omitempty"`
	EmergencyContactName  *string    `json:"emergency_contact_name,omitempty"`
	EmergencyContactPhone *string    `json:"emergency_contact_phone,omitempty"`
	ReferralSource        *string    `json:"referral_source,omitempty"`
	AgentID               *uuid.UUID `json:"agent_id,omitempty"`
	PackageID             *uuid.UUID `json:"package_id,omitempty"`
	VisaStatus            string     `json:"visa_status"`
	TreatmentStatus       string     `json:"treatment_status"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type MedicalTourismPackage struct {
	ID                 uuid.UUID `json:"id"`
	TenantID           uuid.UUID `json:"tenant_id"`
	PackageName        string    `json:"package_name"`
	PackageCode        *string   `json:"package_code,omitempty"`
	Description        *string   `json:"description,omitempty"`
	Department         *string   `json:"department,omitempty"`
	ProceduresIncluded []string  `json:"procedures_included"`
	DurationDays       *int      `json:"duration_days,omitempty"`
	BaseCost           *float64  `json:"base_cost,omitempty"`
	Currency           *string   `json:"currency,omitempty"`
	Inclusions         []string  `json:"inclusions"`
	Exclusions         []string  `json:"exclusions"`
	TermsConditions    *string   `json:"terms_conditions,omitempty"`
	IsActive           *bool     `json:"is_active,omitempty"`
	Status             string    `json:"status"`
	CreatedAt          time.Time `json:"created_at"`
	UpdatedAt          time.Time `json:"updated_at"`
}

type MedicalTourismVisa struct {
	ID                         uuid.UUID  `json:"id"`
	TenantID                   uuid.UUID  `json:"tenant_id"`
	PatientID                  *uuid.UUID `json:"patient_id,omitempty"`
	VisaType                   *string    `json:"visa_type,omitempty"`
	PassportNumber             *string    `json:"passport_number,omitempty"`
	PassportExpiry             *time.Time `json:"passport_expiry,omitempty"`
	VisaApplicationDate        *time.Time `json:"visa_application_date,omitempty"`
	VisaIssueDate              *time.Time `json:"visa_issue_date,omitempty"`
	VisaExpiryDate             *time.Time `json:"visa_expiry_date,omitempty"`
	VisaNumber                 *string    `json:"visa_number,omitempty"`
	MedicalInvitationLetterURL *string    `json:"medical_invitation_letter_url,omitempty"`
	HospitalLetterIssuedBy     *uuid.UUID `json:"hospital_letter_issued_by,omitempty"`
	EmbassyName                *string    `json:"embassy_name,omitempty"`
	ApplicationStatus          string     `json:"application_status"`
	Status                     string     `json:"status"`
	CreatedAt                  time.Time  `json:"created_at"`
	UpdatedAt                  time.Time  `json:"updated_at"`
}

type MedicalTourismInterpreter struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PatientID       *uuid.UUID `json:"patient_id,omitempty"`
	InterpreterName string     `json:"interpreter_name"`
	Languages       []string   `json:"languages"`
	AssignmentDate  *time.Time `json:"assignment_date,omitempty"`
	AssignmentStart *time.Time `json:"assignment_start,omitempty"`
	AssignmentEnd   *time.Time `json:"assignment_end,omitempty"`
	Department      *string    `json:"department,omitempty"`
	CostPerHour     *float64   `json:"cost_per_hour,omitempty"`
	TotalCost       *float64   `json:"total_cost,omitempty"`
	FeedbackRating  *int       `json:"feedback_rating,omitempty"`
	FeedbackNotes   *string    `json:"feedback_notes,omitempty"`
	Status          string     `json:"status"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type MedicalTourismTransfer struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              *uuid.UUID `json:"patient_id,omitempty"`
	TransferType           string     `json:"transfer_type"`
	PickupLocation         *string    `json:"pickup_location,omitempty"`
	DropLocation           *string    `json:"drop_location,omitempty"`
	ScheduledDatetime      *time.Time `json:"scheduled_datetime,omitempty"`
	ActualDatetime         *time.Time `json:"actual_datetime,omitempty"`
	VehicleType            *string    `json:"vehicle_type,omitempty"`
	DriverName             *string    `json:"driver_name,omitempty"`
	DriverPhone            *string    `json:"driver_phone,omitempty"`
	VehicleNumber          *string    `json:"vehicle_number,omitempty"`
	Cost                   *float64   `json:"cost,omitempty"`
	Currency               *string    `json:"currency,omitempty"`
	IsWheelchairAccessible *bool      `json:"is_wheelchair_accessible,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type MedicalTourismAccommodation struct {
	ID                     uuid.UUID  `json:"id"`
	TenantID               uuid.UUID  `json:"tenant_id"`
	PatientID              *uuid.UUID `json:"patient_id,omitempty"`
	PropertyName           *string    `json:"property_name,omitempty"`
	PropertyType           *string    `json:"property_type,omitempty"`
	RoomNumber             *string    `json:"room_number,omitempty"`
	CheckIn                *time.Time `json:"check_in,omitempty"`
	CheckOut               *time.Time `json:"check_out,omitempty"`
	NightlyRate            *float64   `json:"nightly_rate,omitempty"`
	TotalCost              *float64   `json:"total_cost,omitempty"`
	Currency               *string    `json:"currency,omitempty"`
	DistanceFromHospitalKm *float64   `json:"distance_from_hospital_km,omitempty"`
	Amenities              []string   `json:"amenities"`
	CaregiverRooms         *int       `json:"caregiver_rooms,omitempty"`
	Status                 string     `json:"status"`
	CreatedAt              time.Time  `json:"created_at"`
	UpdatedAt              time.Time  `json:"updated_at"`
}

type MedicalTourismBilling struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	PatientID         *uuid.UUID `json:"patient_id,omitempty"`
	InvoiceNumber     *string    `json:"invoice_number,omitempty"`
	InvoiceDate       *time.Time `json:"invoice_date,omitempty"`
	DueDate           *time.Time `json:"due_date,omitempty"`
	TreatmentCost     *float64   `json:"treatment_cost,omitempty"`
	AccommodationCost *float64   `json:"accommodation_cost,omitempty"`
	TransportCost     *float64   `json:"transport_cost,omitempty"`
	InterpreterCost   *float64   `json:"interpreter_cost,omitempty"`
	OtherCharges      *float64   `json:"other_charges,omitempty"`
	DiscountAmount    *float64   `json:"discount_amount,omitempty"`
	TaxAmount         *float64   `json:"tax_amount,omitempty"`
	TotalAmount       *float64   `json:"total_amount,omitempty"`
	Currency          *string    `json:"currency,omitempty"`
	ExchangeRate      *float64   `json:"exchange_rate,omitempty"`
	AmountInINR       *float64   `json:"amount_in_inr,omitempty"`
	PaymentStatus     string     `json:"payment_status"`
	PaymentMethod     *string    `json:"payment_method,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type MedicalTourismInsurance struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        *uuid.UUID `json:"patient_id,omitempty"`
	InsuranceCompany *string    `json:"insurance_company,omitempty"`
	PolicyNumber     *string    `json:"policy_number,omitempty"`
	PolicyType       *string    `json:"policy_type,omitempty"`
	CoverageAmount   *float64   `json:"coverage_amount,omitempty"`
	Currency         *string    `json:"currency,omitempty"`
	PreAuthNumber    *string    `json:"pre_auth_number,omitempty"`
	PreAuthAmount    *float64   `json:"pre_auth_amount,omitempty"`
	PreAuthStatus    string     `json:"pre_auth_status"`
	ClaimNumber      *string    `json:"claim_number,omitempty"`
	ClaimStatus      string     `json:"claim_status"`
	SettledAmount    *float64   `json:"settled_amount,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type MedicalTourismFeedback struct {
	ID                  uuid.UUID  `json:"id"`
	TenantID            uuid.UUID  `json:"tenant_id"`
	PatientID           *uuid.UUID `json:"patient_id,omitempty"`
	OverallRating       *int       `json:"overall_rating,omitempty"`
	TreatmentRating     *int       `json:"treatment_rating,omitempty"`
	AccommodationRating *int       `json:"accommodation_rating,omitempty"`
	TransportRating     *int       `json:"transport_rating,omitempty"`
	InterpreterRating   *int       `json:"interpreter_rating,omitempty"`
	StaffRating         *int       `json:"staff_rating,omitempty"`
	FeedbackText        *string    `json:"feedback_text,omitempty"`
	WouldRecommend      *bool      `json:"would_recommend,omitempty"`
	TestimonialConsent  *bool      `json:"testimonial_consent,omitempty"`
	TestimonialText     *string    `json:"testimonial_text,omitempty"`
	FollowUpRequired    *bool      `json:"follow_up_required,omitempty"`
	Status              string     `json:"status"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`
}

type MedicalTourismAgent struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	AgentCompanyName     string     `json:"agent_company_name"`
	AgentContactName     *string    `json:"agent_contact_name,omitempty"`
	AgentEmail           *string    `json:"agent_email,omitempty"`
	AgentPhone           *string    `json:"agent_phone,omitempty"`
	Country              *string    `json:"country,omitempty"`
	City                 *string    `json:"city,omitempty"`
	CommissionRate       *float64   `json:"commission_rate,omitempty"`
	CommissionType       *string    `json:"commission_type,omitempty"`
	PatientsReferred     *int       `json:"patients_referred,omitempty"`
	TotalRevenue         *float64   `json:"total_revenue,omitempty"`
	AgreementStart       *time.Time `json:"agreement_start,omitempty"`
	AgreementEnd         *time.Time `json:"agreement_end,omitempty"`
	AgreementDocumentURL *string    `json:"agreement_document_url,omitempty"`
	IsActive             *bool      `json:"is_active,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type MedicalTourismCaregiver struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	PatientID          *uuid.UUID `json:"patient_id,omitempty"`
	CaregiverName      string     `json:"caregiver_name"`
	Relationship       *string    `json:"relationship,omitempty"`
	PassportNumber     *string    `json:"passport_number,omitempty"`
	Nationality        *string    `json:"nationality,omitempty"`
	ContactPhone       *string    `json:"contact_phone,omitempty"`
	ContactEmail       *string    `json:"contact_email,omitempty"`
	AccommodationID    *uuid.UUID `json:"accommodation_id,omitempty"`
	VisaStatus         *string    `json:"visa_status,omitempty"`
	ArrivalDate        *time.Time `json:"arrival_date,omitempty"`
	DepartureDate      *time.Time `json:"departure_date,omitempty"`
	IsPrimaryCaregiver *bool      `json:"is_primary_caregiver,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type MedicalTourismReport struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	ReportName              string     `json:"report_name"`
	ReportPeriod            *string    `json:"report_period,omitempty"`
	TotalPatients           *int       `json:"total_patients,omitempty"`
	TotalRevenue            *float64   `json:"total_revenue,omitempty"`
	TotalRevenueINR         *float64   `json:"total_revenue_inr,omitempty"`
	PatientsByCountry       []byte     `json:"patients_by_country,omitempty"`
	PatientsByTreatment     []byte     `json:"patients_by_treatment,omitempty"`
	AveragePackageCost      *float64   `json:"average_package_cost,omitempty"`
	AverageLengthOfStayDays *int       `json:"average_length_of_stay_days,omitempty"`
	SatisfactionScore       *float64   `json:"satisfaction_score,omitempty"`
	TopReferringAgents      []byte     `json:"top_referring_agents,omitempty"`
	TopPackages             []byte     `json:"top_packages,omitempty"`
	GeneratedBy             *uuid.UUID `json:"generated_by,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

// Response wrappers
type MedicalTourismPatientListResponse struct {
	Data []MedicalTourismPatient `json:"data"`
}
type MedicalTourismPackageListResponse struct {
	Data []MedicalTourismPackage `json:"data"`
}
type MedicalTourismVisaListResponse struct {
	Data []MedicalTourismVisa `json:"data"`
}
type MedicalTourismInterpreterListResponse struct {
	Data []MedicalTourismInterpreter `json:"data"`
}
type MedicalTourismTransferListResponse struct {
	Data []MedicalTourismTransfer `json:"data"`
}
type MedicalTourismAccommodationListResponse struct {
	Data []MedicalTourismAccommodation `json:"data"`
}
type MedicalTourismBillingListResponse struct {
	Data []MedicalTourismBilling `json:"data"`
}
type MedicalTourismInsuranceListResponse struct {
	Data []MedicalTourismInsurance `json:"data"`
}
type MedicalTourismFeedbackListResponse struct {
	Data []MedicalTourismFeedback `json:"data"`
}
type MedicalTourismAgentListResponse struct {
	Data []MedicalTourismAgent `json:"data"`
}
type MedicalTourismCaregiverListResponse struct {
	Data []MedicalTourismCaregiver `json:"data"`
}
type MedicalTourismReportListResponse struct {
	Data []MedicalTourismReport `json:"data"`
}
