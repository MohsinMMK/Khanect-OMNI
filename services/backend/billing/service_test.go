package billing

import (
	"context"
	"testing"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/tenant"
)

func strPtr(s string) *string {
	return &s
}

func testContext(tenantID, userID string) context.Context {
	ctx := context.Background()
	ctx = bauth.WithUserContext(ctx, &bauth.UserContext{
		UserID:   userID,
		TenantID: tenantID,
		Role:     "admin",
		Email:    "test@example.com",
	})
	ctx = tenant.WithTenantContext(ctx, &tenant.TenantContext{
		TenantID: tenantID,
	})
	if _, err := dbBilling.Exec(ctx, "SELECT set_config('app.current_tenant', $1, false)", tenantID); err != nil {
		panic(err)
	}
	return ctx
}

func mustCreateInvoice(t *testing.T, svc *Service, ctx context.Context, patientID string, items []CreateInvoiceItemRequest) *Invoice {
	t.Helper()
	req := &CreateInvoiceRequest{
		PatientID:   patientID,
		InvoiceDate: "2026-03-01",
		DueDate:     "2026-03-15",
		Items:       items,
	}
	inv, err := svc.CreateInvoice(ctx, req)
	if err != nil {
		t.Fatalf("CreateInvoice() error = %v", err)
	}
	return inv
}

func TestCreateInvoice_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	patientID := uuid.New().String()
	req := &CreateInvoiceRequest{
		PatientID:   patientID,
		InvoiceDate: "2026-03-01",
		DueDate:     "2026-03-15",
		Items: []CreateInvoiceItemRequest{
			{Description: "Consultation", Quantity: 1, UnitPrice: 500.00},
			{Description: "Blood Test", Quantity: 1, UnitPrice: 300.00},
		},
	}

	inv, err := svc.CreateInvoice(ctx, req)
	if err != nil {
		t.Fatalf("CreateInvoice() error = %v", err)
	}
	if inv == nil {
		t.Fatal("expected invoice")
	}
	if inv.PatientID.String() != patientID {
		t.Errorf("patient_id = %v, want %v", inv.PatientID, patientID)
	}
	if inv.Status != InvoiceStatusDraft {
		t.Errorf("status = %v, want draft", inv.Status)
	}
	if inv.TotalAmount <= 0 {
		t.Errorf("total_amount = %d, want > 0", inv.TotalAmount)
	}
	if inv.InvoiceNumber == "" {
		t.Error("expected invoice_number to be set")
	}
	if inv.BalanceDue != inv.TotalAmount {
		t.Errorf("balance_due = %d, want %d", inv.BalanceDue, inv.TotalAmount)
	}
}

func TestCreateInvoice_EmptyItems(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	req := &CreateInvoiceRequest{
		PatientID:   uuid.New().String(),
		InvoiceDate: "2026-03-01",
		DueDate:     "2026-03-15",
		Items:       []CreateInvoiceItemRequest{},
	}

	_, err = svc.CreateInvoice(ctx, req)
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.InvalidArgument {
		t.Errorf("expected InvalidArgument, got %v", err)
	}
}

func TestGetInvoice_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "X-Ray", Quantity: 1, UnitPrice: 200.00},
	})

	fetched, err := svc.GetInvoice(ctx, inv.ID.String())
	if err != nil {
		t.Fatalf("GetInvoice() error = %v", err)
	}
	if fetched.ID != inv.ID {
		t.Errorf("id = %v, want %v", fetched.ID, inv.ID)
	}
	if fetched.TotalAmount != inv.TotalAmount {
		t.Errorf("total_amount = %d, want %d", fetched.TotalAmount, inv.TotalAmount)
	}
}

func TestGetInvoice_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	_, err = svc.GetInvoice(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected error")
	}
	t.Logf("Billing error type: %T, value: %v", err, err)
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestUpdateInvoice_DraftOnly(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "MRI", Quantity: 1, UnitPrice: 5000.00},
	})

	newNotes := "Updated notes"
	updated, err := svc.UpdateInvoice(ctx, inv.ID.String(), &UpdateInvoiceRequest{
		Notes: &newNotes,
	})
	if err != nil {
		t.Fatalf("UpdateInvoice() error = %v", err)
	}
	if updated.Notes == nil || *updated.Notes != "Updated notes" {
		t.Errorf("notes = %v, want Updated notes", updated.Notes)
	}
}

func TestUpdateInvoice_SentBlocked(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "CT Scan", Quantity: 1, UnitPrice: 3000.00},
	})

	// Send the invoice first
	_, err = svc.SendInvoice(ctx, inv.ID.String(), &SendInvoiceRequest{})
	if err != nil {
		t.Fatalf("SendInvoice() error = %v", err)
	}

	// Now try to update
	newNotes := "Should fail"
	_, err = svc.UpdateInvoice(ctx, inv.ID.String(), &UpdateInvoiceRequest{Notes: &newNotes})
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.FailedPrecondition {
		t.Errorf("expected FailedPrecondition, got %v", err)
	}
}

func TestCancelInvoice_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "Lab Test", Quantity: 1, UnitPrice: 150.00},
	})

	err = svc.CancelInvoice(ctx, inv.ID.String(), &CancelInvoiceRequest{})
	if err != nil {
		t.Fatalf("CancelInvoice() error = %v", err)
	}

	updated, err := svc.GetInvoice(ctx, inv.ID.String())
	if err != nil {
		t.Fatalf("GetInvoice() error = %v", err)
	}
	if updated.Status != InvoiceStatusCancelled {
		t.Errorf("status = %v, want cancelled", updated.Status)
	}
}

func TestCancelInvoice_PaidBlocked(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "Surgery", Quantity: 1, UnitPrice: 10000.00},
	})

	// Pay in full
	_, err = svc.RecordPayment(ctx, &CreatePaymentRequest{
		InvoiceID:   inv.ID.String(),
		Amount:      PaisaToRupees(inv.TotalAmount),
		Method:      "upi",
		PaymentDate: "2026-03-01",
	})
	if err != nil {
		t.Fatalf("RecordPayment() error = %v", err)
	}

	// Try to cancel paid invoice
	err = svc.CancelInvoice(ctx, inv.ID.String(), &CancelInvoiceRequest{})
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.FailedPrecondition {
		t.Errorf("expected FailedPrecondition, got %v", err)
	}
}

func TestSendInvoice_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "Consultation", Quantity: 1, UnitPrice: 500.00},
	})

	sent, err := svc.SendInvoice(ctx, inv.ID.String(), &SendInvoiceRequest{})
	if err != nil {
		t.Fatalf("SendInvoice() error = %v", err)
	}
	if sent.Status != InvoiceStatusSent {
		t.Errorf("status = %v, want sent", sent.Status)
	}
}

func TestRecordPayment_Full(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	patientID := uuid.New().String()
	invReq := &CreateInvoiceRequest{
		PatientID:   patientID,
		InvoiceDate: "2026-03-01",
		DueDate:     "2026-03-15",
		Items: []CreateInvoiceItemRequest{
			{Description: "Consultation", Quantity: 1, UnitPrice: 100.00},
		},
	}

	inv, err := svc.CreateInvoice(ctx, invReq)
	if err != nil {
		t.Fatalf("CreateInvoice() error = %v", err)
	}

	payAmount := PaisaToRupees(inv.TotalAmount)
	payReq := &CreatePaymentRequest{
		InvoiceID:   inv.ID.String(),
		Amount:      payAmount,
		Method:      "upi",
		PaymentDate: "2026-03-01",
	}

	payment, err := svc.RecordPayment(ctx, payReq)
	if err != nil {
		t.Fatalf("RecordPayment() error = %v", err)
	}
	if payment == nil {
		t.Fatal("expected payment")
	}
	if payment.InvoiceID != inv.ID {
		t.Errorf("invoice_id = %v, want %v", payment.InvoiceID, inv.ID)
	}
	if payment.Amount != inv.TotalAmount {
		t.Errorf("amount = %d, want %d", payment.Amount, inv.TotalAmount)
	}
	if payment.Status != PaymentStatusCompleted {
		t.Errorf("status = %v, want completed", payment.Status)
	}

	updatedInv, err := svc.GetInvoice(ctx, inv.ID.String())
	if err != nil {
		t.Fatalf("GetInvoice() error = %v", err)
	}
	if updatedInv.AmountPaid != payment.Amount {
		t.Errorf("amount_paid = %d, want %d", updatedInv.AmountPaid, payment.Amount)
	}
	if updatedInv.BalanceDue != 0 {
		t.Errorf("balance_due = %d, want 0", updatedInv.BalanceDue)
	}
	if updatedInv.Status != InvoiceStatusPaid {
		t.Errorf("status = %v, want paid", updatedInv.Status)
	}
}

func TestRecordPayment_Partial(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "Procedure", Quantity: 1, UnitPrice: 1000.00},
	})

	// Pay half
	halfAmount := PaisaToRupees(inv.TotalAmount) / 2
	_, err = svc.RecordPayment(ctx, &CreatePaymentRequest{
		InvoiceID:   inv.ID.String(),
		Amount:      halfAmount,
		Method:      "cash",
		PaymentDate: "2026-03-01",
	})
	if err != nil {
		t.Fatalf("RecordPayment() error = %v", err)
	}

	updatedInv, err := svc.GetInvoice(ctx, inv.ID.String())
	if err != nil {
		t.Fatalf("GetInvoice() error = %v", err)
	}
	if updatedInv.Status != InvoiceStatusPartial {
		t.Errorf("status = %v, want partial", updatedInv.Status)
	}
	if updatedInv.BalanceDue != inv.TotalAmount/2 {
		t.Errorf("balance_due = %d, want %d", updatedInv.BalanceDue, inv.TotalAmount/2)
	}
}

func TestRecordPayment_Overpayment(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "Checkup", Quantity: 1, UnitPrice: 100.00},
	})

	// Try to pay double
	_, err = svc.RecordPayment(ctx, &CreatePaymentRequest{
		InvoiceID:   inv.ID.String(),
		Amount:      PaisaToRupees(inv.TotalAmount) * 2,
		Method:      "upi",
		PaymentDate: "2026-03-01",
	})
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.FailedPrecondition {
		t.Errorf("expected FailedPrecondition, got %v", err)
	}
}

func TestRefundPayment_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "Treatment", Quantity: 1, UnitPrice: 2000.00},
	})

	// Pay in full
	payAmount := PaisaToRupees(inv.TotalAmount)
	pay, err := svc.RecordPayment(ctx, &CreatePaymentRequest{
		InvoiceID:   inv.ID.String(),
		Amount:      payAmount,
		Method:      "card",
		PaymentDate: "2026-03-01",
	})
	if err != nil {
		t.Fatalf("RecordPayment() error = %v", err)
	}

	// Refund half
	refundAmount := payAmount / 2
	refunded, err := svc.RefundPayment(ctx, pay.ID.String(), &RefundRequest{
		Amount: refundAmount,
		Reason: "Patient request",
	})
	if err != nil {
		t.Fatalf("RefundPayment() error = %v", err)
	}
	if refunded.RefundAmount != RupeesToPaisa(refundAmount) {
		t.Errorf("refund_amount = %d, want %d", refunded.RefundAmount, RupeesToPaisa(refundAmount))
	}

	// Verify invoice balance updated
	updatedInv, err := svc.GetInvoice(ctx, inv.ID.String())
	if err != nil {
		t.Fatalf("GetInvoice() error = %v", err)
	}
	expectedBalance := inv.TotalAmount - pay.Amount + RupeesToPaisa(refundAmount)
	if updatedInv.BalanceDue != expectedBalance {
		t.Errorf("balance_due = %d, want %d", updatedInv.BalanceDue, expectedBalance)
	}
}

func TestRefundPayment_Excess(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "Medicine", Quantity: 1, UnitPrice: 500.00},
	})

	pay, err := svc.RecordPayment(ctx, &CreatePaymentRequest{
		InvoiceID:   inv.ID.String(),
		Amount:      PaisaToRupees(inv.TotalAmount),
		Method:      "upi",
		PaymentDate: "2026-03-01",
	})
	if err != nil {
		t.Fatalf("RecordPayment() error = %v", err)
	}

	// Try to refund more than paid
	_, err = svc.RefundPayment(ctx, pay.ID.String(), &RefundRequest{
		Amount: PaisaToRupees(inv.TotalAmount) * 2,
		Reason: "Too much",
	})
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.FailedPrecondition {
		t.Errorf("expected FailedPrecondition, got %v", err)
	}
}

func TestGetPaymentLedger(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	inv := mustCreateInvoice(t, svc, ctx, uuid.New().String(), []CreateInvoiceItemRequest{
		{Description: "Service A", Quantity: 1, UnitPrice: 1000.00},
	})

	// Record payment
	pay, err := svc.RecordPayment(ctx, &CreatePaymentRequest{
		InvoiceID:   inv.ID.String(),
		Amount:      PaisaToRupees(inv.TotalAmount),
		Method:      "upi",
		PaymentDate: "2026-03-01",
	})
	if err != nil {
		t.Fatalf("RecordPayment() error = %v", err)
	}

	// Refund partial
	_, err = svc.RefundPayment(ctx, pay.ID.String(), &RefundRequest{
		Amount: 500.00,
		Reason: "Partial refund",
	})
	if err != nil {
		t.Fatalf("RefundPayment() error = %v", err)
	}

	// Get ledger
	ledger, err := svc.GetPaymentLedger(ctx, &PaymentLedgerCriteria{})
	if err != nil {
		t.Fatalf("GetPaymentLedger() error = %v", err)
	}
	if ledger.Total != 2 {
		t.Errorf("total = %d, want 2 (payment + refund)", ledger.Total)
	}

	// First entry should be payment
	if ledger.Data[0].Type != LedgerEntryTypePayment {
		t.Errorf("first entry type = %v, want payment", ledger.Data[0].Type)
	}
	// Second entry should be refund
	if ledger.Data[1].Type != LedgerEntryTypeRefund {
		t.Errorf("second entry type = %v, want refund", ledger.Data[1].Type)
	}
	// Running balance should decrease after refund
	if ledger.Data[1].RunningBalance >= ledger.Data[0].RunningBalance {
		t.Error("running balance should decrease after refund")
	}
}

// ================== Insurance Claim Tests ==================

func TestCreateInsuranceClaim_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	req := &CreateInsuranceClaimRequest{
		PatientID:         uuid.New().String(),
		InsurancePolicyID: "POL-12345",
		ClaimAmount:       5000.00,
		InvoiceIDs:        []string{uuid.New().String()},
		Notes:             strPtr("Test claim"),
	}

	claim, err := svc.CreateInsuranceClaim(ctx, req)
	if err != nil {
		t.Fatalf("CreateInsuranceClaim() error = %v", err)
	}
	if claim == nil {
		t.Fatal("expected claim")
	}
	if claim.ClaimAmount != RupeesToPaisa(req.ClaimAmount) {
		t.Errorf("claim_amount = %d, want %d", claim.ClaimAmount, RupeesToPaisa(req.ClaimAmount))
	}
	if claim.Status != ClaimStatusDraft {
		t.Errorf("status = %v, want draft", claim.Status)
	}
	if claim.ClaimNumber == "" {
		t.Error("expected claim_number to be set")
	}
}

func TestCreateInsuranceClaim_Validation(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	tests := []struct {
		name string
		req  *CreateInsuranceClaimRequest
		code errs.ErrCode
	}{
		{
			name: "missing patient_id",
			req:  &CreateInsuranceClaimRequest{PatientID: "", InsurancePolicyID: "POL-1", ClaimAmount: 100, InvoiceIDs: []string{"inv-1"}},
			code: errs.InvalidArgument,
		},
		{
			name: "missing insurance_policy_id",
			req:  &CreateInsuranceClaimRequest{PatientID: uuid.New().String(), InsurancePolicyID: "", ClaimAmount: 100, InvoiceIDs: []string{"inv-1"}},
			code: errs.InvalidArgument,
		},
		{
			name: "missing invoice_ids",
			req:  &CreateInsuranceClaimRequest{PatientID: uuid.New().String(), InsurancePolicyID: "POL-1", ClaimAmount: 100, InvoiceIDs: []string{}},
			code: errs.InvalidArgument,
		},
		{
			name: "zero claim_amount",
			req:  &CreateInsuranceClaimRequest{PatientID: uuid.New().String(), InsurancePolicyID: "POL-1", ClaimAmount: 0, InvoiceIDs: []string{"inv-1"}},
			code: errs.InvalidArgument,
		},
		{
			name: "negative claim_amount",
			req:  &CreateInsuranceClaimRequest{PatientID: uuid.New().String(), InsurancePolicyID: "POL-1", ClaimAmount: -100, InvoiceIDs: []string{"inv-1"}},
			code: errs.InvalidArgument,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := svc.CreateInsuranceClaim(ctx, tt.req)
			if err == nil {
				t.Fatal("expected error")
			}
			if e, ok := err.(*errs.Error); !ok || e.Code != tt.code {
				t.Errorf("expected %v, got %v", tt.code, err)
			}
		})
	}
}

func TestGetInsuranceClaim_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	created, err := svc.CreateInsuranceClaim(ctx, &CreateInsuranceClaimRequest{
		PatientID:         uuid.New().String(),
		InsurancePolicyID: "POL-12345",
		ClaimAmount:       5000.00,
		InvoiceIDs:        []string{uuid.New().String()},
	})
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	claim, err := svc.GetInsuranceClaim(ctx, created.ID.String())
	if err != nil {
		t.Fatalf("GetInsuranceClaim() error = %v", err)
	}
	if claim.ID != created.ID {
		t.Errorf("id = %v, want %v", claim.ID, created.ID)
	}
}

func TestGetInsuranceClaim_NotFound(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	_, err = svc.GetInsuranceClaim(ctx, uuid.New().String())
	if err == nil {
		t.Fatal("expected error")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.NotFound {
		t.Errorf("expected NotFound, got %v", err)
	}
}

func TestUpdateInsuranceClaim_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	created, err := svc.CreateInsuranceClaim(ctx, &CreateInsuranceClaimRequest{
		PatientID:         uuid.New().String(),
		InsurancePolicyID: "POL-12345",
		ClaimAmount:       5000.00,
		InvoiceIDs:        []string{uuid.New().String()},
		Notes:             strPtr("Original notes"),
	})
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	newAmount := 7500.00
	newNotes := "Updated notes"
	updated, err := svc.UpdateInsuranceClaim(ctx, created.ID.String(), &UpdateInsuranceClaimRequest{
		ClaimAmount: &newAmount,
		Notes:       &newNotes,
	})
	if err != nil {
		t.Fatalf("UpdateInsuranceClaim() error = %v", err)
	}
	if updated.ClaimAmount != RupeesToPaisa(newAmount) {
		t.Errorf("claim_amount = %d, want %d", updated.ClaimAmount, RupeesToPaisa(newAmount))
	}
	if *updated.Notes != newNotes {
		t.Errorf("notes = %v, want %v", updated.Notes, newNotes)
	}
}

func TestUpdateClaimStatus_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	created, err := svc.CreateInsuranceClaim(ctx, &CreateInsuranceClaimRequest{
		PatientID:         uuid.New().String(),
		InsurancePolicyID: "POL-12345",
		ClaimAmount:       5000.00,
		InvoiceIDs:        []string{uuid.New().String()},
	})
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	// Draft → Submitted
	updated, err := svc.UpdateClaimStatus(ctx, created.ID.String(), &UpdateClaimStatusRequest{
		Status: string(ClaimStatusSubmitted),
	})
	if err != nil {
		t.Fatalf("UpdateClaimStatus() error = %v", err)
	}
	if updated.Status != ClaimStatusSubmitted {
		t.Errorf("status = %v, want submitted", updated.Status)
	}

	// Submitted → Under Review
	updated, err = svc.UpdateClaimStatus(ctx, created.ID.String(), &UpdateClaimStatusRequest{
		Status: string(ClaimStatusPending),
	})
	if err != nil {
		t.Fatalf("UpdateClaimStatus() error = %v", err)
	}
	if updated.Status != ClaimStatusPending {
		t.Errorf("status = %v, want under_review", updated.Status)
	}
}

func TestUpdateClaimStatus_InvalidTransition(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	created, err := svc.CreateInsuranceClaim(ctx, &CreateInsuranceClaimRequest{
		PatientID:         uuid.New().String(),
		InsurancePolicyID: "POL-12345",
		ClaimAmount:       5000.00,
		InvoiceIDs:        []string{uuid.New().String()},
	})
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	// Draft → Approved is invalid
	_, err = svc.UpdateClaimStatus(ctx, created.ID.String(), &UpdateClaimStatusRequest{
		Status: string(ClaimStatusApproved),
	})
	if err == nil {
		t.Fatal("expected error for invalid transition")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.FailedPrecondition {
		t.Errorf("expected FailedPrecondition, got %v", err)
	}
}

func TestListInsuranceClaims_FilterByPatient(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	ctx := testContext(tenantID, uuid.New().String())

	patientID := uuid.New().String()
	_, err = svc.CreateInsuranceClaim(ctx, &CreateInsuranceClaimRequest{
		PatientID:         patientID,
		InsurancePolicyID: "POL-12345",
		ClaimAmount:       5000.00,
		InvoiceIDs:        []string{uuid.New().String()},
	})
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	// Create another claim for different patient
	_, err = svc.CreateInsuranceClaim(ctx, &CreateInsuranceClaimRequest{
		PatientID:         uuid.New().String(),
		InsurancePolicyID: "POL-67890",
		ClaimAmount:       3000.00,
		InvoiceIDs:        []string{uuid.New().String()},
	})
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	list, err := svc.ListInsuranceClaims(ctx, &ClaimListCriteria{
		PatientID: patientID,
		Page:      1,
		Limit:     20,
	})
	if err != nil {
		t.Fatalf("ListInsuranceClaims() error = %v", err)
	}
	if list.Total != 1 {
		t.Errorf("total = %d, want 1", list.Total)
	}
	if len(list.Data) != 1 {
		t.Errorf("len(data) = %d, want 1", len(list.Data))
	}
}

func TestListInsuranceClaims_TenantIsolation(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantA := uuid.New().String()
	ctxA := testContext(tenantA, uuid.New().String())

	// Create claim in tenant A
	_, err = svc.CreateInsuranceClaim(ctxA, &CreateInsuranceClaimRequest{
		PatientID:         uuid.New().String(),
		InsurancePolicyID: "POL-A",
		ClaimAmount:       1000.00,
		InvoiceIDs:        []string{uuid.New().String()},
	})
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	// List from tenant B should see 0 claims
	tenantB := uuid.New().String()
	ctxB := testContext(tenantB, uuid.New().String())
	list, err := svc.ListInsuranceClaims(ctxB, &ClaimListCriteria{Page: 1, Limit: 20})
	if err != nil {
		t.Fatalf("ListInsuranceClaims() error = %v", err)
	}
	if list.Total != 0 {
		t.Errorf("total = %d, want 0 (tenant isolation)", list.Total)
	}
}

func TestUploadClaimDocument_StorageNotConfigured(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	ctx := testContext(uuid.New().String(), uuid.New().String())

	// Create a claim first so the upload reaches the storage check
	claim, err := svc.CreateInsuranceClaim(ctx, &CreateInsuranceClaimRequest{
		PatientID:         uuid.New().String(),
		InsurancePolicyID: "POL-12345",
		ClaimAmount:       5000.00,
		InvoiceIDs:        []string{uuid.New().String()},
	})
	if err != nil {
		t.Fatalf("setup error: %v", err)
	}

	// Force storage to nil
	svc.storage = nil

	_, err = svc.UploadClaimDocument(ctx, claim.ID.String(), &UploadClaimDocumentRequest{
		FileName:     "test.pdf",
		DocumentType: "medical_report",
		Data:         []byte("test data"),
	})
	if err == nil {
		t.Fatal("expected error when storage not configured")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.FailedPrecondition {
		t.Errorf("expected FailedPrecondition, got %v", err)
	}
}

// ================== Missing-Tenant Test ==================

func TestCreateInvoice_MissingTenant(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	// Authenticated user without a tenant: the tenant is derived from the
	// user, so there is none to use.
	ctx := context.Background()
	ctx = bauth.WithUserContext(ctx, &bauth.UserContext{
		UserID: uuid.New().String(),
		Role:   "admin",
	})

	req := &CreateInvoiceRequest{
		PatientID:   uuid.New().String(),
		InvoiceDate: "2026-03-01",
		DueDate:     "2026-03-15",
		Items: []CreateInvoiceItemRequest{
			{Description: "Test", Quantity: 1, UnitPrice: 100.00},
		},
	}

	_, err = svc.CreateInvoice(ctx, req)
	if err == nil {
		t.Fatal("expected error for missing tenant")
	}
	if e, ok := err.(*errs.Error); !ok || e.Code != errs.PermissionDenied {
		t.Errorf("expected PermissionDenied, got %v", err)
	}
}
