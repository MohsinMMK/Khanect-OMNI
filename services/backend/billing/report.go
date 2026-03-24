// Package billing provides the billing service implementation.
package billing

import (
	"context"
	"fmt"

	"encore.dev/beta/errs"
)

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
