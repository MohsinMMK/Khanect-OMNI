// Package billing provides the billing service implementation.
package billing

import (
	"context"
	"fmt"
	"net/http"

	"encore.dev/beta/errs"
)

// ================== Report Endpoints ==================

// GetBillingSummary returns billing summary for a date range.
//
//encore:api method=GET path=/billing/reports/summary
func (s *Service) GetBillingSummary(ctx context.Context, req *BillingSummaryRequest) (*BillingSummaryReport, error) {
	if req.FromDate == "" || req.ToDate == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "from_date and to_date are required"}
	}
	return s.getBillingSummaryData(ctx, req.FromDate, req.ToDate)
}

// getBillingSummaryData queries the billing database and returns a summary report.
func (s *Service) getBillingSummaryData(ctx context.Context, fromDate, toDate string) (*BillingSummaryReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	report := &BillingSummaryReport{
		FromDate: fromDate,
		ToDate:   toDate,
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
	err = s.db.QueryRow(ctx, summaryQuery, tenantID, fromDate, toDate).Scan(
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
		tenantID, fromDate, toDate,
	).Scan(&report.TotalRefunded)
	if err != nil {
		report.TotalRefunded = 0
	}

	// Daily breakdown
	dailyQuery := `
		SELECT invoice_date::text,
			COALESCE(SUM(total_amount), 0),
			COALESCE(SUM(amount_paid), 0),
			COALESCE(SUM(balance_due), 0),
			COUNT(*)
		FROM invoices
		WHERE tenant_id = $1 AND invoice_date >= $2 AND invoice_date <= $3
		GROUP BY invoice_date
		ORDER BY invoice_date
	`
	rows, err := s.db.Query(ctx, dailyQuery, tenantID, fromDate, toDate)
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

// ExportBillingReport returns a billing summary as an Excel file.
// Requires authentication; tenant is taken from auth context via getBillingSummaryData.
//
//encore:api auth raw method=GET path=/billing/reports/export
func ExportBillingReport(w http.ResponseWriter, req *http.Request) {
	service, err := initService()
	if err != nil {
		http.Error(w, "service unavailable", http.StatusInternalServerError)
		return
	}

	q := req.URL.Query()
	fromDate := q.Get("from_date")
	toDate := q.Get("to_date")
	format := q.Get("format")
	if format == "" {
		format = "xlsx"
	}

	if fromDate == "" || toDate == "" {
		http.Error(w, "from_date and to_date are required", http.StatusBadRequest)
		return
	}

	report, err := service.getBillingSummaryData(req.Context(), fromDate, toDate)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	var data []byte
	var contentType, filename string

	switch format {
	case "xlsx":
		data, err = BillingSummaryToExcel(report)
		if err != nil {
			http.Error(w, "failed to generate excel", http.StatusInternalServerError)
			return
		}
		contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
		filename = fmt.Sprintf("billing-summary-%s-%s.xlsx", fromDate, toDate)
	default:
		http.Error(w, "unsupported format", http.StatusBadRequest)
		return
	}

	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	w.Header().Set("Content-Length", fmt.Sprintf("%d", len(data)))
	_, _ = w.Write(data)
}
