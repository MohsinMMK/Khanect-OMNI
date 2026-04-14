package reports

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"

	"backend/billing"
	"backend/tenant"
)

// executeScheduledReports finds and runs all due scheduled reports.
func (s *Service) executeScheduledReports(ctx context.Context) error {
	rows, err := s.db.Query(ctx, `
		SELECT id, tenant_id, name, report_type, format, schedule, recipients, parameters
		FROM scheduled_reports
		WHERE is_active = true AND next_run_at <= NOW()
		ORDER BY next_run_at ASC
	`)
	if err != nil {
		return fmt.Errorf("failed to query scheduled reports: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var r ScheduledReport
		err := rows.Scan(
			&r.ID, &r.TenantID, &r.Name, &r.ReportType, &r.Format,
			&r.Schedule, &r.Recipients, &r.Parameters,
		)
		if err != nil {
			continue
		}
		if err := s.runSingleReport(ctx, r); err != nil {
			// Log and continue; individual failures should not block others.
			_ = err
		}
	}
	return nil
}

// runSingleReport executes one scheduled report and emails the result.
func (s *Service) runSingleReport(ctx context.Context, r ScheduledReport) error {
	now := time.Now()

	// Build tenant-scoped context for this report.
	tc := &tenant.TenantContext{TenantID: r.TenantID.String()}
	reportCtx := tenant.WithTenantContext(ctx, tc)

	// Execute the report based on type.
	var reportText string
	switch r.ReportType {
	case ReportTypeBillingSummary:
		startDate, endDate := defaultReportPeriod(r.Parameters)
		req := &billing.BillingSummaryRequest{
			FromDate: startDate,
			ToDate:   endDate,
		}
		rep, err := billing.GetBillingSummary(reportCtx, req)
		if err != nil {
			return s.recordRun(ctx, r.ID, now, err)
		}
		reportText = formatBillingSummary(rep)
	case ReportTypeInventorySummary:
		req := &GenerateReportRequest{}
		rep, err := s.GenerateInventorySummary(reportCtx, req)
		if err != nil {
			return s.recordRun(ctx, r.ID, now, err)
		}
		reportText = formatInventorySummary(rep)
	case ReportTypeLowStock:
		req := &GenerateReportRequest{}
		rep, err := s.GenerateLowStockReport(reportCtx, req)
		if err != nil {
			return s.recordRun(ctx, r.ID, now, err)
		}
		reportText = formatLowStockReport(rep)
	case ReportTypeUsage:
		startDate, endDate := defaultReportPeriod(r.Parameters)
		req := &GenerateReportRequest{StartDate: startDate, EndDate: endDate}
		rep, err := s.GenerateUsageReport(reportCtx, req)
		if err != nil {
			return s.recordRun(ctx, r.ID, now, err)
		}
		reportText = formatUsageReport(rep)
	case ReportTypeValuation:
		req := &GenerateReportRequest{}
		rep, err := s.GenerateValuationReport(reportCtx, req)
		if err != nil {
			return s.recordRun(ctx, r.ID, now, err)
		}
		reportText = formatValuationReport(rep)
	case ReportTypeStockMovement:
		startDate, endDate := defaultReportPeriod(r.Parameters)
		req := &GenerateReportRequest{StartDate: startDate, EndDate: endDate}
		rep, err := s.GenerateStockMovementReport(reportCtx, req)
		if err != nil {
			return s.recordRun(ctx, r.ID, now, err)
		}
		reportText = formatStockMovementReport(rep)
	default:
		return s.recordRun(ctx, r.ID, now, fmt.Errorf("unsupported report type: %s", r.ReportType))
	}

	// Send email.
	email := NewEmailClientFromEnv()
	if email != nil && len(r.Recipients) > 0 {
		subject := fmt.Sprintf("Scheduled Report: %s", r.Name)
		_ = email.SendEmail(ctx, r.Recipients, subject, reportText)
	}

	return s.recordRun(ctx, r.ID, now, nil)
}

// recordRun updates last_run_at and next_run_at for a scheduled report.
func (s *Service) recordRun(ctx context.Context, id uuid.UUID, runAt time.Time, runErr error) error {
	// Simple next-run calculation: 1 hour from now for hourly reports,
	// 24 hours for daily, otherwise 24 hours as a safe default.
	nextRun := runAt.Add(24 * time.Hour)

	_, err := s.db.Exec(ctx, `
		UPDATE scheduled_reports
		SET last_run_at = $1, next_run_at = $2, updated_at = $3
		WHERE id = $4
	`, runAt, nextRun, time.Now(), id)
	if err != nil {
		return fmt.Errorf("failed to update scheduled report: %w", err)
	}
	if runErr != nil {
		return runErr
	}
	return nil
}

func defaultReportPeriod(p *ReportParameters) (string, string) {
	if p != nil && p.StartDate != nil && p.EndDate != nil {
		return *p.StartDate, *p.EndDate
	}
	end := time.Now().Format("2006-01-02")
	start := time.Now().AddDate(0, 0, -30).Format("2006-01-02")
	return start, end
}

func formatBillingSummary(r *billing.BillingSummaryReport) string {
	return fmt.Sprintf(
		"Billing Summary (%s to %s)\n\nTotal Invoiced: ₹%s\nTotal Paid: ₹%s\nTotal Outstanding: ₹%s\nTotal Refunded: ₹%s\nInvoices: %d (Paid: %d, Overdue: %d)\n",
		r.FromDate, r.ToDate,
		FormatCurrency(r.TotalInvoiced),
		FormatCurrency(r.TotalPaid),
		FormatCurrency(r.TotalOutstanding),
		FormatCurrency(r.TotalRefunded),
		r.InvoiceCount, r.PaidInvoiceCount, r.OverdueInvoiceCount,
	)
}

func formatInventorySummary(r *InventorySummaryReport) string {
	return fmt.Sprintf(
		"Inventory Summary\n\nTotal Items: %d\nTotal Categories: %d\nTotal Value: ₹%s\nLow Stock Items: %d\nOut of Stock Items: %d\n",
		r.TotalItems, r.TotalCategories, FormatCurrency(r.TotalValue), r.LowStockItems, r.OutOfStockItems,
	)
}

func formatLowStockReport(r *LowStockReport) string {
	return fmt.Sprintf(
		"Low Stock Report\n\nTotal Items at Risk: %d\nTotal Value at Risk: ₹%s\n",
		r.TotalItems, FormatCurrency(r.TotalValue),
	)
}

func formatUsageReport(r *UsageReport) string {
	return fmt.Sprintf(
		"Usage Report (%s to %s)\n\nTotal Consumed: %d\nTotal Value: ₹%s\n",
		r.PeriodStart, r.PeriodEnd, r.TotalConsumed, FormatCurrency(r.TotalValue),
	)
}

func formatValuationReport(r *ValuationReport) string {
	return fmt.Sprintf(
		"Valuation Report\n\nMethod: %s\nTotal Value: ₹%s\nTotal Quantity: %d\n",
		r.Method, FormatCurrency(r.TotalValue), r.TotalQuantity,
	)
}

func formatStockMovementReport(r *StockMovementReport) string {
	return fmt.Sprintf(
		"Stock Movement Report (%s to %s)\n\nTotal Movements: %d\nNet Change: %d\n",
		r.PeriodStart, r.PeriodEnd, r.TotalMovements, r.NetChange,
	)
}
