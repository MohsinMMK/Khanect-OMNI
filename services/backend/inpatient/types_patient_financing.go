package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type FinancingLender struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	LenderName           string     `json:"lender_name"`
	LenderCode           *string    `json:"lender_code,omitempty"`
	LenderType           *string    `json:"lender_type,omitempty"`
	ContactPerson        *string    `json:"contact_person,omitempty"`
	ContactEmail         *string    `json:"contact_email,omitempty"`
	ContactPhone         *string    `json:"contact_phone,omitempty"`
	Address              *string    `json:"address,omitempty"`
	City                 *string    `json:"city,omitempty"`
	State                *string    `json:"state,omitempty"`
	InterestRateMin      *float64   `json:"interest_rate_min,omitempty"`
	InterestRateMax      *float64   `json:"interest_rate_max,omitempty"`
	ProcessingFeePercent *float64   `json:"processing_fee_percent,omitempty"`
	MaxLoanAmount        *float64   `json:"max_loan_amount,omitempty"`
	MaxTenureMonths      *int       `json:"max_tenure_months,omitempty"`
	MinCreditScore       *int       `json:"min_credit_score,omitempty"`
	AgreementStartDate   *time.Time `json:"agreement_start_date,omitempty"`
	AgreementEndDate     *time.Time `json:"agreement_end_date,omitempty"`
	IsActive             *bool      `json:"is_active,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type FinancingEligibility struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	LenderID             uuid.UUID  `json:"lender_id"`
	EligibilityCheckDate *time.Time `json:"eligibility_check_date,omitempty"`
	CreditScore          *int       `json:"credit_score,omitempty"`
	MonthlyIncome        *float64   `json:"monthly_income,omitempty"`
	ExistingEMIs         *float64   `json:"existing_emis,omitempty"`
	EligibleLoanAmount   *float64   `json:"eligible_loan_amount,omitempty"`
	EligibleTenureMonths *int       `json:"eligible_tenure_months,omitempty"`
	InterestRateOffered  *float64   `json:"interest_rate_offered,omitempty"`
	ProcessingFee        *float64   `json:"processing_fee,omitempty"`
	EligibilityStatus    string     `json:"eligibility_status"`
	RejectionReason      *string    `json:"rejection_reason,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type FinancingLoan struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	LenderID             uuid.UUID  `json:"lender_id"`
	EligibilityID        *uuid.UUID `json:"eligibility_id,omitempty"`
	LoanNumber           string     `json:"loan_number"`
	LoanAmount           float64    `json:"loan_amount"`
	InterestRate         float64    `json:"interest_rate"`
	TenureMonths         int        `json:"tenure_months"`
	EMIAmount            float64    `json:"emi_amount"`
	TotalInterestPayable float64    `json:"total_interest_payable"`
	TotalAmountPayable   float64    `json:"total_amount_payable"`
	ProcessingFee        float64    `json:"processing_fee"`
	InsuranceFee         float64    `json:"insurance_fee"`
	OtherCharges         float64    `json:"other_charges"`
	DisbursementDate     *time.Time `json:"disbursement_date,omitempty"`
	FirstEMIDate         *time.Time `json:"first_emi_date,omitempty"`
	LastEMIDate          *time.Time `json:"last_emi_date,omitempty"`
	Purpose              *string    `json:"purpose,omitempty"`
	TreatmentDetails     *string    `json:"treatment_details,omitempty"`
	LoanStatus           string     `json:"loan_status"`
	RejectionReason      *string    `json:"rejection_reason,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type FinancingRepayment struct {
	ID                 uuid.UUID  `json:"id"`
	TenantID           uuid.UUID  `json:"tenant_id"`
	LoanID             uuid.UUID  `json:"loan_id"`
	EMINumber          int        `json:"emi_number"`
	DueDate            *time.Time `json:"due_date,omitempty"`
	EMIAmount          float64    `json:"emi_amount"`
	PrincipalComponent float64    `json:"principal_component"`
	InterestComponent  float64    `json:"interest_component"`
	PaidAmount         float64    `json:"paid_amount"`
	PaidDate           *time.Time `json:"paid_date,omitempty"`
	PaymentMode        *string    `json:"payment_mode,omitempty"`
	PaymentReference   *string    `json:"payment_reference,omitempty"`
	PenaltyAmount      float64    `json:"penalty_amount"`
	PenaltyReason      *string    `json:"penalty_reason,omitempty"`
	RepaymentStatus    string     `json:"repayment_status"`
	Status             string     `json:"status"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
}

type FinancingCreditBureau struct {
	ID                      uuid.UUID  `json:"id"`
	TenantID                uuid.UUID  `json:"tenant_id"`
	PatientID               uuid.UUID  `json:"patient_id"`
	BureauName              string     `json:"bureau_name"`
	BureauReportID          *string    `json:"bureau_report_id,omitempty"`
	CreditScore             *int       `json:"credit_score,omitempty"`
	TotalAccounts           *int       `json:"total_accounts,omitempty"`
	ActiveAccounts          *int       `json:"active_accounts,omitempty"`
	ClosedAccounts          *int       `json:"closed_accounts,omitempty"`
	OverdueAccounts         *int       `json:"overdue_accounts,omitempty"`
	TotalCreditLimit        *float64   `json:"total_credit_limit,omitempty"`
	TotalBalance            *float64   `json:"total_balance,omitempty"`
	TotalMonthlyObligations *float64   `json:"total_monthly_obligations,omitempty"`
	RecentEnquiries         *int       `json:"recent_enquiries,omitempty"`
	ReportDate              *time.Time `json:"report_date,omitempty"`
	ReportValidUntil        *time.Time `json:"report_valid_until,omitempty"`
	ReportFileURL           *string    `json:"report_file_url,omitempty"`
	Status                  string     `json:"status"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}

type FinancingEMICalculation struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	LenderID             *uuid.UUID `json:"lender_id,omitempty"`
	LoanAmount           float64    `json:"loan_amount"`
	InterestRate         float64    `json:"interest_rate"`
	TenureMonths         int        `json:"tenure_months"`
	CalculatedEMI        float64    `json:"calculated_emi"`
	TotalInterest        float64    `json:"total_interest"`
	TotalPayment         float64    `json:"total_payment"`
	ProcessingFee        float64    `json:"processing_fee"`
	AmortizationSchedule []byte     `json:"amortization_schedule,omitempty"`
	CalculationDate      *time.Time `json:"calculation_date,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type FinancingApplication struct {
	ID                   uuid.UUID  `json:"id"`
	TenantID             uuid.UUID  `json:"tenant_id"`
	PatientID            uuid.UUID  `json:"patient_id"`
	LenderID             uuid.UUID  `json:"lender_id"`
	ApplicationNumber    string     `json:"application_number"`
	RequestedAmount      float64    `json:"requested_amount"`
	RequestedTenure      *int       `json:"requested_tenure,omitempty"`
	Purpose              *string    `json:"purpose,omitempty"`
	MonthlyIncome        *float64   `json:"monthly_income,omitempty"`
	EmploymentType       *string    `json:"employment_type,omitempty"`
	EmployerName         *string    `json:"employer_name,omitempty"`
	DocumentsSubmitted   *string    `json:"documents_submitted,omitempty"`
	ApplicationStatus    string     `json:"application_status"`
	ApprovedAmount       float64    `json:"approved_amount"`
	ApprovedTenure       *int       `json:"approved_tenure,omitempty"`
	ApprovedInterestRate *float64   `json:"approved_interest_rate,omitempty"`
	RejectionReason      *string    `json:"rejection_reason,omitempty"`
	SubmittedDate        *time.Time `json:"submitted_date,omitempty"`
	ApprovedDate         *time.Time `json:"approved_date,omitempty"`
	Status               string     `json:"status"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}

type FinancingGuarantor struct {
	ID                 uuid.UUID `json:"id"`
	TenantID           uuid.UUID `json:"tenant_id"`
	LoanID             uuid.UUID `json:"loan_id"`
	GuarantorName      string    `json:"guarantor_name"`
	Relationship       *string   `json:"relationship,omitempty"`
	ContactPhone       *string   `json:"contact_phone,omitempty"`
	ContactEmail       *string   `json:"contact_email,omitempty"`
	Address            *string   `json:"address,omitempty"`
	MonthlyIncome      *float64  `json:"monthly_income,omitempty"`
	EmploymentType     *string   `json:"employment_type,omitempty"`
	EmployerName       *string   `json:"employer_name,omitempty"`
	CreditScore        *int      `json:"credit_score,omitempty"`
	DocumentsSubmitted *string   `json:"documents_submitted,omitempty"`
	GuarantorStatus    string    `json:"guarantor_status"`
	Status             string    `json:"status"`
	CreatedAt          time.Time `json:"created_at"`
	UpdatedAt          time.Time `json:"updated_at"`
}

type FinancingCollateral struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	LoanID                uuid.UUID  `json:"loan_id"`
	CollateralType        string     `json:"collateral_type"`
	Description           *string    `json:"description,omitempty"`
	EstimatedValue        *float64   `json:"estimated_value,omitempty"`
	ValuationDate         *time.Time `json:"valuation_date,omitempty"`
	ValuationReportURL    *string    `json:"valuation_report_url,omitempty"`
	InsurancePolicyNumber *string    `json:"insurance_policy_number,omitempty"`
	InsuranceAmount       *float64   `json:"insurance_amount,omitempty"`
	CollateralStatus      string     `json:"collateral_status"`
	Status                string     `json:"status"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type FinancingNPATracking struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	LoanID            uuid.UUID  `json:"loan_id"`
	DaysPastDue       int        `json:"days_past_due"`
	OverdueAmount     float64    `json:"overdue_amount"`
	OverdueEMICount   int        `json:"overdue_emi_count"`
	LastPaymentDate   *time.Time `json:"last_payment_date,omitempty"`
	RecoveryAttempts  int        `json:"recovery_attempts"`
	RecoveryStatus    string     `json:"recovery_status"`
	LegalNoticeDate   *time.Time `json:"legal_notice_date,omitempty"`
	LegalNoticeSent   *bool      `json:"legal_notice_sent,omitempty"`
	SettlementOffered *bool      `json:"settlement_offered,omitempty"`
	SettlementAmount  *float64   `json:"settlement_amount,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type FinancingSettlementOffer struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	LoanID           uuid.UUID  `json:"loan_id"`
	OfferDate        *time.Time `json:"offer_date,omitempty"`
	OriginalAmount   float64    `json:"original_amount"`
	SettlementAmount float64    `json:"settlement_amount"`
	DiscountAmount   float64    `json:"discount_amount"`
	DiscountPercent  *float64   `json:"discount_percent,omitempty"`
	PaymentDeadline  *time.Time `json:"payment_deadline,omitempty"`
	OfferStatus      string     `json:"offer_status"`
	AcceptedDate     *time.Time `json:"accepted_date,omitempty"`
	SettledDate      *time.Time `json:"settled_date,omitempty"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type FinancingReport struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	ReportName        string     `json:"report_name"`
	ReportPeriod      *string    `json:"report_period,omitempty"`
	ReportType        *string    `json:"report_type,omitempty"`
	TotalLoans        int        `json:"total_loans"`
	TotalDisbursed    float64    `json:"total_disbursed"`
	TotalOutstanding  float64    `json:"total_outstanding"`
	TotalRepayments   float64    `json:"total_repayments"`
	OverdueAmount     float64    `json:"overdue_amount"`
	NPACount          int        `json:"npa_count"`
	NPAAmount         float64    `json:"npa_amount"`
	AverageLoanAmount *float64   `json:"average_loan_amount,omitempty"`
	AverageTenure     *float64   `json:"average_tenure,omitempty"`
	GeneratedBy       *uuid.UUID `json:"generated_by,omitempty"`
	Status            string     `json:"status"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

// Response wrappers
type FinancingLenderListResponse struct {
	Data []FinancingLender `json:"data"`
}
type FinancingEligibilityListResponse struct {
	Data []FinancingEligibility `json:"data"`
}
type FinancingLoanListResponse struct {
	Data []FinancingLoan `json:"data"`
}
type FinancingRepaymentListResponse struct {
	Data []FinancingRepayment `json:"data"`
}
type FinancingCreditBureauListResponse struct {
	Data []FinancingCreditBureau `json:"data"`
}
type FinancingEMICalculationListResponse struct {
	Data []FinancingEMICalculation `json:"data"`
}
type FinancingApplicationListResponse struct {
	Data []FinancingApplication `json:"data"`
}
type FinancingGuarantorListResponse struct {
	Data []FinancingGuarantor `json:"data"`
}
type FinancingCollateralListResponse struct {
	Data []FinancingCollateral `json:"data"`
}
type FinancingNPATrackingListResponse struct {
	Data []FinancingNPATracking `json:"data"`
}
type FinancingSettlementOfferListResponse struct {
	Data []FinancingSettlementOffer `json:"data"`
}
type FinancingReportListResponse struct {
	Data []FinancingReport `json:"data"`
}
