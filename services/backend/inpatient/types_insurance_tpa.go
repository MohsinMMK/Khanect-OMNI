package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type InsuranceTPAMaster struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	TPAName            string     `json:"tpa_name"`
	TPACode            *string    `json:"tpa_code,omitempty"`
	LicenseNumber      *string    `json:"license_number,omitempty"`
	Address            *string    `json:"address,omitempty"`
	City               *string    `json:"city,omitempty"`
	State              *string    `json:"state,omitempty"`
	Pincode            *string    `json:"pincode,omitempty"`
	ContactPerson      *string    `json:"contact_person,omitempty"`
	ContactEmail       *string    `json:"contact_email,omitempty"`
	ContactPhone       *string    `json:"contact_phone,omitempty"`
	AgreementStartDate *time.Time `json:"agreement_start_date,omitempty"`
	AgreementEndDate   *time.Time `json:"agreement_end_date,omitempty"`
	CommissionRate     *float64   `json:"commission_rate,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type InsuranceTPAClaim struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	TPAID              uuid.UUID  `json:"tpa_id"`
	PatientID          uuid.UUID  `json:"patient_id"`
	ClaimNumber        string     `json:"claim_number"`
	PolicyNumber       *string    `json:"policy_number,omitempty"`
	ClaimType          string     `json:"claim_type"`
	ClaimAmount        float64    `json:"claim_amount"`
	ApprovedAmount     float64    `json:"approved_amount"`
	PaidAmount         float64    `json:"paid_amount"`
	DeductibleAmount   float64    `json:"deductible_amount"`
	CoPayAmount        float64    `json:"co_pay_amount"`
	AdmissionDate      *time.Time `json:"admission_date,omitempty"`
	DischargeDate      *time.Time `json:"discharge_date,omitempty"`
	Diagnosis          *string    `json:"diagnosis,omitempty"`
	TreatmentDetails   *string    `json:"treatment_details,omitempty"`
	DocumentsSubmitted *string    `json:"documents_submitted,omitempty"`
	ClaimStatus        string     `json:"claim_status"`
	RejectionReason    *string    `json:"rejection_reason,omitempty"`
	SubmittedDate      *time.Time `json:"submitted_date,omitempty"`
	ApprovedDate       *time.Time `json:"approved_date,omitempty"`
	SettledDate        *time.Time `json:"settled_date,omitempty"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type InsuranceTPAPreauth struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	TPAID             uuid.UUID  `json:"tpa_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	PreauthNumber     string     `json:"preauth_number"`
	PolicyNumber      *string    `json:"policy_number,omitempty"`
	RequestedAmount   float64    `json:"requested_amount"`
	ApprovedAmount    float64    `json:"approved_amount"`
	TreatmentType     *string    `json:"treatment_type,omitempty"`
	EstimatedDays     *int       `json:"estimated_days,omitempty"`
	DoctorName        *string    `json:"doctor_name,omitempty"`
	DoctorRemarks     *string    `json:"doctor_remarks,omitempty"`
	DocumentsAttached *string    `json:"documents_attached,omitempty"`
	PreauthStatus     string     `json:"preauth_status"`
	RejectionReason   *string    `json:"rejection_reason,omitempty"`
	RequestedDate     *time.Time `json:"requested_date,omitempty"`
	ApprovedDate      *time.Time `json:"approved_date,omitempty"`
	ValidityEndDate   *time.Time `json:"validity_end_date,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type InsuranceTPACashless struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	TPAID             uuid.UUID  `json:"tpa_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	HospitalID        *uuid.UUID `json:"hospital_id,omitempty"`
	CardNumber        *string    `json:"card_number,omitempty"`
	PolicyNumber      *string    `json:"policy_number,omitempty"`
	EmpID             *string    `json:"emp_id,omitempty"`
	AdmissionDate     *time.Time `json:"admission_date,omitempty"`
	EstimatedAmount   float64    `json:"estimated_amount"`
	ApprovedAmount    float64    `json:"approved_amount"`
	DischargeApproved *bool      `json:"discharge_approved,omitempty"`
	FinalBillAmount   float64    `json:"final_bill_amount"`
	SettledAmount     float64    `json:"settled_amount"`
	CashlessStatus    string     `json:"cashless_status"`
	RejectionReason   *string    `json:"rejection_reason,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type InsuranceTPADenial struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	TPAID          uuid.UUID  `json:"tpa_id"`
	ClaimID        *uuid.UUID `json:"claim_id,omitempty"`
	PreauthID      *uuid.UUID `json:"preauth_id,omitempty"`
	DenialCode     *string    `json:"denial_code,omitempty"`
	DenialReason   string     `json:"denial_reason"`
	DenialCategory *string    `json:"denial_category,omitempty"`
	RemedyAction   *string    `json:"remedy_action,omitempty"`
	AppealFiled    *bool      `json:"appeal_filed,omitempty"`
	AppealDate     *time.Time `json:"appeal_date,omitempty"`
	AppealOutcome  *string    `json:"appeal_outcome,omitempty"`
	FinalStatus    string     `json:"final_status"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type InsuranceTPASettlement struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	TPAID                uuid.UUID  `json:"tpa_id"`
	ClaimID              uuid.UUID  `json:"claim_id"`
	SettlementNumber     *string    `json:"settlement_number,omitempty"`
	BilledAmount         float64    `json:"billed_amount"`
	ApprovedAmount       float64    `json:"approved_amount"`
	TDSAmount            float64    `json:"tds_amount"`
	NetPayable           float64    `json:"net_payable"`
	PaidAmount           float64    `json:"paid_amount"`
	PaymentDate          *time.Time `json:"payment_date,omitempty"`
	PaymentMode          *string    `json:"payment_mode,omitempty"`
	PaymentReference     *string    `json:"payment_reference,omitempty"`
	UTRNumber            *string    `json:"utr_number,omitempty"`
	ReconciliationStatus string     `json:"reconciliation_status"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type InsuranceTPAPolicy struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	TPAID                   uuid.UUID  `json:"tpa_id"`
	PolicyNumber            string     `json:"policy_number"`
	PolicyHolderName        *string    `json:"policy_holder_name,omitempty"`
	PolicyType              *string    `json:"policy_type,omitempty"`
	SumInsured              float64    `json:"sum_insured"`
	PremiumAmount           float64    `json:"premium_amount"`
	PolicyStartDate         *time.Time `json:"policy_start_date,omitempty"`
	PolicyEndDate           *time.Time `json:"policy_end_date,omitempty"`
	WaitingPeriodDays       *int       `json:"waiting_period_days,omitempty"`
	PreExistingDiseaseCover *bool      `json:"pre_existing_disease_cover,omitempty"`
	MaternityCover          *bool      `json:"maternity_cover,omitempty"`
	DayCareCover            *bool      `json:"day_care_cover,omitempty"`
	OPDCover                *bool      `json:"opd_cover,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type InsuranceTPANetworkHospital struct {
	ID                   uuid.UUID `json:"id"`
	TenantID             uuid.UUID `json:"tenant_id"`
	TPAID                uuid.UUID `json:"tpa_id"`
	HospitalName         string    `json:"hospital_name"`
	HospitalCode         *string   `json:"hospital_code,omitempty"`
	Address              *string   `json:"address,omitempty"`
	City                 *string   `json:"city,omitempty"`
	State                *string   `json:"state,omitempty"`
	ContactPerson        *string   `json:"contact_person,omitempty"`
	ContactPhone         *string   `json:"contact_phone,omitempty"`
	ContactEmail         *string   `json:"contact_email,omitempty"`
	AgreementType        *string   `json:"agreement_type,omitempty"`
	AgreedTariffCategory *string   `json:"agreed_tariff_category,omitempty"`
	DiscountPercentage   *float64  `json:"discount_percentage,omitempty"`
	IsActive             *bool     `json:"is_active,omitempty"`
	Status               string    `json:"status"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

type InsuranceTPAGrievance struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	TPAID              uuid.UUID  `json:"tpa_id"`
	PatientID          *uuid.UUID `json:"patient_id,omitempty"`
	ClaimID            *uuid.UUID `json:"claim_id,omitempty"`
	GrievanceNumber    string     `json:"grievance_number"`
	GrievanceType      *string    `json:"grievance_type,omitempty"`
	Description        string     `json:"description"`
	ExpectedResolution *string    `json:"expected_resolution,omitempty"`
	AssignedTo         *string    `json:"assigned_to,omitempty"`
	Resolution         *string    `json:"resolution,omitempty"`
	ResolutionDate     *time.Time `json:"resolution_date,omitempty"`
	EscalationLevel    int        `json:"escalation_level"`
	GrievanceStatus    string     `json:"grievance_status"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type InsuranceTPAReconciliation struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	TPAID                uuid.UUID  `json:"tpa_id"`
	ReconciliationPeriod *string    `json:"reconciliation_period,omitempty"`
	TotalClaims          int        `json:"total_claims"`
	TotalBilled          float64    `json:"total_billed"`
	TotalApproved        float64    `json:"total_approved"`
	TotalPaid            float64    `json:"total_paid"`
	DifferenceAmount     float64    `json:"difference_amount"`
	MatchedCount         int        `json:"matched_count"`
	MismatchCount        int        `json:"mismatch_count"`
	ReconciliationNotes  *string    `json:"reconciliation_notes,omitempty"`
	FinalizedBy          *uuid.UUID `json:"finalized_by,omitempty"`
	FinalizedDate        *time.Time `json:"finalized_date,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type InsuranceTPADocument struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	TPAID              uuid.UUID  `json:"tpa_id"`
	ClaimID            *uuid.UUID `json:"claim_id,omitempty"`
	DocumentType       string     `json:"document_type"`
	DocumentName       *string    `json:"document_name,omitempty"`
	FileURL            *string    `json:"file_url,omitempty"`
	UploadedBy         *uuid.UUID `json:"uploaded_by,omitempty"`
	UploadedDate       *time.Time `json:"uploaded_date,omitempty"`
	VerificationStatus string     `json:"verification_status"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type InsuranceTPAReport struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	TPAID          uuid.UUID  `json:"tpa_id"`
	ReportName     string     `json:"report_name"`
	ReportPeriod   *string    `json:"report_period,omitempty"`
	ReportType     *string    `json:"report_type,omitempty"`
	TotalClaims    int        `json:"total_claims"`
	ApprovedClaims int        `json:"approved_claims"`
	RejectedClaims int        `json:"rejected_claims"`
	PendingClaims  int        `json:"pending_claims"`
	TotalBilled    float64    `json:"total_billed"`
	TotalSettled   float64    `json:"total_settled"`
	AverageTATDays *float64   `json:"average_tat_days,omitempty"`
	ClaimRatio     *float64   `json:"claim_ratio,omitempty"`
	GeneratedBy    *uuid.UUID `json:"generated_by,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

// Response wrappers
type InsuranceTPAMasterListResponse struct {
	Data []InsuranceTPAMaster `json:"data"`
}
type InsuranceTPAClaimListResponse struct {
	Data []InsuranceTPAClaim `json:"data"`
}
type InsuranceTPAPreauthListResponse struct {
	Data []InsuranceTPAPreauth `json:"data"`
}
type InsuranceTPACashlessListResponse struct {
	Data []InsuranceTPACashless `json:"data"`
}
type InsuranceTPADenialListResponse struct {
	Data []InsuranceTPADenial `json:"data"`
}
type InsuranceTPASettlementListResponse struct {
	Data []InsuranceTPASettlement `json:"data"`
}
type InsuranceTPAPolicyListResponse struct {
	Data []InsuranceTPAPolicy `json:"data"`
}
type InsuranceTPANetworkHospitalListResponse struct {
	Data []InsuranceTPANetworkHospital `json:"data"`
}
type InsuranceTPAGrievanceListResponse struct {
	Data []InsuranceTPAGrievance `json:"data"`
}
type InsuranceTPAReconciliationListResponse struct {
	Data []InsuranceTPAReconciliation `json:"data"`
}
type InsuranceTPADocumentListResponse struct {
	Data []InsuranceTPADocument `json:"data"`
}
type InsuranceTPAReportListResponse struct {
	Data []InsuranceTPAReport `json:"data"`
}
