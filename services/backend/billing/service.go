// Package billing provides the billing service implementation.
package billing

import (
	"context"
	"database/sql"
	"fmt"
	"time"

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
	db     *sqldb.Database
	logger *auditlog.Logger
}

var dbBilling = sqldb.NewDatabase("billing", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the billing service with its database.
func initService() (*Service, error) {
	return &Service{
		db:     dbBilling,
		logger: auditlog.NewLogger(dbBilling),
	}, nil
}

// ================== Invoice Endpoints ==================

// CreateInvoice creates a new invoice in draft status.
//
//encore:api method=POST path=/billing/invoices
func (s *Service) CreateInvoice(ctx context.Context, req *CreateInvoiceRequest) (*Invoice, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	patientID, err := uuid.Parse(req.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}

	if len(req.Items) == 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "at least one item is required"}
	}

	currency := "INR"
	if req.Currency != nil {
		currency = *req.Currency
	}

	// Convert items to internal representation
	var items []InvoiceItem
	for i, ri := range req.Items {
		if ri.Description == "" {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: fmt.Sprintf("item[%d].description is required", i)}
		}
		if ri.Quantity <= 0 {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: fmt.Sprintf("item[%d].quantity must be positive", i)}
		}
		if ri.UnitPrice < 0 {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: fmt.Sprintf("item[%d].unit_price cannot be negative", i)}
		}
		taxPct := 1800 // 18% default in basis points
		if ri.TaxPercent != nil {
			taxPct = int((*ri.TaxPercent) * 100)
		}
		disc := int64(0)
		if ri.DiscountAmount != nil {
			disc = RupeesToPaisa(*ri.DiscountAmount)
		}
		item := InvoiceItem{
			ID:             fmt.Sprintf("item_%03d", i+1),
			Description:    ri.Description,
			Quantity:       int64(ri.Quantity * 100),
			UnitPrice:      RupeesToPaisa(ri.UnitPrice),
			TaxPercent:     int64(taxPct),
			DiscountAmount: disc,
		}
		item.ComputeItemTotals()
		items = append(items, item)
	}

	inv := &Invoice{
		ID:          uuid.New(),
		TenantID:    tenantID,
		PatientID:   patientID,
		InvoiceDate: req.InvoiceDate,
		DueDate:     req.DueDate,
		Status:      InvoiceStatusDraft,
		Currency:    currency,
		Notes:       req.Notes,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
		CreatedBy:   getUserID(ctx),
		UpdatedBy:   getUserID(ctx),
	}

	if req.DiscountAmount != nil {
		inv.DiscountAmount = RupeesToPaisa(*req.DiscountAmount)
	}

	ComputeInvoiceTotals(inv, items)

	// Generate invoice number via sequence
	var seq int
	err = s.db.QueryRow(ctx,
		"SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM '\\d+$') AS INTEGER)),0)+1 FROM invoices WHERE tenant_id=$1",
		tenantID,
	).Scan(&seq)
	if err != nil {
		seq = 1
	}
	inv.InvoiceNumber = GenerateInvoiceNumber(seq)

	if err := inv.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	// Insert invoice + items in transaction
	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	insertInv := `
		INSERT INTO invoices (
			id, tenant_id, invoice_number, patient_id, invoice_date, due_date,
			subtotal, tax_amount, discount_amount, total_amount, amount_paid, balance_due,
			status, currency, notes, created_at, updated_at, created_by, updated_by
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
	`
	_, err = tx.Exec(ctx, insertInv,
		inv.ID, inv.TenantID, inv.InvoiceNumber, inv.PatientID,
		inv.InvoiceDate, inv.DueDate, inv.Subtotal, inv.TaxAmount,
		inv.DiscountAmount, inv.TotalAmount, inv.AmountPaid, inv.BalanceDue,
		inv.Status, inv.Currency, inv.Notes, inv.CreatedAt, inv.UpdatedAt,
		inv.CreatedBy, inv.UpdatedBy,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to insert invoice: %w", err)
	}

	for _, item := range items {
		insertItem := `
			INSERT INTO invoice_items (
				id, invoice_id, tenant_id, description, quantity, unit_price,
				tax_percent, tax_amount, discount_amount, total
			) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
		`
		_, err = tx.Exec(ctx, insertItem,
			item.ID, inv.ID, tenantID, item.Description, item.Quantity,
			item.UnitPrice, item.TaxPercent, item.TaxAmount, item.DiscountAmount, item.Total,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to insert invoice item: %w", err)
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit: %w", err)
	}

	s.auditLog(ctx, "INVOICE_CREATED", "invoice", inv.ID, nil, inv)
	return inv, nil
}

// GetInvoice retrieves an invoice by ID.
//
//encore:api method=GET path=/billing/invoices/:id
func (s *Service) GetInvoice(ctx context.Context, id string) (*Invoice, error) {
	invID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid invoice ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	inv, err := s.getInvoiceByID(ctx, tenantID, invID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "invoice not found"}
		}
		return nil, err
	}
	return inv, nil
}

// UpdateInvoice updates a draft invoice.
//
//encore:api method=PATCH path=/billing/invoices/:id
func (s *Service) UpdateInvoice(ctx context.Context, id string, req *UpdateInvoiceRequest) (*Invoice, error) {
	invID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid invoice ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	old, err := s.getInvoiceByID(ctx, tenantID, invID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "invoice not found"}
		}
		return nil, err
	}

	if old.Status != InvoiceStatusDraft {
		return nil, &errs.Error{Code: errs.FailedPrecondition, Message: "only draft invoices can be updated"}
	}

	updated := *old
	if req.InvoiceDate != nil {
		updated.InvoiceDate = *req.InvoiceDate
	}
	if req.DueDate != nil {
		updated.DueDate = *req.DueDate
	}
	if req.Notes != nil {
		updated.Notes = req.Notes
	}
	if req.DiscountAmount != nil {
		updated.DiscountAmount = RupeesToPaisa(*req.DiscountAmount)
	}
	updated.UpdatedAt = time.Now()
	updated.UpdatedBy = getUserID(ctx)

	// If items provided, recompute totals
	if len(req.Items) > 0 {
		var items []InvoiceItem
		for i, ri := range req.Items {
			taxPct := int64(1800)
			if ri.TaxPercent != nil {
				taxPct = int64(*ri.TaxPercent * 100)
			}
			disc := int64(0)
			if ri.DiscountAmount != nil {
				disc = RupeesToPaisa(*ri.DiscountAmount)
			}
			item := InvoiceItem{
				ID:             fmt.Sprintf("item_%03d", i+1),
				Description:    ri.Description,
				Quantity:       int64(ri.Quantity * 100),
				UnitPrice:      RupeesToPaisa(ri.UnitPrice),
				TaxPercent:     taxPct,
				DiscountAmount: disc,
			}
			items = append(items, item)
		}
		ComputeInvoiceTotals(&updated, items)
	}

	query := `
		UPDATE invoices SET
			invoice_date=$1, due_date=$2, subtotal=$3, tax_amount=$4,
			discount_amount=$5, total_amount=$6, balance_due=$7,
			notes=$8, updated_at=$9, updated_by=$10
		WHERE id=$11 AND tenant_id=$12
	`
	_, err = s.db.Exec(ctx, query,
		updated.InvoiceDate, updated.DueDate, updated.Subtotal, updated.TaxAmount,
		updated.DiscountAmount, updated.TotalAmount, updated.BalanceDue,
		updated.Notes, updated.UpdatedAt, updated.UpdatedBy,
		invID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update invoice: %w", err)
	}

	s.auditLog(ctx, "INVOICE_UPDATED", "invoice", invID, old, &updated)
	return &updated, nil
}

// CancelInvoice cancels a draft or sent invoice.
//
//encore:api method=DELETE path=/billing/invoices/:id
func (s *Service) CancelInvoice(ctx context.Context, id string, req *CancelInvoiceRequest) error {
	invID, err := uuid.Parse(id)
	if err != nil {
		return &errs.Error{Code: errs.InvalidArgument, Message: "invalid invoice ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return err
	}

	old, err := s.getInvoiceByID(ctx, tenantID, invID)
	if err != nil {
		if err == sql.ErrNoRows {
			return &errs.Error{Code: errs.NotFound, Message: "invoice not found"}
		}
		return err
	}

	if !IsValidInvoiceTransition(old.Status, InvoiceStatusCancelled) {
		return &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: fmt.Sprintf("cannot cancel invoice in %s status", old.Status),
		}
	}

	now := time.Now()
	_, err = s.db.Exec(ctx,
		"UPDATE invoices SET status=$1, updated_at=$2, updated_by=$3 WHERE id=$4 AND tenant_id=$5",
		InvoiceStatusCancelled, now, getUserID(ctx), invID, tenantID,
	)
	if err != nil {
		return fmt.Errorf("failed to cancel invoice: %w", err)
	}

	s.auditLog(ctx, "INVOICE_CANCELLED", "invoice", invID, old, nil)
	return nil
}

// SendInvoice transitions a draft invoice to sent.
//
//encore:api method=POST path=/billing/invoices/:id/send
func (s *Service) SendInvoice(ctx context.Context, id string, req *SendInvoiceRequest) (*Invoice, error) {
	invID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid invoice ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	old, err := s.getInvoiceByID(ctx, tenantID, invID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "invoice not found"}
		}
		return nil, err
	}

	if !IsValidInvoiceTransition(old.Status, InvoiceStatusSent) {
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: fmt.Sprintf("cannot send invoice in %s status", old.Status),
		}
	}

	now := time.Now()
	_, err = s.db.Exec(ctx,
		"UPDATE invoices SET status=$1, updated_at=$2, updated_by=$3 WHERE id=$4 AND tenant_id=$5",
		InvoiceStatusSent, now, getUserID(ctx), invID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to send invoice: %w", err)
	}

	updated := *old
	updated.Status = InvoiceStatusSent
	updated.UpdatedAt = now
	updated.UpdatedBy = getUserID(ctx)

	s.auditLog(ctx, "INVOICE_SENT", "invoice", invID, old, &updated)
	return &updated, nil
}

// GetInvoicePDF generates invoice PDF (stub — returns metadata).
//
//encore:api method=GET path=/billing/invoices/:id/pdf
func (s *Service) GetInvoicePDF(ctx context.Context, id string) (*Invoice, error) {
	// In production, this would generate a PDF and return binary.
	// For now, return the invoice data as a placeholder.
	return s.GetInvoice(ctx, id)
}

// ListInvoices returns a filtered, paginated list of invoices.
//
//encore:api method=GET path=/billing/invoices
func (s *Service) ListInvoices(ctx context.Context, criteria *InvoiceListCriteria) (*InvoiceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &InvoiceListCriteria{Page: 1, Limit: 20}
	}
	if criteria.Limit <= 0 || criteria.Limit > 100 {
		criteria.Limit = 20
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, invoice_number, patient_id, invoice_date, due_date,
			subtotal, tax_amount, discount_amount, total_amount, amount_paid, balance_due,
			status, currency, notes, created_at, updated_at, created_by, updated_by
		FROM invoices WHERE tenant_id = $1
	`
	args := []interface{}{tenantID}
	argN := 1

	if criteria.PatientID != "" {
		argN++
		query += fmt.Sprintf(" AND patient_id = $%d", argN)
		args = append(args, criteria.PatientID)
	}
	if len(criteria.Status) > 0 {
		argN++
		query += fmt.Sprintf(" AND status = ANY($%d)", argN)
		args = append(args, criteria.Status)
	}
	if criteria.FromDate != "" {
		argN++
		query += fmt.Sprintf(" AND invoice_date >= $%d", argN)
		args = append(args, criteria.FromDate)
	}
	if criteria.ToDate != "" {
		argN++
		query += fmt.Sprintf(" AND invoice_date <= $%d", argN)
		args = append(args, criteria.ToDate)
	}
	if criteria.MinAmount != 0 {
		argN++
		query += fmt.Sprintf(" AND total_amount >= $%d", argN)
		args = append(args, RupeesToPaisa(criteria.MinAmount))
	}
	if criteria.MaxAmount != 0 {
		argN++
		query += fmt.Sprintf(" AND total_amount <= $%d", argN)
		args = append(args, RupeesToPaisa(criteria.MaxAmount))
	}
	if criteria.InvoiceNumber != "" {
		argN++
		query += fmt.Sprintf(" AND invoice_number = $%d", argN)
		args = append(args, criteria.InvoiceNumber)
	}

	query += fmt.Sprintf(" ORDER BY created_at DESC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list invoices: %w", err)
	}
	defer rows.Close()

	var invoices []Invoice
	for rows.Next() {
		var inv Invoice
		err := rows.Scan(
			&inv.ID, &inv.TenantID, &inv.InvoiceNumber, &inv.PatientID,
			&inv.InvoiceDate, &inv.DueDate, &inv.Subtotal, &inv.TaxAmount,
			&inv.DiscountAmount, &inv.TotalAmount, &inv.AmountPaid, &inv.BalanceDue,
			&inv.Status, &inv.Currency, &inv.Notes, &inv.CreatedAt, &inv.UpdatedAt,
			&inv.CreatedBy, &inv.UpdatedBy,
		)
		if err != nil {
			return nil, err
		}
		invoices = append(invoices, inv)
	}

	var total int
	err = s.db.QueryRow(ctx, "SELECT COUNT(*) FROM invoices WHERE tenant_id = $1", tenantID).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &InvoiceListResponse{
		Data:       invoices,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}

// ================== Payment Endpoints ==================

// RecordPayment records a payment against an invoice.
//
//encore:api method=POST path=/billing/payments
func (s *Service) RecordPayment(ctx context.Context, req *CreatePaymentRequest) (*Payment, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	invoiceID, err := uuid.Parse(req.InvoiceID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid invoice_id"}
	}
	if !IsValidPaymentMethod(req.Method) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid payment method"}
	}
	if req.Amount <= 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "amount must be positive"}
	}

	// Verify invoice exists and belongs to tenant
	inv, err := s.getInvoiceByID(ctx, tenantID, invoiceID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "invoice not found"}
		}
		return nil, err
	}

	amountPaisa := RupeesToPaisa(req.Amount)

	// Prevent overpayment
	if amountPaisa > inv.BalanceDue {
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: fmt.Sprintf("payment amount (%d paisa) exceeds balance due (%d paisa)", amountPaisa, inv.BalanceDue),
		}
	}

	payment := &Payment{
		ID:            uuid.New(),
		TenantID:      tenantID,
		InvoiceID:     invoiceID,
		PatientID:     inv.PatientID,
		Amount:        amountPaisa,
		Method:        PaymentMethod(req.Method),
		TransactionID: req.TransactionID,
		PaymentDate:   req.PaymentDate,
		Status:        PaymentStatusCompleted,
		Notes:         req.Notes,
		CreatedAt:     time.Now(),
		CreatedBy:     getUserID(ctx),
	}

	if err := payment.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	insertPay := `
		INSERT INTO payments (
			id, tenant_id, invoice_id, patient_id, amount, method, transaction_id,
			payment_date, status, notes, created_at, created_by
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
	`
	_, err = tx.Exec(ctx, insertPay,
		payment.ID, payment.TenantID, payment.InvoiceID, payment.PatientID,
		payment.Amount, payment.Method, payment.TransactionID,
		payment.PaymentDate, payment.Status, payment.Notes,
		payment.CreatedAt, payment.CreatedBy,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to insert payment: %w", err)
	}

	// Update invoice paid amount and status
	newAmountPaid := inv.AmountPaid + amountPaisa
	newBalance := inv.TotalAmount - newAmountPaid
	newStatus := InvoiceStatusPartial
	if newBalance <= 0 {
		newStatus = InvoiceStatusPaid
		newBalance = 0
	}

	_, err = tx.Exec(ctx,
		"UPDATE invoices SET amount_paid=$1, balance_due=$2, status=$3, updated_at=$4, updated_by=$5 WHERE id=$6 AND tenant_id=$7",
		newAmountPaid, newBalance, newStatus, time.Now(), getUserID(ctx), invoiceID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update invoice: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit: %w", err)
	}

	s.auditLog(ctx, "PAYMENT_RECORDED", "payment", payment.ID, nil, payment)
	return payment, nil
}

// GetPayment retrieves a payment by ID.
//
//encore:api method=GET path=/billing/payments/:id
func (s *Service) GetPayment(ctx context.Context, id string) (*Payment, error) {
	payID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid payment ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	pay, err := s.getPaymentByID(ctx, tenantID, payID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "payment not found"}
		}
		return nil, err
	}
	return pay, nil
}

// RefundPayment processes a refund for a payment.
//
//encore:api method=POST path=/billing/payments/:id/refund
func (s *Service) RefundPayment(ctx context.Context, id string, req *RefundRequest) (*Payment, error) {
	payID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid payment ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if req.Amount <= 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "refund amount must be positive"}
	}
	if req.Reason == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "refund reason is required"}
	}

	pay, err := s.getPaymentByID(ctx, tenantID, payID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "payment not found"}
		}
		return nil, err
	}

	refundPaisa := RupeesToPaisa(req.Amount)
	if refundPaisa > pay.Amount-pay.RefundAmount {
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: "refund amount exceeds refundable balance",
		}
	}

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	defer tx.Rollback()

	newRefundTotal := pay.RefundAmount + refundPaisa
	newStatus := pay.Status
	if newRefundTotal >= pay.Amount {
		newStatus = PaymentStatusRefunded
	}
	reason := req.Reason

	_, err = tx.Exec(ctx,
		"UPDATE payments SET refund_amount=$1, refund_reason=$2, status=$3 WHERE id=$4 AND tenant_id=$5",
		newRefundTotal, &reason, newStatus, payID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update payment: %w", err)
	}

	// Update invoice: decrease amount_paid, increase balance_due
	_, err = tx.Exec(ctx,
		`UPDATE invoices SET
			amount_paid = amount_paid - $1,
			balance_due = balance_due + $1,
			status = CASE WHEN balance_due + $1 >= total_amount THEN 'refunded' ELSE status END,
			updated_at = $2, updated_by = $3
		WHERE id = $4 AND tenant_id = $5`,
		refundPaisa, time.Now(), getUserID(ctx), pay.InvoiceID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update invoice for refund: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit: %w", err)
	}

	pay.RefundAmount = newRefundTotal
	pay.RefundReason = &reason
	pay.Status = newStatus

	s.auditLog(ctx, "PAYMENT_REFUNDED", "payment", payID, nil, pay)
	return pay, nil
}

// ListPayments returns a filtered, paginated list of payments.
//
//encore:api method=GET path=/billing/payments
func (s *Service) ListPayments(ctx context.Context, criteria *PaymentListCriteria) (*PaymentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &PaymentListCriteria{Page: 1, Limit: 20}
	}
	if criteria.Limit <= 0 || criteria.Limit > 100 {
		criteria.Limit = 20
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, invoice_id, patient_id, amount, method, transaction_id,
			payment_date, status, refund_amount, refund_reason, notes, created_at, created_by
		FROM payments WHERE tenant_id = $1
	`
	args := []interface{}{tenantID}
	argN := 1

	if criteria.InvoiceID != "" {
		argN++
		query += fmt.Sprintf(" AND invoice_id = $%d", argN)
		args = append(args, criteria.InvoiceID)
	}
	if criteria.PatientID != "" {
		argN++
		query += fmt.Sprintf(" AND patient_id = $%d", argN)
		args = append(args, criteria.PatientID)
	}
	if criteria.Method != "" {
		argN++
		query += fmt.Sprintf(" AND method = $%d", argN)
		args = append(args, criteria.Method)
	}
	if criteria.FromDate != "" {
		argN++
		query += fmt.Sprintf(" AND payment_date >= $%d", argN)
		args = append(args, criteria.FromDate)
	}
	if criteria.ToDate != "" {
		argN++
		query += fmt.Sprintf(" AND payment_date <= $%d", argN)
		args = append(args, criteria.ToDate)
	}

	query += fmt.Sprintf(" ORDER BY created_at DESC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list payments: %w", err)
	}
	defer rows.Close()

	var payments []Payment
	for rows.Next() {
		var p Payment
		err := rows.Scan(
			&p.ID, &p.TenantID, &p.InvoiceID, &p.PatientID, &p.Amount,
			&p.Method, &p.TransactionID, &p.PaymentDate, &p.Status,
			&p.RefundAmount, &p.RefundReason, &p.Notes, &p.CreatedAt, &p.CreatedBy,
		)
		if err != nil {
			return nil, err
		}
		payments = append(payments, p)
	}

	var total int
	err = s.db.QueryRow(ctx, "SELECT COUNT(*) FROM payments WHERE tenant_id = $1", tenantID).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &PaymentListResponse{
		Data:       payments,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}

// ================== Insurance Claim Endpoints ==================

// CreateInsuranceClaim creates a new insurance claim.
//
//encore:api method=POST path=/billing/insurance-claims
func (s *Service) CreateInsuranceClaim(ctx context.Context, req *CreateInsuranceClaimRequest) (*InsuranceClaim, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	patientID, err := uuid.Parse(req.PatientID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid patient_id"}
	}
	if req.InsurancePolicyID == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "insurance_policy_id is required"}
	}
	if len(req.InvoiceIDs) == 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "at least one invoice_id is required"}
	}
	if req.ClaimAmount <= 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "claim_amount must be positive"}
	}

	// Generate claim number
	var seq int
	err = s.db.QueryRow(ctx,
		"SELECT COALESCE(MAX(CAST(SUBSTRING(claim_number FROM '\\d+$') AS INTEGER)),0)+1 FROM insurance_claims WHERE tenant_id=$1",
		tenantID,
	).Scan(&seq)
	if err != nil {
		seq = 1
	}

	now := time.Now()
	claim := &InsuranceClaim{
		ID:                uuid.New(),
		TenantID:          tenantID,
		ClaimNumber:       GenerateClaimNumber(seq),
		PatientID:         patientID,
		InsurancePolicyID: req.InsurancePolicyID,
		ClaimAmount:       RupeesToPaisa(req.ClaimAmount),
		Status:            ClaimStatusDraft,
		SubmissionDate:    now.Format("2006-01-02"),
		Notes:             req.Notes,
		InvoiceIDs:        req.InvoiceIDs,
		CreatedAt:         now,
		UpdatedAt:         now,
		CreatedBy:         getUserID(ctx),
		UpdatedBy:         getUserID(ctx),
	}

	if err := claim.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	insertClaim := `
		INSERT INTO insurance_claims (
			id, tenant_id, claim_number, patient_id, insurance_policy_id,
			claim_amount, approved_amount, status, submission_date,
			resubmission_count, notes, created_at, updated_at, created_by, updated_by
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
	`
	_, err = s.db.Exec(ctx, insertClaim,
		claim.ID, claim.TenantID, claim.ClaimNumber, claim.PatientID,
		claim.InsurancePolicyID, claim.ClaimAmount, claim.ApprovedAmount,
		claim.Status, claim.SubmissionDate, claim.ResubmissionCount,
		claim.Notes, claim.CreatedAt, claim.UpdatedAt, claim.CreatedBy, claim.UpdatedBy,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create insurance claim: %w", err)
	}

	s.auditLog(ctx, "INSURANCE_CLAIM_CREATED", "insurance_claim", claim.ID, nil, claim)
	return claim, nil
}

// GetInsuranceClaim retrieves an insurance claim by ID.
//
//encore:api method=GET path=/billing/insurance-claims/:id
func (s *Service) GetInsuranceClaim(ctx context.Context, id string) (*InsuranceClaim, error) {
	claimID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	claim, err := s.getClaimByID(ctx, tenantID, claimID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "insurance claim not found"}
		}
		return nil, err
	}
	return claim, nil
}

// UpdateInsuranceClaim updates an insurance claim.
//
//encore:api method=PATCH path=/billing/insurance-claims/:id
func (s *Service) UpdateInsuranceClaim(ctx context.Context, id string, req *UpdateInsuranceClaimRequest) (*InsuranceClaim, error) {
	claimID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	old, err := s.getClaimByID(ctx, tenantID, claimID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "insurance claim not found"}
		}
		return nil, err
	}

	updated := *old
	if req.ClaimAmount != nil {
		updated.ClaimAmount = RupeesToPaisa(*req.ClaimAmount)
	}
	if req.Notes != nil {
		updated.Notes = req.Notes
	}
	updated.UpdatedAt = time.Now()
	updated.UpdatedBy = getUserID(ctx)

	_, err = s.db.Exec(ctx,
		"UPDATE insurance_claims SET claim_amount=$1, notes=$2, updated_at=$3, updated_by=$4 WHERE id=$5 AND tenant_id=$6",
		updated.ClaimAmount, updated.Notes, updated.UpdatedAt, updated.UpdatedBy, claimID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update insurance claim: %w", err)
	}

	s.auditLog(ctx, "INSURANCE_CLAIM_UPDATED", "insurance_claim", claimID, old, &updated)
	return &updated, nil
}

// UpdateClaimStatus changes insurance claim status with state machine validation.
//
//encore:api method=PATCH path=/billing/insurance-claims/:id/status
func (s *Service) UpdateClaimStatus(ctx context.Context, id string, req *UpdateClaimStatusRequest) (*InsuranceClaim, error) {
	claimID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if !IsValidClaimStatus(req.Status) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim status"}
	}

	old, err := s.getClaimByID(ctx, tenantID, claimID)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, &errs.Error{Code: errs.NotFound, Message: "insurance claim not found"}
		}
		return nil, err
	}

	newStatus := ClaimStatus(req.Status)
	if !IsValidClaimTransition(old.Status, newStatus) {
		return nil, &errs.Error{
			Code:    errs.FailedPrecondition,
			Message: fmt.Sprintf("invalid claim status transition from %s to %s", old.Status, newStatus),
		}
	}

	updated := *old
	updated.Status = newStatus
	updated.UpdatedAt = time.Now()
	updated.UpdatedBy = getUserID(ctx)

	if req.ApprovedAmount != nil {
		updated.ApprovedAmount = RupeesToPaisa(*req.ApprovedAmount)
	}
	if req.RejectionReason != nil {
		updated.RejectionReason = req.RejectionReason
	}
	if newStatus == ClaimStatusResubmitted {
		updated.ResubmissionCount++
	}
	if newStatus == ClaimStatusApproved {
		now := time.Now().Format("2006-01-02")
		updated.ApprovalDate = &now
	}

	_, err = s.db.Exec(ctx,
		`UPDATE insurance_claims SET
			status=$1, approved_amount=$2, rejection_reason=$3, resubmission_count=$4,
			approval_date=$5, notes=$6, updated_at=$7, updated_by=$8
		WHERE id=$9 AND tenant_id=$10`,
		updated.Status, updated.ApprovedAmount, updated.RejectionReason,
		updated.ResubmissionCount, updated.ApprovalDate, updated.Notes,
		updated.UpdatedAt, updated.UpdatedBy, claimID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update claim status: %w", err)
	}

	s.auditLog(ctx, "INSURANCE_CLAIM_STATUS_CHANGED", "insurance_claim", claimID, old, &updated)
	return &updated, nil
}

// UploadClaimDocument uploads a document for a claim (stub).
//
//encore:api method=POST path=/billing/insurance-claims/:id/documents
func (s *Service) UploadClaimDocument(ctx context.Context, id string) (*ClaimDocument, error) {
	// In production, this would handle multipart/form-data upload to storage.
	// Stub implementation for API contract compliance.
	_, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid claim ID"}
	}

	_, err = requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	return &ClaimDocument{
		ID:           uuid.New().String(),
		ClaimID:      id,
		DocumentType: "other",
		FileName:     "placeholder.pdf",
		FileURL:      "",
		UploadedAt:   time.Now(),
	}, nil
}

// ListInsuranceClaims returns a filtered, paginated list of claims.
//
//encore:api method=GET path=/billing/insurance-claims
func (s *Service) ListInsuranceClaims(ctx context.Context, criteria *ClaimListCriteria) (*ClaimListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &ClaimListCriteria{Page: 1, Limit: 20}
	}
	if criteria.Limit <= 0 || criteria.Limit > 100 {
		criteria.Limit = 20
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, claim_number, patient_id, insurance_policy_id,
			claim_amount, approved_amount, status, submission_date, approval_date,
			rejection_reason, resubmission_count, notes, created_at, updated_at,
			created_by, updated_by
		FROM insurance_claims WHERE tenant_id = $1
	`
	args := []interface{}{tenantID}
	argN := 1

	if criteria.PatientID != "" {
		argN++
		query += fmt.Sprintf(" AND patient_id = $%d", argN)
		args = append(args, criteria.PatientID)
	}
	if len(criteria.Status) > 0 {
		argN++
		query += fmt.Sprintf(" AND status = ANY($%d)", argN)
		args = append(args, criteria.Status)
	}
	if criteria.ClaimNumber != "" {
		argN++
		query += fmt.Sprintf(" AND claim_number = $%d", argN)
		args = append(args, criteria.ClaimNumber)
	}

	query += fmt.Sprintf(" ORDER BY created_at DESC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list claims: %w", err)
	}
	defer rows.Close()

	var claims []InsuranceClaim
	for rows.Next() {
		var c InsuranceClaim
		err := rows.Scan(
			&c.ID, &c.TenantID, &c.ClaimNumber, &c.PatientID, &c.InsurancePolicyID,
			&c.ClaimAmount, &c.ApprovedAmount, &c.Status, &c.SubmissionDate,
			&c.ApprovalDate, &c.RejectionReason, &c.ResubmissionCount, &c.Notes,
			&c.CreatedAt, &c.UpdatedAt, &c.CreatedBy, &c.UpdatedBy,
		)
		if err != nil {
			return nil, err
		}
		claims = append(claims, c)
	}

	var total int
	err = s.db.QueryRow(ctx, "SELECT COUNT(*) FROM insurance_claims WHERE tenant_id = $1", tenantID).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &ClaimListResponse{
		Data:       claims,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}

// ================== Report Endpoints ==================

// GetBillingSummary returns billing summary for a date range.
//
//encore:api method=GET path=/billing/reports/summary
func (s *Service) GetBillingSummary(ctx context.Context, req *BillingSummaryRequest) (*BillingSummaryReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if req.FromDate == "" || req.ToDate == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "from_date and to_date are required"}
	}

	report := &BillingSummaryReport{
		FromDate: req.FromDate,
		ToDate:   req.ToDate,
	}

	// Aggregated totals
	summaryQuery := `
		SELECT
			COALESCE(SUM(total_amount), 0),
			COALESCE(SUM(amount_paid), 0),
			COALESCE(SUM(balance_due), 0),
			COUNT(*),
			COALESCE(SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END), 0),
			COALESCE(SUM(CASE WHEN status = 'overdue' THEN 1 ELSE 0 END), 0)
		FROM invoices
		WHERE tenant_id = $1 AND invoice_date >= $2 AND invoice_date <= $3
	`
	err = s.db.QueryRow(ctx, summaryQuery, tenantID, req.FromDate, req.ToDate).Scan(
		&report.TotalInvoiced, &report.TotalPaid, &report.TotalOutstanding,
		&report.InvoiceCount, &report.PaidInvoiceCount, &report.OverdueInvoiceCount,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to query billing summary: %w", err)
	}

	// Refund total
	err = s.db.QueryRow(ctx,
		`SELECT COALESCE(SUM(refund_amount), 0) FROM payments
		 WHERE tenant_id = $1 AND payment_date >= $2 AND payment_date <= $3`,
		tenantID, req.FromDate, req.ToDate,
	).Scan(&report.TotalRefunded)
	if err != nil {
		report.TotalRefunded = 0
	}

	// Daily breakdown
	dailyQuery := `
		SELECT invoice_date,
			COALESCE(SUM(total_amount), 0),
			COALESCE(SUM(amount_paid), 0),
			COALESCE(SUM(balance_due), 0),
			COUNT(*)
		FROM invoices
		WHERE tenant_id = $1 AND invoice_date >= $2 AND invoice_date <= $3
		GROUP BY invoice_date
		ORDER BY invoice_date
	`
	rows, err := s.db.Query(ctx, dailyQuery, tenantID, req.FromDate, req.ToDate)
	if err != nil {
		return report, nil // Return summary without breakdown
	}
	defer rows.Close()

	for rows.Next() {
		var d DailyBillingSummary
		if err := rows.Scan(&d.Date, &d.Invoiced, &d.Paid, &d.Outstanding, &d.InvoiceCount); err != nil {
			continue
		}
		report.DailyBreakdown = append(report.DailyBreakdown, d)
	}

	return report, nil
}

// ================== Helpers ==================

func (s *Service) getInvoiceByID(ctx context.Context, tenantID uuid.UUID, invID uuid.UUID) (*Invoice, error) {
	query := `
		SELECT id, tenant_id, invoice_number, patient_id, invoice_date, due_date,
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
			payment_date, status, refund_amount, refund_reason, notes, created_at, created_by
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

func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal interface{}) {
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

