// Package billing provides the billing service implementation.
package billing

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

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
		if errors.Is(err, sql.ErrNoRows) {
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
		if errors.Is(err, sql.ErrNoRows) {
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
		if errors.Is(err, sql.ErrNoRows) {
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
		if errors.Is(err, sql.ErrNoRows) {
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

// GetInvoicePDF generates an invoice PDF via Gotenberg and uploads it to Supabase Storage.
//
//encore:api method=GET path=/billing/invoices/:id/pdf
func (s *Service) GetInvoicePDF(ctx context.Context, id string) (*InvoicePDFResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	invID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid invoice ID"}
	}

	inv, err := s.getInvoiceByID(ctx, tenantID, invID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "invoice not found"}
		}
		return nil, err
	}

	if s.gotenberg == nil {
		return nil, &errs.Error{Code: errs.FailedPrecondition, Message: "PDF generation not configured"}
	}
	if s.storage == nil {
		return nil, &errs.Error{Code: errs.FailedPrecondition, Message: "storage not configured"}
	}

	items, err := s.getInvoiceItems(ctx, tenantID, invID)
	if err != nil {
		return nil, fmt.Errorf("failed to load invoice items: %w", err)
	}

	html := buildInvoiceHTML(inv, items)
	pdfData, err := s.gotenberg.ConvertHTML(ctx, html)
	if err != nil {
		return nil, fmt.Errorf("failed to generate PDF: %w", err)
	}

	bucket := "invoice-pdfs"
	storagePath := fmt.Sprintf("%s/%s.pdf", tenantID.String(), invID.String())

	if err := s.storage.UploadFile(ctx, bucket, storagePath, pdfData, "application/pdf"); err != nil {
		return nil, fmt.Errorf("failed to upload PDF: %w", err)
	}

	fileURL, err := s.storage.CreateSignedURL(ctx, bucket, storagePath, 3600)
	if err != nil {
		return nil, fmt.Errorf("failed to generate download URL: %w", err)
	}

	expiresAt := time.Now().Add(time.Hour)
	return &InvoicePDFResponse{
		FileURL:     fileURL,
		ContentType: "application/pdf",
		FileName:    fmt.Sprintf("%s.pdf", inv.InvoiceNumber),
		ExpiresAt:   &expiresAt,
	}, nil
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
		SELECT id, tenant_id, invoice_number, patient_id, invoice_date::text, due_date::text,
			subtotal, tax_amount, discount_amount, total_amount, amount_paid, balance_due,
			status, currency, notes, created_at, updated_at, created_by, updated_by
		FROM invoices WHERE tenant_id = $1
	`
	args := []any{tenantID}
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

func (s *Service) getInvoiceItems(ctx context.Context, tenantID, invID uuid.UUID) ([]InvoiceItem, error) {
	query := `
		SELECT id, invoice_id, tenant_id, description, quantity, unit_price,
			tax_percent, tax_amount, discount_amount, total
		FROM invoice_items WHERE invoice_id = $1 AND tenant_id = $2
	`
	rows, err := s.db.Query(ctx, query, invID, tenantID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var items []InvoiceItem
	for rows.Next() {
		var item InvoiceItem
		err := rows.Scan(
			&item.ID, &item.InvoiceID, &item.TenantID, &item.Description,
			&item.Quantity, &item.UnitPrice, &item.TaxPercent, &item.TaxAmount,
			&item.DiscountAmount, &item.Total,
		)
		if err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, nil
}

func buildInvoiceHTML(inv *Invoice, items []InvoiceItem) string {
	var sb strings.Builder
	sb.WriteString(`<!DOCTYPE html>
<html>
<head>
	<meta charset="UTF-8">
	<title>Invoice ` + inv.InvoiceNumber + `</title>
	<style>
		body { font-family: Arial, sans-serif; margin: 40px; }
		h1 { color: #333; }
		table { width: 100%; border-collapse: collapse; margin-top: 20px; }
		th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
		th { background-color: #f4f4f4; }
		.total { font-weight: bold; }
	</style>
</head>
<body>
	<h1>Invoice ` + inv.InvoiceNumber + `</h1>
	<p>Date: ` + inv.InvoiceDate + `</p>
	<p>Due Date: ` + inv.DueDate + `</p>
	<table>
		<tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Tax</th><th>Total</th></tr>`)

	for _, item := range items {
		qty := float64(item.Quantity) / 100
		price := float64(item.UnitPrice) / 100
		tax := float64(item.TaxAmount) / 100
		total := float64(item.Total) / 100
		sb.WriteString(fmt.Sprintf(
			`<tr><td>%s</td><td>%.2f</td><td>%.2f</td><td>%.2f</td><td>%.2f</td></tr>`,
			item.Description, qty, price, tax, total,
		))
	}

	sb.WriteString(fmt.Sprintf(`</table>
	<p class="total">Subtotal: %.2f INR</p>
	<p class="total">Tax: %.2f INR</p>
	<p class="total">Discount: %.2f INR</p>
	<p class="total">Total: %.2f INR</p>
	<p class="total">Balance Due: %.2f INR</p>
</body>
</html>`,
		float64(inv.Subtotal)/100,
		float64(inv.TaxAmount)/100,
		float64(inv.DiscountAmount)/100,
		float64(inv.TotalAmount)/100,
		float64(inv.BalanceDue)/100,
	))

	return sb.String()
}
