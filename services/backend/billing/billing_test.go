package billing

import (
	"testing"

	"github.com/google/uuid"
)

// ---- Invoice Validation ----

func TestInvoice_Validate(t *testing.T) {
	valid := Invoice{
		PatientID:   uuid.New(),
		InvoiceDate: "2026-02-28",
		DueDate:     "2026-03-14",
		Status:      InvoiceStatusDraft,
		TotalAmount: 100000, // 1000.00 INR
	}

	tests := []struct {
		name    string
		mod     func(*Invoice)
		wantErr bool
	}{
		{"valid invoice", func(inv *Invoice) {}, false},
		{"missing patient_id", func(inv *Invoice) { inv.PatientID = uuid.Nil }, true},
		{"missing invoice_date", func(inv *Invoice) { inv.InvoiceDate = "" }, true},
		{"missing due_date", func(inv *Invoice) { inv.DueDate = "" }, true},
		{"invalid status", func(inv *Invoice) { inv.Status = "bogus" }, true},
		{"negative total", func(inv *Invoice) { inv.TotalAmount = -1 }, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			inv := valid
			tt.mod(&inv)
			err := inv.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

// ---- Payment Validation ----

func TestPayment_Validate(t *testing.T) {
	valid := Payment{
		InvoiceID:   uuid.New(),
		Amount:      500000, // 5000 INR
		Method:      PaymentMethodUPI,
		PaymentDate: "2026-02-28",
	}

	tests := []struct {
		name    string
		mod     func(*Payment)
		wantErr bool
	}{
		{"valid payment", func(p *Payment) {}, false},
		{"missing invoice_id", func(p *Payment) { p.InvoiceID = uuid.Nil }, true},
		{"zero amount", func(p *Payment) { p.Amount = 0 }, true},
		{"negative amount", func(p *Payment) { p.Amount = -100 }, true},
		{"invalid method", func(p *Payment) { p.Method = "bitcoin" }, true},
		{"missing date", func(p *Payment) { p.PaymentDate = "" }, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			p := valid
			tt.mod(&p)
			err := p.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

// ---- Insurance Claim Validation ----

func TestInsuranceClaim_Validate(t *testing.T) {
	valid := InsuranceClaim{
		PatientID:         uuid.New(),
		InsurancePolicyID: "POL-001",
		ClaimAmount:       5000000, // 50000 INR
		Status:            ClaimStatusDraft,
	}

	tests := []struct {
		name    string
		mod     func(*InsuranceClaim)
		wantErr bool
	}{
		{"valid claim", func(c *InsuranceClaim) {}, false},
		{"missing patient_id", func(c *InsuranceClaim) { c.PatientID = uuid.Nil }, true},
		{"missing policy_id", func(c *InsuranceClaim) { c.InsurancePolicyID = "" }, true},
		{"zero amount", func(c *InsuranceClaim) { c.ClaimAmount = 0 }, true},
		{"invalid status", func(c *InsuranceClaim) { c.Status = "bogus" }, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			c := valid
			tt.mod(&c)
			err := c.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

// ---- Invoice Status Transitions ----

func TestIsValidInvoiceTransition(t *testing.T) {
	tests := []struct {
		from, to InvoiceStatus
		valid    bool
	}{
		{InvoiceStatusDraft, InvoiceStatusSent, true},
		{InvoiceStatusDraft, InvoiceStatusCancelled, true},
		{InvoiceStatusDraft, InvoiceStatusPaid, false},
		{InvoiceStatusSent, InvoiceStatusPartial, true},
		{InvoiceStatusSent, InvoiceStatusPaid, true},
		{InvoiceStatusSent, InvoiceStatusOverdue, true},
		{InvoiceStatusSent, InvoiceStatusCancelled, true},
		{InvoiceStatusSent, InvoiceStatusDraft, false},
		{InvoiceStatusPartial, InvoiceStatusPaid, true},
		{InvoiceStatusPartial, InvoiceStatusDraft, false},
		{InvoiceStatusPaid, InvoiceStatusRefunded, true},
		{InvoiceStatusPaid, InvoiceStatusDraft, false},
		{InvoiceStatusCancelled, InvoiceStatusDraft, false},
		{InvoiceStatusRefunded, InvoiceStatusPaid, false},
	}

	for _, tt := range tests {
		name := string(tt.from) + "->" + string(tt.to)
		t.Run(name, func(t *testing.T) {
			if got := IsValidInvoiceTransition(tt.from, tt.to); got != tt.valid {
				t.Errorf("IsValidInvoiceTransition(%s, %s) = %v, want %v", tt.from, tt.to, got, tt.valid)
			}
		})
	}
}

// ---- Claim Status Transitions ----

func TestIsValidClaimTransition(t *testing.T) {
	tests := []struct {
		from, to ClaimStatus
		valid    bool
	}{
		{ClaimStatusDraft, ClaimStatusSubmitted, true},
		{ClaimStatusDraft, ClaimStatusApproved, false},
		{ClaimStatusSubmitted, ClaimStatusPending, true},
		{ClaimStatusSubmitted, ClaimStatusApproved, true},
		{ClaimStatusSubmitted, ClaimStatusRejected, true},
		{ClaimStatusPending, ClaimStatusApproved, true},
		{ClaimStatusPending, ClaimStatusRejected, true},
		{ClaimStatusRejected, ClaimStatusResubmitted, true},
		{ClaimStatusRejected, ClaimStatusClosed, true},
		{ClaimStatusApproved, ClaimStatusClosed, true},
		{ClaimStatusApproved, ClaimStatusRejected, false},
		{ClaimStatusClosed, ClaimStatusDraft, false},
	}

	for _, tt := range tests {
		name := string(tt.from) + "->" + string(tt.to)
		t.Run(name, func(t *testing.T) {
			if got := IsValidClaimTransition(tt.from, tt.to); got != tt.valid {
				t.Errorf("IsValidClaimTransition(%s, %s) = %v, want %v", tt.from, tt.to, got, tt.valid)
			}
		})
	}
}

// ---- GST Calculation ----

func TestCalculateGST(t *testing.T) {
	// 18% GST on 10000 paisa (100 INR) intra-state
	cgst, sgst, igst, total := CalculateGST(10000, GST18, false)
	if cgst != 900 || sgst != 900 || igst != 0 || total != 1800 {
		t.Errorf("GST18 intra-state: cgst=%d, sgst=%d, igst=%d, total=%d", cgst, sgst, igst, total)
	}

	// 18% IGST on 10000 paisa inter-state
	cgst, sgst, igst, total = CalculateGST(10000, GST18, true)
	if cgst != 0 || sgst != 0 || igst != 1800 || total != 1800 {
		t.Errorf("GST18 inter-state: cgst=%d, sgst=%d, igst=%d, total=%d", cgst, sgst, igst, total)
	}

	// Exempt
	cgst, sgst, igst, total = CalculateGST(10000, GSTExempt, false)
	if total != 0 {
		t.Errorf("GSTExempt: total=%d, want 0", total)
	}

	// 5% GST
	cgst, sgst, igst, total = CalculateGST(10000, GST5, false)
	if cgst != 250 || sgst != 250 || total != 500 {
		t.Errorf("GST5: cgst=%d, sgst=%d, total=%d", cgst, sgst, total)
	}
}

// ---- Amount Conversion ----

func TestRupeesToPaisa(t *testing.T) {
	if got := RupeesToPaisa(100.50); got != 10050 {
		t.Errorf("RupeesToPaisa(100.50) = %d, want 10050", got)
	}
	if got := RupeesToPaisa(0); got != 0 {
		t.Errorf("RupeesToPaisa(0) = %d, want 0", got)
	}
	// Test rounding
	if got := RupeesToPaisa(99.999); got != 10000 {
		t.Errorf("RupeesToPaisa(99.999) = %d, want 10000", got)
	}
}

func TestPaisaToRupees(t *testing.T) {
	if got := PaisaToRupees(10050); got != 100.50 {
		t.Errorf("PaisaToRupees(10050) = %f, want 100.50", got)
	}
}

// ---- Invoice Item Calculation ----

func TestComputeItemTotals(t *testing.T) {
	item := InvoiceItem{
		Quantity:   100,   // 1 unit (quantity * 100)
		UnitPrice:  50000, // 500.00 INR in paisa
		TaxPercent: 1800,  // 18% in basis points
	}
	item.ComputeItemTotals()

	// subtotal = 100 * 50000 / 100 = 50000 paisa (500 INR)
	// tax = 50000 * 1800 / 10000 = 9000 paisa (90 INR)
	// total = 50000 + 9000 = 59000 paisa (590 INR)
	if item.TaxAmount != 9000 {
		t.Errorf("TaxAmount = %d, want 9000", item.TaxAmount)
	}
	if item.Total != 59000 {
		t.Errorf("Total = %d, want 59000", item.Total)
	}
}

func TestComputeInvoiceTotals(t *testing.T) {
	inv := &Invoice{}
	items := []InvoiceItem{
		{Quantity: 100, UnitPrice: 50000, TaxPercent: 1800}, // 500 + 90
		{Quantity: 200, UnitPrice: 25000, TaxPercent: 1800}, // 500 + 90
	}
	ComputeInvoiceTotals(inv, items)

	// Subtotal: 50000 + 50000 = 100000 (1000 INR)
	// Tax: 9000 + 9000 = 18000 (180 INR)
	// Total: 100000 + 18000 = 118000 (1180 INR)
	if inv.Subtotal != 100000 {
		t.Errorf("Subtotal = %d, want 100000", inv.Subtotal)
	}
	if inv.TaxAmount != 18000 {
		t.Errorf("TaxAmount = %d, want 18000", inv.TaxAmount)
	}
	if inv.TotalAmount != 118000 {
		t.Errorf("TotalAmount = %d, want 118000", inv.TotalAmount)
	}
}

// ---- Status Validity ----

func TestIsValidInvoiceStatus(t *testing.T) {
	if !IsValidInvoiceStatus("draft") {
		t.Error("draft should be valid")
	}
	if IsValidInvoiceStatus("bogus") {
		t.Error("bogus should be invalid")
	}
}

func TestIsValidPaymentStatus(t *testing.T) {
	if !IsValidPaymentStatus("completed") {
		t.Error("completed should be valid")
	}
	if IsValidPaymentStatus("bogus") {
		t.Error("bogus should be invalid")
	}
}

func TestIsValidPaymentMethod(t *testing.T) {
	if !IsValidPaymentMethod("upi") {
		t.Error("upi should be valid")
	}
	if IsValidPaymentMethod("bitcoin") {
		t.Error("bitcoin should be invalid")
	}
}

func TestIsValidClaimStatus(t *testing.T) {
	if !IsValidClaimStatus("submitted") {
		t.Error("submitted should be valid")
	}
	if IsValidClaimStatus("bogus") {
		t.Error("bogus should be invalid")
	}
}

// ---- Number Generation ----

func TestGenerateInvoiceNumber(t *testing.T) {
	num := GenerateInvoiceNumber(1)
	if num != "INV-2026-0001" {
		t.Errorf("GenerateInvoiceNumber(1) = %s", num)
	}
}

func TestGenerateClaimNumber(t *testing.T) {
	num := GenerateClaimNumber(42)
	if num != "CLM-2026-0042" {
		t.Errorf("GenerateClaimNumber(42) = %s", num)
	}
}

// ---- Tenant Scoping ----

func TestInvoice_GetSetTenantID(t *testing.T) {
	inv := &Invoice{}
	tid := uuid.New()
	inv.SetTenantID(tid.String())
	if got := inv.GetTenantID(); got != tid.String() {
		t.Errorf("GetTenantID() = %v, want %v", got, tid.String())
	}
}
