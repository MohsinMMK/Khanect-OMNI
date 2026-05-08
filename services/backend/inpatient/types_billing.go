package inpatient

import (
	"time"

	"github.com/google/uuid"
)

type InsurancePayer struct {
	ID            uuid.UUID `json:"id"`
	TenantID      uuid.UUID `json:"tenant_id"`
	PayerName     string    `json:"payer_name"`
	PayerCode     string    `json:"payer_code"`
	ContactPhone  *string   `json:"contact_phone,omitempty"`
	ContactEmail  *string   `json:"contact_email,omitempty"`
	APIEndpoint   *string   `json:"api_endpoint,omitempty"`
	Status        string    `json:"status"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type InsurancePlan struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	PayerID        uuid.UUID `json:"payer_id"`
	PlanName       string    `json:"plan_name"`
	PlanCode       string    `json:"plan_code"`
	CoverageRules  []byte    `json:"coverage_rules,omitempty"`
	Exclusions     []string  `json:"exclusions,omitempty"`
	Status         string    `json:"status"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type PreAuthorization struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	PayerID          uuid.UUID  `json:"payer_id"`
	PlanID           uuid.UUID  `json:"plan_id"`
	PreAuthNumber    *string    `json:"pre_auth_number,omitempty"`
	RequestedAmount  float64    `json:"requested_amount"`
	ApprovedAmount   *float64   `json:"approved_amount,omitempty"`
	Status           string     `json:"status"`
	ValidityDate     *time.Time `json:"validity_date,omitempty"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type CashlessClaim struct {
	ID                uuid.UUID  `json:"id"`
	TenantID          uuid.UUID  `json:"tenant_id"`
	PatientID         uuid.UUID  `json:"patient_id"`
	PreAuthID         *uuid.UUID `json:"pre_auth_id,omitempty"`
	ClaimNumber       string     `json:"claim_number"`
	ClaimAmount       float64    `json:"claim_amount"`
	ApprovedAmount    *float64   `json:"approved_amount,omitempty"`
	SettlementAmount  *float64   `json:"settlement_amount,omitempty"`
	Status            string     `json:"status"`
	SubmittedAt       time.Time  `json:"submitted_at"`
	SettledAt         *time.Time `json:"settled_at,omitempty"`
	CreatedAt         time.Time  `json:"created_at"`
	UpdatedAt         time.Time  `json:"updated_at"`
}

type ReimbursementClaim struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	PatientID   uuid.UUID  `json:"patient_id"`
	ClaimNumber string     `json:"claim_number"`
	ClaimAmount float64    `json:"claim_amount"`
	Documents   []byte     `json:"documents,omitempty"`
	Status      string     `json:"status"`
	SubmittedAt time.Time  `json:"submitted_at"`
	PaidAt      *time.Time `json:"paid_at,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type BillingRule struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	RuleName       string     `json:"rule_name"`
	ServiceCode    string     `json:"service_code"`
	ChargeAmount   float64    `json:"charge_amount"`
	AutoCode       *string    `json:"auto_code,omitempty"`
	EffectiveFrom  time.Time  `json:"effective_from"`
	EffectiveTo    *time.Time `json:"effective_to,omitempty"`
	Status         string     `json:"status"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type TaxRate struct {
	ID            uuid.UUID `json:"id"`
	TenantID      uuid.UUID `json:"tenant_id"`
	TaxName       string    `json:"tax_name"`
	TaxCode       string    `json:"tax_code"`
	RatePercent   float64   `json:"rate_percent"`
	ApplicableOn  []string  `json:"applicable_on,omitempty"`
	Status        string    `json:"status"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type RecurringInvoice struct {
	ID               uuid.UUID  `json:"id"`
	TenantID         uuid.UUID  `json:"tenant_id"`
	PatientID        uuid.UUID  `json:"patient_id"`
	ScheduleType     string     `json:"schedule_type"`
	Amount           float64    `json:"amount"`
	NextInvoiceDate  time.Time  `json:"next_invoice_date"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
}

type PaymentTransaction struct {
	ID                    uuid.UUID  `json:"id"`
	TenantID              uuid.UUID  `json:"tenant_id"`
	PatientID             uuid.UUID  `json:"patient_id"`
	InvoiceID             *uuid.UUID `json:"invoice_id,omitempty"`
	Gateway               string     `json:"gateway"`
	GatewayTransactionID  *string    `json:"gateway_transaction_id,omitempty"`
	Amount                float64    `json:"amount"`
	Currency              string     `json:"currency"`
	Status                string     `json:"status"`
	PaymentMethod         *string    `json:"payment_method,omitempty"`
	PaidAt                *time.Time `json:"paid_at,omitempty"`
	CreatedAt             time.Time  `json:"created_at"`
	UpdatedAt             time.Time  `json:"updated_at"`
}

type FinancialReport struct {
	ID           uuid.UUID `json:"id"`
	TenantID     uuid.UUID `json:"tenant_id"`
	ReportType   string    `json:"report_type"`
	PeriodStart  time.Time `json:"period_start"`
	PeriodEnd    time.Time `json:"period_end"`
	ReportData   []byte    `json:"report_data"`
	GeneratedBy  *uuid.UUID `json:"generated_by,omitempty"`
	CreatedAt    time.Time  `json:"created_at"`
}

type CostCenter struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	CenterName    string     `json:"center_name"`
	CenterType    string     `json:"center_type"`
	BudgetAmount  *float64   `json:"budget_amount,omitempty"`
	ActualAmount  float64    `json:"actual_amount"`
	Status        string     `json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type BillingReconciliation struct {
	ID                   uuid.UUID `json:"id"`
	TenantID             uuid.UUID `json:"tenant_id"`
	PayerID              uuid.UUID `json:"payer_id"`
	ReconciliationPeriod string    `json:"reconciliation_period"`
	InternalTotal        float64   `json:"internal_total"`
	TPATotal             float64   `json:"tpa_total"`
	Difference           float64   `json:"difference"`
	Status               string    `json:"status"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

// Response wrappers
type InsurancePayerListResponse struct{ Data []InsurancePayer `json:"data"` }
type InsurancePlanListResponse struct{ Data []InsurancePlan `json:"data"` }
type PreAuthorizationListResponse struct{ Data []PreAuthorization `json:"data"` }
type CashlessClaimListResponse struct{ Data []CashlessClaim `json:"data"` }
type ReimbursementClaimListResponse struct{ Data []ReimbursementClaim `json:"data"` }
type BillingRuleListResponse struct{ Data []BillingRule `json:"data"` }
type TaxRateListResponse struct{ Data []TaxRate `json:"data"` }
type RecurringInvoiceListResponse struct{ Data []RecurringInvoice `json:"data"` }
type PaymentTransactionListResponse struct{ Data []PaymentTransaction `json:"data"` }
type FinancialReportListResponse struct{ Data []FinancialReport `json:"data"` }
type CostCenterListResponse struct{ Data []CostCenter `json:"data"` }
type BillingReconciliationListResponse struct{ Data []BillingReconciliation `json:"data"` }
