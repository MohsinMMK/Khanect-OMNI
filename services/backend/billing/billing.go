// Package billing provides the billing domain service with invoices, payments, and insurance claims.
package billing

import (
	"fmt"
	"math"
	"time"

	"github.com/google/uuid"
)

// ---- Invoice Status ----

type InvoiceStatus string

const (
	InvoiceStatusDraft     InvoiceStatus = "draft"
	InvoiceStatusSent      InvoiceStatus = "sent"
	InvoiceStatusPartial   InvoiceStatus = "partial"
	InvoiceStatusPaid      InvoiceStatus = "paid"
	InvoiceStatusOverdue   InvoiceStatus = "overdue"
	InvoiceStatusCancelled InvoiceStatus = "cancelled"
	InvoiceStatusRefunded  InvoiceStatus = "refunded"
)

var validInvoiceTransitions = map[InvoiceStatus][]InvoiceStatus{
	InvoiceStatusDraft:     {InvoiceStatusSent, InvoiceStatusCancelled},
	InvoiceStatusSent:      {InvoiceStatusPartial, InvoiceStatusPaid, InvoiceStatusOverdue, InvoiceStatusCancelled},
	InvoiceStatusPartial:   {InvoiceStatusPaid, InvoiceStatusOverdue, InvoiceStatusCancelled},
	InvoiceStatusPaid:      {InvoiceStatusRefunded},
	InvoiceStatusOverdue:   {InvoiceStatusPartial, InvoiceStatusPaid, InvoiceStatusCancelled},
	InvoiceStatusCancelled: {},
	InvoiceStatusRefunded:  {},
}

func IsValidInvoiceStatus(s string) bool {
	switch InvoiceStatus(s) {
	case InvoiceStatusDraft, InvoiceStatusSent, InvoiceStatusPartial,
		InvoiceStatusPaid, InvoiceStatusOverdue, InvoiceStatusCancelled, InvoiceStatusRefunded:
		return true
	}
	return false
}

func IsValidInvoiceTransition(from, to InvoiceStatus) bool {
	allowed, ok := validInvoiceTransitions[from]
	if !ok {
		return false
	}
	for _, s := range allowed {
		if s == to {
			return true
		}
	}
	return false
}

// ---- Payment Status ----

type PaymentStatus string

const (
	PaymentStatusPending   PaymentStatus = "pending"
	PaymentStatusCompleted PaymentStatus = "completed"
	PaymentStatusFailed    PaymentStatus = "failed"
	PaymentStatusRefunded  PaymentStatus = "refunded"
)

func IsValidPaymentStatus(s string) bool {
	switch PaymentStatus(s) {
	case PaymentStatusPending, PaymentStatusCompleted, PaymentStatusFailed, PaymentStatusRefunded:
		return true
	}
	return false
}

// ---- Payment Method ----

type PaymentMethod string

const (
	PaymentMethodCash         PaymentMethod = "cash"
	PaymentMethodCard         PaymentMethod = "card"
	PaymentMethodUPI          PaymentMethod = "upi"
	PaymentMethodBankTransfer PaymentMethod = "bank_transfer"
	PaymentMethodInsurance    PaymentMethod = "insurance"
	PaymentMethodWallet       PaymentMethod = "wallet"
	PaymentMethodOther        PaymentMethod = "other"
)

func IsValidPaymentMethod(s string) bool {
	switch PaymentMethod(s) {
	case PaymentMethodCash, PaymentMethodCard, PaymentMethodUPI,
		PaymentMethodBankTransfer, PaymentMethodInsurance, PaymentMethodWallet, PaymentMethodOther:
		return true
	}
	return false
}

// ---- Claim Status ----

type ClaimStatus string

const (
	ClaimStatusDraft       ClaimStatus = "draft"
	ClaimStatusSubmitted   ClaimStatus = "submitted"
	ClaimStatusPending     ClaimStatus = "pending"
	ClaimStatusApproved    ClaimStatus = "approved"
	ClaimStatusRejected    ClaimStatus = "rejected"
	ClaimStatusResubmitted ClaimStatus = "resubmitted"
	ClaimStatusClosed      ClaimStatus = "closed"
)

var validClaimTransitions = map[ClaimStatus][]ClaimStatus{
	ClaimStatusDraft:       {ClaimStatusSubmitted},
	ClaimStatusSubmitted:   {ClaimStatusPending, ClaimStatusApproved, ClaimStatusRejected},
	ClaimStatusPending:     {ClaimStatusApproved, ClaimStatusRejected},
	ClaimStatusApproved:    {ClaimStatusClosed},
	ClaimStatusRejected:    {ClaimStatusResubmitted, ClaimStatusClosed},
	ClaimStatusResubmitted: {ClaimStatusPending, ClaimStatusApproved, ClaimStatusRejected},
	ClaimStatusClosed:      {},
}

func IsValidClaimStatus(s string) bool {
	switch ClaimStatus(s) {
	case ClaimStatusDraft, ClaimStatusSubmitted, ClaimStatusPending,
		ClaimStatusApproved, ClaimStatusRejected, ClaimStatusResubmitted, ClaimStatusClosed:
		return true
	}
	return false
}

func IsValidClaimTransition(from, to ClaimStatus) bool {
	allowed, ok := validClaimTransitions[from]
	if !ok {
		return false
	}
	for _, s := range allowed {
		if s == to {
			return true
		}
	}
	return false
}

// ---- Domain Models ----

// Invoice represents a billing invoice.
type Invoice struct {
	ID             uuid.UUID     `json:"id"`
	TenantID       uuid.UUID     `json:"tenant_id"`
	InvoiceNumber  string        `json:"invoice_number"`
	PatientID      uuid.UUID     `json:"patient_id"`
	InvoiceDate    string        `json:"invoice_date"`
	DueDate        string        `json:"due_date"`
	Subtotal       int64         `json:"subtotal"`        // paisa (1/100 INR)
	TaxAmount      int64         `json:"tax_amount"`      // paisa
	DiscountAmount int64         `json:"discount_amount"` // paisa
	TotalAmount    int64         `json:"total_amount"`    // paisa
	AmountPaid     int64         `json:"amount_paid"`     // paisa
	BalanceDue     int64         `json:"balance_due"`     // paisa
	Status         InvoiceStatus `json:"status"`
	Currency       string        `json:"currency"`
	Notes          *string       `json:"notes,omitempty"`
	CreatedAt      time.Time     `json:"created_at"`
	UpdatedAt      time.Time     `json:"updated_at"`
	CreatedBy      uuid.UUID     `json:"created_by"`
	UpdatedBy      uuid.UUID     `json:"updated_by"`
}

// GetTenantID returns the tenant ID for tenant scoping.
func (inv *Invoice) GetTenantID() string { return inv.TenantID.String() }

// SetTenantID sets the tenant ID.
func (inv *Invoice) SetTenantID(tenantID string) { inv.TenantID = uuid.MustParse(tenantID) }

// Validate validates invoice data.
func (inv *Invoice) Validate() error {
	if inv.PatientID == uuid.Nil {
		return fmt.Errorf("patient_id is required")
	}
	if inv.InvoiceDate == "" {
		return fmt.Errorf("invoice_date is required")
	}
	if inv.DueDate == "" {
		return fmt.Errorf("due_date is required")
	}
	if !IsValidInvoiceStatus(string(inv.Status)) {
		return fmt.Errorf("invalid invoice status: %s", inv.Status)
	}
	if inv.TotalAmount < 0 {
		return fmt.Errorf("total_amount cannot be negative")
	}
	return nil
}

// InvoiceItem represents a line item on an invoice.
type InvoiceItem struct {
	ID             string `json:"id"`
	InvoiceID      string `json:"invoice_id"`
	TenantID       string `json:"tenant_id"`
	Description    string `json:"description"`
	Quantity       int64  `json:"quantity"`        // fixed-point: quantity * 100
	UnitPrice      int64  `json:"unit_price"`      // paisa
	TaxPercent     int64  `json:"tax_percent"`     // basis points (18% = 1800)
	TaxAmount      int64  `json:"tax_amount"`      // paisa
	DiscountAmount int64  `json:"discount_amount"` // paisa
	Total          int64  `json:"total"`           // paisa
}

// ComputeItemTotals calculates tax and total for a line item.
// All amounts are in paisa (integer cents) to avoid floating-point rounding.
func (item *InvoiceItem) ComputeItemTotals() {
	lineSubtotal := item.Quantity * item.UnitPrice / 100 // quantity is *100
	lineSubtotal -= item.DiscountAmount
	if lineSubtotal < 0 {
		lineSubtotal = 0
	}
	item.TaxAmount = lineSubtotal * item.TaxPercent / 10000 // basis points
	item.Total = lineSubtotal + item.TaxAmount
}

// ComputeInvoiceTotals recalculates invoice totals from items.
func ComputeInvoiceTotals(inv *Invoice, items []InvoiceItem) {
	var subtotal, tax int64
	for i := range items {
		items[i].ComputeItemTotals()
		lineSubtotal := items[i].Quantity * items[i].UnitPrice / 100
		subtotal += lineSubtotal
		tax += items[i].TaxAmount
	}
	inv.Subtotal = subtotal
	inv.TaxAmount = tax
	inv.TotalAmount = subtotal - inv.DiscountAmount + tax
	if inv.TotalAmount < 0 {
		inv.TotalAmount = 0
	}
	inv.BalanceDue = inv.TotalAmount - inv.AmountPaid
}

// Payment represents a payment against an invoice.
type Payment struct {
	ID            uuid.UUID     `json:"id"`
	TenantID      uuid.UUID     `json:"tenant_id"`
	InvoiceID     uuid.UUID     `json:"invoice_id"`
	PatientID     uuid.UUID     `json:"patient_id"`
	Amount        int64         `json:"amount"` // paisa
	Method        PaymentMethod `json:"method"`
	TransactionID *string       `json:"transaction_id,omitempty"`
	PaymentDate   string        `json:"payment_date"`
	Status        PaymentStatus `json:"status"`
	RefundAmount  int64         `json:"refund_amount"` // paisa
	RefundReason  *string       `json:"refund_reason,omitempty"`
	Notes         *string       `json:"notes,omitempty"`
	CreatedAt     time.Time     `json:"created_at"`
	CreatedBy     uuid.UUID     `json:"created_by"`
}

// GetTenantID returns the tenant ID for tenant scoping.
func (p *Payment) GetTenantID() string { return p.TenantID.String() }

// Validate validates payment data.
func (p *Payment) Validate() error {
	if p.InvoiceID == uuid.Nil {
		return fmt.Errorf("invoice_id is required")
	}
	if p.Amount <= 0 {
		return fmt.Errorf("amount must be positive")
	}
	if !IsValidPaymentMethod(string(p.Method)) {
		return fmt.Errorf("invalid payment method: %s", p.Method)
	}
	if p.PaymentDate == "" {
		return fmt.Errorf("payment_date is required")
	}
	return nil
}

// InsuranceClaim represents an insurance claim.
type InsuranceClaim struct {
	ID                uuid.UUID   `json:"id"`
	TenantID          uuid.UUID   `json:"tenant_id"`
	ClaimNumber       string      `json:"claim_number"`
	PatientID         uuid.UUID   `json:"patient_id"`
	InsurancePolicyID string      `json:"insurance_policy_id"`
	InsuranceProvider *string     `json:"insurance_provider,omitempty"`
	ClaimAmount       int64       `json:"claim_amount"`    // paisa
	ApprovedAmount    int64       `json:"approved_amount"` // paisa
	Status            ClaimStatus `json:"status"`
	SubmissionDate    string      `json:"submission_date"`
	ApprovalDate      *string     `json:"approval_date,omitempty"`
	RejectionReason   *string     `json:"rejection_reason,omitempty"`
	ResubmissionCount int         `json:"resubmission_count"`
	Notes             *string     `json:"notes,omitempty"`
	InvoiceIDs        []string    `json:"invoice_ids,omitempty"`
	CreatedAt         time.Time   `json:"created_at"`
	UpdatedAt         time.Time   `json:"updated_at"`
	CreatedBy         uuid.UUID   `json:"created_by"`
	UpdatedBy         uuid.UUID   `json:"updated_by"`
}

// GetTenantID returns the tenant ID for tenant scoping.
func (c *InsuranceClaim) GetTenantID() string { return c.TenantID.String() }

// Validate validates insurance claim data.
func (c *InsuranceClaim) Validate() error {
	if c.PatientID == uuid.Nil {
		return fmt.Errorf("patient_id is required")
	}
	if c.InsurancePolicyID == "" {
		return fmt.Errorf("insurance_policy_id is required")
	}
	if c.ClaimAmount <= 0 {
		return fmt.Errorf("claim_amount must be positive")
	}
	if !IsValidClaimStatus(string(c.Status)) {
		return fmt.Errorf("invalid claim status: %s", c.Status)
	}
	return nil
}

// ---- GST Calculation ----

// GSTRate represents a GST tax slab.
type GSTRate struct {
	CGST float64 // Central GST (%)
	SGST float64 // State GST (%)
	IGST float64 // Inter-state GST (%)
}

// Standard Indian healthcare GST rates.
var (
	GSTExempt = GSTRate{CGST: 0, SGST: 0, IGST: 0}     // Healthcare services
	GST5      = GSTRate{CGST: 2.5, SGST: 2.5, IGST: 5} // Pharma
	GST12     = GSTRate{CGST: 6, SGST: 6, IGST: 12}    // Medical devices
	GST18     = GSTRate{CGST: 9, SGST: 9, IGST: 18}    // General services
)

// CalculateGST computes GST on an amount (paisa) at a given rate.
// Returns (cgst, sgst, total) all in paisa. For inter-state, use IGST variant.
func CalculateGST(amountPaisa int64, rate GSTRate, interState bool) (cgst, sgst, igst, total int64) {
	if interState {
		igst = int64(math.Round(float64(amountPaisa) * rate.IGST / 100))
		return 0, 0, igst, igst
	}
	cgst = int64(math.Round(float64(amountPaisa) * rate.CGST / 100))
	sgst = int64(math.Round(float64(amountPaisa) * rate.SGST / 100))
	return cgst, sgst, 0, cgst + sgst
}

// ---- Ledger Types ----

type LedgerEntryType string

const (
	LedgerEntryTypePayment LedgerEntryType = "payment"
	LedgerEntryTypeRefund  LedgerEntryType = "refund"
)

type LedgerEntry struct {
	ID             uuid.UUID       `json:"id"`
	Type           LedgerEntryType `json:"type"`
	Amount         int64           `json:"amount"` // paisa
	Method         PaymentMethod   `json:"method"`
	InvoiceID      uuid.UUID       `json:"invoice_id"`
	PatientID      uuid.UUID       `json:"patient_id"`
	CreatedBy      uuid.UUID       `json:"created_by"`
	CreatedAt      time.Time       `json:"created_at"`
	Notes          *string         `json:"notes,omitempty"`
	RunningBalance int64           `json:"running_balance"` // paisa
}

type PaymentLedgerCriteria struct {
	Page  int `json:"page"`
	Limit int `json:"limit"`
}

type PaymentLedgerResponse struct {
	Data       []LedgerEntry `json:"data"`
	Total      int           `json:"total"`
	Page       int           `json:"page"`
	Limit      int           `json:"limit"`
	TotalPages int           `json:"total_pages"`
}

// ---- Amount Conversion Helpers ----

// RupeesToPaisa converts a float64 INR amount to integer paisa.
func RupeesToPaisa(rupees float64) int64 {
	return int64(math.Round(rupees * 100))
}

// PaisaToRupees converts paisa to INR float for display.
func PaisaToRupees(paisa int64) float64 {
	return float64(paisa) / 100
}

// ---- Request/Response Types ----

type CreateInvoiceRequest struct {
	PatientID      string                     `json:"patient_id"`
	InvoiceDate    string                     `json:"invoice_date"`
	DueDate        string                     `json:"due_date"`
	Items          []CreateInvoiceItemRequest `json:"items"`
	Currency       *string                    `json:"currency,omitempty"`
	Notes          *string                    `json:"notes,omitempty"`
	DiscountAmount *float64                   `json:"discount_amount,omitempty"`
}

type CreateInvoiceItemRequest struct {
	Description    string   `json:"description"`
	Quantity       float64  `json:"quantity"`
	UnitPrice      float64  `json:"unit_price"`
	TaxPercent     *float64 `json:"tax_percent,omitempty"`
	DiscountAmount *float64 `json:"discount_amount,omitempty"`
}

type UpdateInvoiceRequest struct {
	InvoiceDate    *string                    `json:"invoice_date,omitempty"`
	DueDate        *string                    `json:"due_date,omitempty"`
	Items          []CreateInvoiceItemRequest `json:"items,omitempty"`
	Notes          *string                    `json:"notes,omitempty"`
	DiscountAmount *float64                   `json:"discount_amount,omitempty"`
}

type CancelInvoiceRequest struct {
	Reason string `json:"reason,omitempty"`
}

type SendInvoiceRequest struct {
	SendMethod     *string `json:"send_method,omitempty"`
	RecipientEmail *string `json:"recipient_email,omitempty"`
}

type CreatePaymentRequest struct {
	InvoiceID     string  `json:"invoice_id"`
	Amount        float64 `json:"amount"`
	Method        string  `json:"method"`
	TransactionID *string `json:"transaction_id,omitempty"`
	PaymentDate   string  `json:"payment_date"`
	Notes         *string `json:"notes,omitempty"`
}

type RefundRequest struct {
	Amount       float64 `json:"amount"`
	Reason       string  `json:"reason"`
	RefundMethod *string `json:"refund_method,omitempty"`
}

type CreateInsuranceClaimRequest struct {
	PatientID         string   `json:"patient_id"`
	InsurancePolicyID string   `json:"insurance_policy_id"`
	InvoiceIDs        []string `json:"invoice_ids"`
	ClaimAmount       float64  `json:"claim_amount"`
	Notes             *string  `json:"notes,omitempty"`
}

type UpdateInsuranceClaimRequest struct {
	ClaimAmount *float64 `json:"claim_amount,omitempty"`
	Notes       *string  `json:"notes,omitempty"`
}

type UpdateClaimStatusRequest struct {
	Status          string   `json:"status"`
	ApprovedAmount  *float64 `json:"approved_amount,omitempty"`
	RejectionReason *string  `json:"rejection_reason,omitempty"`
	Notes           *string  `json:"notes,omitempty"`
}

// ---- List Criteria ----

type InvoiceListCriteria struct {
	PatientID     string   `json:"patient_id,omitempty"`
	Status        []string `json:"status,omitempty"`
	FromDate      string   `json:"from_date,omitempty"`
	ToDate        string   `json:"to_date,omitempty"`
	MinAmount     float64  `json:"min_amount,omitempty"`
	MaxAmount     float64  `json:"max_amount,omitempty"`
	InvoiceNumber string   `json:"invoice_number,omitempty"`
	Page          int      `json:"page"`
	Limit         int      `json:"limit"`
}

type PaymentListCriteria struct {
	InvoiceID string `json:"invoice_id,omitempty"`
	PatientID string `json:"patient_id,omitempty"`
	Method    string `json:"method,omitempty"`
	FromDate  string `json:"from_date,omitempty"`
	ToDate    string `json:"to_date,omitempty"`
	Page      int    `json:"page"`
	Limit     int    `json:"limit"`
}

type ClaimListCriteria struct {
	PatientID           string   `json:"patient_id,omitempty"`
	InsuranceProviderID string   `json:"insurance_provider_id,omitempty"`
	Status              []string `json:"status,omitempty"`
	ClaimNumber         string   `json:"claim_number,omitempty"`
	Page                int      `json:"page"`
	Limit               int      `json:"limit"`
}

// ---- Paginated Responses ----

type InvoiceListResponse struct {
	Data       []Invoice `json:"data"`
	Total      int       `json:"total"`
	Page       int       `json:"page"`
	Limit      int       `json:"limit"`
	TotalPages int       `json:"total_pages"`
}

type PaymentListResponse struct {
	Data       []Payment `json:"data"`
	Total      int       `json:"total"`
	Page       int       `json:"page"`
	Limit      int       `json:"limit"`
	TotalPages int       `json:"total_pages"`
}

type ClaimListResponse struct {
	Data       []InsuranceClaim `json:"data"`
	Total      int              `json:"total"`
	Page       int              `json:"page"`
	Limit      int              `json:"limit"`
	TotalPages int              `json:"total_pages"`
}

// ---- Report Types ----

type BillingSummaryRequest struct {
	FromDate string `json:"from_date"`
	ToDate   string `json:"to_date"`
	GroupBy  string `json:"group_by,omitempty"` // day, week, month
}

type BillingSummaryReport struct {
	FromDate            string                `json:"from_date"`
	ToDate              string                `json:"to_date"`
	TotalInvoiced       int64                 `json:"total_invoiced"`    // paisa
	TotalPaid           int64                 `json:"total_paid"`        // paisa
	TotalOutstanding    int64                 `json:"total_outstanding"` // paisa
	TotalRefunded       int64                 `json:"total_refunded"`    // paisa
	InvoiceCount        int                   `json:"invoice_count"`
	PaidInvoiceCount    int                   `json:"paid_invoice_count"`
	OverdueInvoiceCount int                   `json:"overdue_invoice_count"`
	DailyBreakdown      []DailyBillingSummary `json:"daily_breakdown,omitempty"`
}

type DailyBillingSummary struct {
	Date         string `json:"date"`
	Invoiced     int64  `json:"invoiced"`    // paisa
	Paid         int64  `json:"paid"`        // paisa
	Outstanding  int64  `json:"outstanding"` // paisa
	InvoiceCount int    `json:"invoice_count"`
}

// ---- Status History ----

type InvoiceStatusChange struct {
	Status         string    `json:"status"`
	PreviousStatus string    `json:"previous_status,omitempty"`
	ChangedAt      time.Time `json:"changed_at"`
	ChangedBy      string    `json:"changed_by"`
	Reason         *string   `json:"reason,omitempty"`
}

type ClaimStatusChange struct {
	Status         string    `json:"status"`
	PreviousStatus string    `json:"previous_status,omitempty"`
	ChangedAt      time.Time `json:"changed_at"`
	ChangedBy      string    `json:"changed_by"`
	Notes          *string   `json:"notes,omitempty"`
}

type RefundRecord struct {
	ID         string    `json:"id"`
	Amount     int64     `json:"amount"` // paisa
	Reason     string    `json:"reason"`
	RefundedAt time.Time `json:"refunded_at"`
	RefundedBy string    `json:"refunded_by"`
}

type ClaimDocument struct {
	ID           string    `json:"id"`
	ClaimID      string    `json:"claim_id"`
	DocumentType string    `json:"document_type"`
	FileName     string    `json:"file_name"`
	FileURL      string    `json:"file_url"`
	Description  *string   `json:"description,omitempty"`
	UploadedAt   time.Time `json:"uploaded_at"`
}

type UploadClaimDocumentRequest struct {
	FileName     string  `json:"file_name"`
	DocumentType string  `json:"document_type"`
	ContentType  string  `json:"content_type"`
	Data         []byte  `json:"data"`
	Description  *string `json:"description,omitempty"`
}

type InvoicePDFResponse struct {
	FileURL     string     `json:"file_url"`
	ContentType string     `json:"content_type"`
	FileName    string     `json:"file_name"`
	ExpiresAt   *time.Time `json:"expires_at,omitempty"`
}

// ---- Invoice Number Generation ----

// GenerateInvoiceNumber creates a deterministic invoice number.
func GenerateInvoiceNumber(seq int) string {
	return fmt.Sprintf("INV-%d-%04d", time.Now().Year(), seq)
}

// GenerateClaimNumber creates a deterministic claim number.
func GenerateClaimNumber(seq int) string {
	return fmt.Sprintf("CLM-%d-%04d", time.Now().Year(), seq)
}
