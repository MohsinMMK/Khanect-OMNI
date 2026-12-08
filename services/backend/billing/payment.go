// Package billing provides the billing service implementation.
package billing

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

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
		if errors.Is(err, sql.ErrNoRows) {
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
	if s.logger != nil {
		s.logger.LogDataWrite(ctx, "payment", payment.ID, payment)
	}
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
		if errors.Is(err, sql.ErrNoRows) {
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
		if errors.Is(err, sql.ErrNoRows) {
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
	if s.logger != nil {
		s.logger.LogDataWrite(ctx, "payment", payID, pay)
	}
	return pay, nil
}

// GetPaymentLedger returns a chronological, immutable payment ledger for a tenant.
// The ledger includes payment entries and synthesized refund entries.
//
//encore:api method=GET path=/billing/ledger
func (s *Service) GetPaymentLedger(ctx context.Context, criteria *PaymentLedgerCriteria) (*PaymentLedgerResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &PaymentLedgerCriteria{Page: 1, Limit: 50}
	}
	if criteria.Limit <= 0 || criteria.Limit > 200 {
		criteria.Limit = 50
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}

	query := `
		SELECT id, tenant_id, invoice_id, patient_id, amount, method, transaction_id,
			payment_date::text, status, refund_amount, refund_reason, notes, created_at, created_by
		FROM payments WHERE tenant_id = $1
		ORDER BY created_at ASC, id ASC
	`
	rows, err := s.db.Query(ctx, query, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to query ledger: %w", err)
	}
	defer rows.Close()

	var entries []LedgerEntry
	var runningBalance int64
	refundNS := uuid.MustParse("6ba7b810-9dad-11d1-80b4-00c04fd430c8")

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

		runningBalance += p.Amount
		entries = append(entries, LedgerEntry{
			ID:             p.ID,
			Type:           LedgerEntryTypePayment,
			Amount:         p.Amount,
			Method:         p.Method,
			InvoiceID:      p.InvoiceID,
			PatientID:      p.PatientID,
			CreatedBy:      p.CreatedBy,
			CreatedAt:      p.CreatedAt,
			Notes:          p.Notes,
			RunningBalance: runningBalance,
		})

		if p.RefundAmount > 0 {
			runningBalance -= p.RefundAmount
			refundID := uuid.NewSHA1(refundNS, []byte(p.ID.String()+"-refund"))
			entries = append(entries, LedgerEntry{
				ID:             refundID,
				Type:           LedgerEntryTypeRefund,
				Amount:         p.RefundAmount,
				Method:         p.Method,
				InvoiceID:      p.InvoiceID,
				PatientID:      p.PatientID,
				CreatedBy:      p.CreatedBy,
				CreatedAt:      p.CreatedAt,
				Notes:          p.RefundReason,
				RunningBalance: runningBalance,
			})
		}
	}

	// Apply pagination in-memory
	total := len(entries)
	start := (criteria.Page - 1) * criteria.Limit
	end := start + criteria.Limit
	if start > total {
		start = total
	}
	if end > total {
		end = total
	}
	var paginated []LedgerEntry
	if start < end {
		paginated = entries[start:end]
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &PaymentLedgerResponse{
		Data:       paginated,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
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
			payment_date::text, status, refund_amount, refund_reason, notes, created_at, created_by
		FROM payments WHERE tenant_id = $1
	`
	args := []any{tenantID}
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
