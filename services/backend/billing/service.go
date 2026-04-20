// Package billing provides the billing service implementation.
package billing

import (
	"context"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/auditlog"
	"backend/tenant"
)

// Service provides billing operations.
//
//encore:service
type Service struct {
	db        *sqldb.Database
	logger    *auditlog.Logger
	storage   *StorageClient
	gotenberg *GotenbergClient
}

var dbBilling = sqldb.NewDatabase("billing", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the billing service with its database and external clients.
func initService() (*Service, error) {
	storageClient, _ := NewStorageClientFromEnv()
	gotenbergClient := NewGotenbergClientFromEnv()

	return &Service{
		db:        dbBilling,
		logger:    auditlog.NewLogger(dbBilling),
		storage:   storageClient,
		gotenberg: gotenbergClient,
	}, nil
}

// ================== Helpers ==================

func (s *Service) getInvoiceByID(ctx context.Context, tenantID uuid.UUID, invID uuid.UUID) (*Invoice, error) {
	query := `
		SELECT id, tenant_id, invoice_number, patient_id, invoice_date::text, due_date::text,
			subtotal, tax_amount, discount_amount, total_amount, amount_paid, balance_due,
			status, currency, notes, created_at, updated_at, created_by, updated_by
		FROM invoices WHERE id = $1 AND tenant_id = $2
	`
	var inv Invoice
	err := s.db.QueryRow(ctx, query, invID, tenantID).Scan(
		&inv.ID, &inv.TenantID, &inv.InvoiceNumber, &inv.PatientID,
		&inv.InvoiceDate, &inv.DueDate, &inv.Subtotal, &inv.TaxAmount,
		&inv.DiscountAmount, &inv.TotalAmount, &inv.AmountPaid, &inv.BalanceDue,
		&inv.Status, &inv.Currency, &inv.Notes, &inv.CreatedAt, &inv.UpdatedAt,
		&inv.CreatedBy, &inv.UpdatedBy,
	)
	if err != nil {
		return nil, err
	}
	return &inv, nil
}

func (s *Service) getPaymentByID(ctx context.Context, tenantID uuid.UUID, payID uuid.UUID) (*Payment, error) {
	query := `
		SELECT id, tenant_id, invoice_id, patient_id, amount, method, transaction_id,
			payment_date::text, status, refund_amount, refund_reason, notes, created_at, created_by
		FROM payments WHERE id = $1 AND tenant_id = $2
	`
	var p Payment
	err := s.db.QueryRow(ctx, query, payID, tenantID).Scan(
		&p.ID, &p.TenantID, &p.InvoiceID, &p.PatientID, &p.Amount,
		&p.Method, &p.TransactionID, &p.PaymentDate, &p.Status,
		&p.RefundAmount, &p.RefundReason, &p.Notes, &p.CreatedAt, &p.CreatedBy,
	)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (s *Service) getClaimByID(ctx context.Context, tenantID uuid.UUID, claimID uuid.UUID) (*InsuranceClaim, error) {
	query := `
		SELECT id, tenant_id, claim_number, patient_id, insurance_policy_id,
			claim_amount, approved_amount, status, submission_date, approval_date,
			rejection_reason, resubmission_count, notes, created_at, updated_at,
			created_by, updated_by
		FROM insurance_claims WHERE id = $1 AND tenant_id = $2
	`
	var c InsuranceClaim
	err := s.db.QueryRow(ctx, query, claimID, tenantID).Scan(
		&c.ID, &c.TenantID, &c.ClaimNumber, &c.PatientID, &c.InsurancePolicyID,
		&c.ClaimAmount, &c.ApprovedAmount, &c.Status, &c.SubmissionDate,
		&c.ApprovalDate, &c.RejectionReason, &c.ResubmissionCount, &c.Notes,
		&c.CreatedAt, &c.UpdatedAt, &c.CreatedBy, &c.UpdatedBy,
	)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal any) {
	if s.logger == nil {
		return
	}

	// Determine the type of audit log based on old/new values
	if oldVal == nil && newVal != nil {
		// Create operation
		s.logger.LogCreate(ctx, action, resourceType, entityID, newVal)
	} else if oldVal != nil && newVal == nil {
		// Delete operation
		s.logger.LogDelete(ctx, action, resourceType, entityID, oldVal)
	} else {
		// Update operation
		s.logger.LogUpdate(ctx, action, resourceType, entityID, oldVal, newVal)
	}
}

func (s *Service) auditLogRead(ctx context.Context, action string, resourceType string, entityID uuid.UUID) {
	if s.logger == nil {
		return
	}
	s.logger.LogRead(ctx, action, resourceType, entityID)
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	tenantID := tenant.GetTenantID(ctx)
	if tenantID == "" {
		return uuid.Nil, &errs.Error{Code: errs.PermissionDenied, Message: "tenant context required"}
	}
	return uuid.Parse(tenantID)
}

func getUserID(ctx context.Context) uuid.UUID {
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}
