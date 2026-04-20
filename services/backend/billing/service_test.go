package billing

import (
	"context"
	"testing"

	"github.com/google/uuid"

	bauth "backend/auth"
	"backend/tenant"
)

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
	return ctx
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

func TestRecordPayment_Success(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	tenantID := uuid.New().String()
	userID := uuid.New().String()
	ctx := testContext(tenantID, userID)

	patientID := uuid.New().String()
	// Create invoice first with a single item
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

	// Pay the full amount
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

	// Verify invoice was updated to paid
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
