// Package reports provides the reports service implementation.
package reports

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strconv"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/auditlog"
	"backend/internal/requestctx"
)

// Service provides report generation operations.
//
//encore:service
type Service struct {
	db     *sqldb.Database
	logger *auditlog.Logger
	now    func() time.Time
}

var dbReports = sqldb.NewDatabase("reports", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the reports service with its database.
func initService() (*Service, error) {
	return &Service{
		db:     dbReports,
		logger: auditlog.NewLogger(dbReports),
		now:    time.Now,
	}, nil
}

// GenerateInventorySummary generates a comprehensive inventory summary report.
//
//encore:api method=GET path=/reports/inventory/summary
func (s *Service) GenerateInventorySummary(ctx context.Context, req *GenerateReportRequest) (*InventorySummaryReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	report := &InventorySummaryReport{
		GeneratedAt: s.now(),
		TenantID:    tenantID,
	}

	// Get total items
	err = s.db.QueryRow(ctx,
		"SELECT COUNT(*) FROM inventory WHERE tenant_id = $1 AND is_active = true",
		tenantID).Scan(&report.TotalItems)
	if err != nil {
		return nil, fmt.Errorf("failed to count items: %w", err)
	}

	// Get total categories
	err = s.db.QueryRow(ctx,
		"SELECT COUNT(DISTINCT category) FROM inventory WHERE tenant_id = $1 AND is_active = true",
		tenantID).Scan(&report.TotalCategories)
	if err != nil {
		return nil, fmt.Errorf("failed to count categories: %w", err)
	}

	// Get total value and low stock counts
	var totalValue sql.Null[int64]
	err = s.db.QueryRow(ctx, `
		SELECT COALESCE(SUM(quantity * COALESCE(unit_cost, 0)), 0), 
		       COUNT(CASE WHEN quantity <= reorder_point THEN 1 END),
		       COUNT(CASE WHEN quantity = 0 THEN 1 END)
		FROM inventory 
		WHERE tenant_id = $1 AND is_active = true`,
		tenantID).Scan(&totalValue, &report.LowStockItems, &report.OutOfStockItems)
	if err != nil {
		return nil, fmt.Errorf("failed to calculate value: %w", err)
	}
	report.TotalValue = totalValue.V

	// Get category summary
	catRows, err := s.db.Query(ctx, `
		SELECT 
			category,
			COUNT(*) as item_count,
			SUM(quantity) as total_quantity,
			COALESCE(SUM(quantity * COALESCE(unit_cost, 0)), 0) as total_value,
			COUNT(CASE WHEN quantity <= reorder_point THEN 1 END) as low_stock_count
		FROM inventory 
		WHERE tenant_id = $1 AND is_active = true
		GROUP BY category
		ORDER BY total_value DESC`,
		tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to get category summary: %w", err)
	}
	defer catRows.Close()

	for catRows.Next() {
		var cs CategorySummary
		err := catRows.Scan(&cs.Category, &cs.ItemCount, &cs.TotalQuantity, &cs.TotalValue, &cs.LowStockCount)
		if err != nil {
			continue
		}
		report.CategorySummary = append(report.CategorySummary, cs)
	}

	// Get location summary
	locRows, err := s.db.Query(ctx, `
		SELECT 
			location,
			COUNT(*) as item_count,
			SUM(quantity) as total_quantity,
			COALESCE(SUM(quantity * COALESCE(unit_cost, 0)), 0) as total_value,
			COUNT(CASE WHEN quantity <= reorder_point THEN 1 END) as low_stock_count
		FROM inventory 
		WHERE tenant_id = $1 AND is_active = true
		GROUP BY location
		ORDER BY total_value DESC`,
		tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to get location summary: %w", err)
	}
	defer locRows.Close()

	for locRows.Next() {
		var ls LocationSummary
		err := locRows.Scan(&ls.Location, &ls.ItemCount, &ls.TotalQuantity, &ls.TotalValue, &ls.LowStockCount)
		if err != nil {
			continue
		}
		report.LocationSummary = append(report.LocationSummary, ls)
	}

	s.auditLog(ctx, "REPORT_GENERATED", "report", uuid.Nil, nil, map[string]string{"type": "inventory_summary"})
	return report, nil
}

// GenerateLowStockReport generates a report of items below reorder point.
//
//encore:api method=GET path=/reports/inventory/low-stock
func (s *Service) GenerateLowStockReport(ctx context.Context, req *GenerateReportRequest) (*LowStockReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	report := &LowStockReport{
		GeneratedAt: s.now(),
		TenantID:    tenantID,
	}

	query := `
		SELECT 
			id, name, sku, category, quantity, reorder_point, reorder_quantity,
			unit_cost, location, supplier_name
		FROM inventory 
		WHERE tenant_id = $1 AND is_active = true AND status = 'active'
			AND quantity <= reorder_point
		ORDER BY (quantity::float / NULLIF(reorder_point, 0)) ASC
	`

	rows, err := s.db.Query(ctx, query, tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to query low stock: %w", err)
	}
	defer rows.Close()

	var totalValue int64
	for rows.Next() {
		var item LowStockItem
		err := rows.Scan(
			&item.ID, &item.Name, &item.SKU, &item.Category,
			&item.CurrentQuantity, &item.ReorderPoint, &item.ReorderQuantity,
			&item.UnitCost, &item.Location, &item.SupplierName,
		)
		if err != nil {
			continue
		}
		report.Items = append(report.Items, item)
		if item.UnitCost != nil {
			totalValue += int64(item.CurrentQuantity) * *item.UnitCost
		}
	}

	report.TotalItems = len(report.Items)
	report.TotalValue = totalValue

	s.auditLog(ctx, "REPORT_GENERATED", "report", uuid.Nil, nil, map[string]string{"type": "low_stock"})
	return report, nil
}

// GenerateUsageReport generates inventory consumption/usage report.
//
//encore:api method=GET path=/reports/inventory/usage
func (s *Service) GenerateUsageReport(ctx context.Context, req *GenerateReportRequest) (*UsageReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	startDate, endDate, err := ParsePeriod(
		req.StartDate,
		req.EndDate,
	)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	report := &UsageReport{
		GeneratedAt: s.now(),
		TenantID:    tenantID,
		PeriodStart: startDate,
		PeriodEnd:   endDate,
	}

	// Get total consumption (negative differences = consumption)
	var totalConsumed sql.Null[int64]
	var totalValue sql.Null[int64]
	err = s.db.QueryRow(ctx, `
		SELECT 
			COALESCE(SUM(ABS(difference)), 0),
			COALESCE(SUM(ABS(difference) * COALESCE(i.unit_cost, 0)), 0)
		FROM stock_adjustments sa
		JOIN inventory i ON sa.inventory_id = i.id
		WHERE sa.tenant_id = $1 
			AND sa.difference < 0
			AND sa.created_at >= $2 
			AND sa.created_at <= $3`,
		tenantID, startDate+" 00:00:00", endDate+" 23:59:59").Scan(&totalConsumed, &totalValue)
	if err != nil {
		return nil, fmt.Errorf("failed to calculate usage: %w", err)
	}
	report.TotalConsumed = int(totalConsumed.V)
	report.TotalValue = totalValue.V

	// Daily breakdown
	dailyRows, err := s.db.Query(ctx, `
		SELECT 
			DATE(sa.created_at) as date,
			COUNT(*) as items_used,
			COALESCE(SUM(ABS(sa.difference)), 0) as total_qty,
			COALESCE(SUM(ABS(sa.difference) * COALESCE(i.unit_cost, 0)), 0) as total_value
		FROM stock_adjustments sa
		JOIN inventory i ON sa.inventory_id = i.id
		WHERE sa.tenant_id = $1 
			AND sa.difference < 0
			AND sa.created_at >= $2 
			AND sa.created_at <= $3
		GROUP BY DATE(sa.created_at)
		ORDER BY date DESC`,
		tenantID, startDate+" 00:00:00", endDate+" 23:59:59")
	if err != nil {
		return nil, fmt.Errorf("failed to get daily breakdown: %w", err)
	}
	defer dailyRows.Close()

	for dailyRows.Next() {
		var du DailyUsage
		var date time.Time
		err := dailyRows.Scan(&date, &du.ItemsUsed, &du.TotalQty, &du.TotalValue)
		if err != nil {
			continue
		}
		du.Date = date.Format("2006-01-02")
		report.DailyBreakdown = append(report.DailyBreakdown, du)
	}

	// Category breakdown
	catRows, err := s.db.Query(ctx, `
		SELECT 
			i.category,
			COUNT(DISTINCT sa.inventory_id) as items_used,
			COALESCE(SUM(ABS(sa.difference)), 0) as total_qty,
			COALESCE(SUM(ABS(sa.difference) * COALESCE(i.unit_cost, 0)), 0) as total_value
		FROM stock_adjustments sa
		JOIN inventory i ON sa.inventory_id = i.id
		WHERE sa.tenant_id = $1 
			AND sa.difference < 0
			AND sa.created_at >= $2 
			AND sa.created_at <= $3
		GROUP BY i.category
		ORDER BY total_value DESC`,
		tenantID, startDate+" 00:00:00", endDate+" 23:59:59")
	if err != nil {
		return nil, fmt.Errorf("failed to get category breakdown: %w", err)
	}
	defer catRows.Close()

	for catRows.Next() {
		var cu CategoryUsage
		err := catRows.Scan(&cu.Category, &cu.ItemsUsed, &cu.TotalQty, &cu.TotalValue)
		if err != nil {
			continue
		}
		cu.Percentage = CalculatePercentage(cu.TotalValue, report.TotalValue)
		report.CategoryBreakdown = append(report.CategoryBreakdown, cu)
	}

	// Top consumed items
	itemRows, err := s.db.Query(ctx, `
		SELECT 
			i.id, i.name, i.sku, i.category,
			COALESCE(SUM(ABS(sa.difference)), 0) as total_qty,
			COALESCE(SUM(ABS(sa.difference) * COALESCE(i.unit_cost, 0)), 0) as total_value,
			COUNT(*) as transaction_count
		FROM stock_adjustments sa
		JOIN inventory i ON sa.inventory_id = i.id
		WHERE sa.tenant_id = $1 
			AND sa.difference < 0
			AND sa.created_at >= $2 
			AND sa.created_at <= $3
		GROUP BY i.id, i.name, i.sku, i.category
		ORDER BY total_value DESC
		LIMIT 20`,
		tenantID, startDate+" 00:00:00", endDate+" 23:59:59")
	if err != nil {
		return nil, fmt.Errorf("failed to get top items: %w", err)
	}
	defer itemRows.Close()

	for itemRows.Next() {
		var iu ItemUsage
		err := itemRows.Scan(&iu.ID, &iu.Name, &iu.SKU, &iu.Category, &iu.TotalQty, &iu.TotalValue, &iu.Transactions)
		if err != nil {
			continue
		}
		report.TopItems = append(report.TopItems, iu)
	}

	s.auditLog(ctx, "REPORT_GENERATED", "report", uuid.Nil, nil, map[string]string{
		"type":       "usage",
		"start_date": startDate,
		"end_date":   endDate,
	})
	return report, nil
}

// GenerateValuationReport generates inventory valuation report.
//
//encore:api method=GET path=/reports/inventory/valuation
func (s *Service) GenerateValuationReport(ctx context.Context, req *GenerateReportRequest) (*ValuationReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	report := &ValuationReport{
		GeneratedAt: s.now(),
		TenantID:    tenantID,
		Method:      "Average Cost", // Default method
	}

	// Get total value and quantity
	var totalValue sql.Null[int64]
	var totalQty sql.Null[int64]
	err = s.db.QueryRow(ctx, `
		SELECT 
			COALESCE(SUM(quantity * COALESCE(unit_cost, 0)), 0),
			COALESCE(SUM(quantity), 0)
		FROM inventory 
		WHERE tenant_id = $1 AND is_active = true`,
		tenantID).Scan(&totalValue, &totalQty)
	if err != nil {
		return nil, fmt.Errorf("failed to calculate totals: %w", err)
	}
	report.TotalValue = totalValue.V
	report.TotalQuantity = int(totalQty.V)

	// Category valuations
	catRows, err := s.db.Query(ctx, `
		SELECT 
			category,
			COUNT(*) as item_count,
			SUM(quantity) as total_quantity,
			COALESCE(SUM(quantity * COALESCE(unit_cost, 0)), 0) as total_value,
			COALESCE(AVG(unit_cost), 0) as avg_unit_cost
		FROM inventory 
		WHERE tenant_id = $1 AND is_active = true AND quantity > 0
		GROUP BY category
		ORDER BY total_value DESC`,
		tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to get category valuations: %w", err)
	}
	defer catRows.Close()

	for catRows.Next() {
		var cv CategoryValuation
		err := catRows.Scan(&cv.Category, &cv.ItemCount, &cv.TotalQuantity, &cv.TotalValue, &cv.AvgUnitCost)
		if err != nil {
			continue
		}
		cv.Percentage = CalculatePercentage(cv.TotalValue, report.TotalValue)
		report.CategoryValuations = append(report.CategoryValuations, cv)
	}

	// Location valuations
	locRows, err := s.db.Query(ctx, `
		SELECT 
			location,
			COUNT(*) as item_count,
			SUM(quantity) as total_quantity,
			COALESCE(SUM(quantity * COALESCE(unit_cost, 0)), 0) as total_value,
			COALESCE(AVG(unit_cost), 0) as avg_unit_cost
		FROM inventory 
		WHERE tenant_id = $1 AND is_active = true AND quantity > 0
		GROUP BY location
		ORDER BY total_value DESC`,
		tenantID)
	if err != nil {
		return nil, fmt.Errorf("failed to get location valuations: %w", err)
	}
	defer locRows.Close()

	for locRows.Next() {
		var lv LocationValuation
		err := locRows.Scan(&lv.Location, &lv.ItemCount, &lv.TotalQuantity, &lv.TotalValue, &lv.AvgUnitCost)
		if err != nil {
			continue
		}
		report.LocationValuations = append(report.LocationValuations, lv)
	}

	s.auditLog(ctx, "REPORT_GENERATED", "report", uuid.Nil, nil, map[string]string{"type": "valuation"})
	return report, nil
}

// GenerateStockMovementReport generates stock adjustment/movement report.
//
//encore:api method=GET path=/reports/inventory/movement
func (s *Service) GenerateStockMovementReport(ctx context.Context, req *GenerateReportRequest) (*StockMovementReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	startDate, endDate, err := ParsePeriod(
		req.StartDate,
		req.EndDate,
	)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	report := &StockMovementReport{
		GeneratedAt: s.now(),
		TenantID:    tenantID,
		PeriodStart: startDate,
		PeriodEnd:   endDate,
	}

	// Get total movements and net change
	err = s.db.QueryRow(ctx, `
		SELECT 
			COUNT(*),
			COALESCE(SUM(difference), 0)
		FROM stock_adjustments 
		WHERE tenant_id = $1 
			AND created_at >= $2 
			AND created_at <= $3`,
		tenantID, startDate+" 00:00:00", endDate+" 23:59:59").Scan(&report.TotalMovements, &report.NetChange)
	if err != nil {
		return nil, fmt.Errorf("failed to calculate movements: %w", err)
	}

	// Movement summary by reason
	reasonRows, err := s.db.Query(ctx, `
		SELECT 
			reason,
			COUNT(*) as count,
			COALESCE(SUM(CASE WHEN difference > 0 THEN difference ELSE 0 END), 0) as total_in,
			COALESCE(SUM(CASE WHEN difference < 0 THEN ABS(difference) ELSE 0 END), 0) as total_out
		FROM stock_adjustments 
		WHERE tenant_id = $1 
			AND created_at >= $2 
			AND created_at <= $3
		GROUP BY reason
		ORDER BY count DESC`,
		tenantID, startDate+" 00:00:00", endDate+" 23:59:59")
	if err != nil {
		return nil, fmt.Errorf("failed to get reason summary: %w", err)
	}
	defer reasonRows.Close()

	for reasonRows.Next() {
		var ms MovementSummary
		err := reasonRows.Scan(&ms.Reason, &ms.Count, &ms.TotalIn, &ms.TotalOut)
		if err != nil {
			continue
		}
		ms.NetChange = ms.TotalIn - ms.TotalOut
		report.MovementSummary = append(report.MovementSummary, ms)
	}

	// Daily movements
	dailyRows, err := s.db.Query(ctx, `
		SELECT 
			DATE(created_at) as date,
			COUNT(*) as movements,
			COALESCE(SUM(difference), 0) as net_change
		FROM stock_adjustments 
		WHERE tenant_id = $1 
			AND created_at >= $2 
			AND created_at <= $3
		GROUP BY DATE(created_at)
		ORDER BY date DESC`,
		tenantID, startDate+" 00:00:00", endDate+" 23:59:59")
	if err != nil {
		return nil, fmt.Errorf("failed to get daily movements: %w", err)
	}
	defer dailyRows.Close()

	for dailyRows.Next() {
		var dm DailyMovement
		var date time.Time
		err := dailyRows.Scan(&date, &dm.Movements, &dm.NetChange)
		if err != nil {
			continue
		}
		dm.Date = date.Format("2006-01-02")
		report.DailyMovements = append(report.DailyMovements, dm)
	}

	s.auditLog(ctx, "REPORT_GENERATED", "report", uuid.Nil, nil, map[string]string{
		"type":       "movement",
		"start_date": startDate,
		"end_date":   endDate,
	})
	return report, nil
}

// ListReportHistory returns previously generated reports.
//
//encore:api method=GET path=/reports/history
func (s *Service) ListReportHistory(ctx context.Context, criteria *ReportListCriteria) (*ReportHistoryResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &ReportListCriteria{Limit: 50}
	}
	if criteria.Limit <= 0 || criteria.Limit > 200 {
		criteria.Limit = 50
	}

	query := `
		SELECT id, report_type, format, generated_at, period_start, period_end
		FROM report_history
		WHERE tenant_id = $1
	`
	args := []any{tenantID}
	argN := 1

	if criteria.ReportType != "" {
		if !IsValidReportType(criteria.ReportType) {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid report_type"}
		}
		argN++
		query += fmt.Sprintf(" AND report_type = $%d", argN)
		args = append(args, criteria.ReportType)
	}
	if criteria.FromDate != "" {
		argN++
		query += fmt.Sprintf(" AND generated_at >= $%d", argN)
		args = append(args, criteria.FromDate)
	}
	if criteria.ToDate != "" {
		argN++
		query += fmt.Sprintf(" AND generated_at <= $%d", argN)
		args = append(args, criteria.ToDate)
	}

	query += fmt.Sprintf(" ORDER BY generated_at DESC LIMIT $%d", argN+1)
	args = append(args, criteria.Limit)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list report history: %w", err)
	}
	defer rows.Close()

	var reports []ReportMetadata
	for rows.Next() {
		var r ReportMetadata
		err := rows.Scan(&r.ID, &r.ReportType, &r.Format, &r.GeneratedAt, &r.PeriodStart, &r.PeriodEnd)
		if err != nil {
			continue
		}
		r.TenantID = tenantID
		reports = append(reports, r)
	}

	return &ReportHistoryResponse{
		Data:  reports,
		Total: len(reports),
	}, nil
}

// ---- Scheduled Reports (TODO: Phase 22 - Nurse Clinical Tools) ----

// CreateScheduledReport creates a new scheduled report.
//
//encore:api method=POST path=/reports/scheduled
func (s *Service) CreateScheduledReport(ctx context.Context, req *CreateScheduledReportRequest) (*ScheduledReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if !IsValidReportType(string(req.ReportType)) {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid report_type"}
	}

	report := &ScheduledReport{
		ID:         uuid.New(),
		TenantID:   tenantID,
		Name:       req.Name,
		ReportType: req.ReportType,
		Format:     req.Format,
		Schedule:   req.Schedule,
		Recipients: req.Recipients,
		Parameters: req.Parameters,
		IsActive:   true,
		CreatedAt:  s.now(),
		UpdatedAt:  s.now(),
		CreatedBy:  getUserID(ctx),
	}

	// Calculate next run time based on schedule (simplified - would use cron parser)
	nextRun := s.now().Add(24 * time.Hour)
	report.NextRunAt = &nextRun

	query := `
		INSERT INTO scheduled_reports (
			id, tenant_id, name, report_type, format, schedule, recipients,
			parameters, is_active, next_run_at, created_at, updated_at, created_by
		) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
	`
	_, err = s.db.Exec(ctx, query,
		report.ID, report.TenantID, report.Name, report.ReportType, report.Format,
		report.Schedule, report.Recipients, report.Parameters, report.IsActive,
		report.NextRunAt, report.CreatedAt, report.UpdatedAt, report.CreatedBy,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create scheduled report: %w", err)
	}

	s.auditLog(ctx, "SCHEDULED_REPORT_CREATED", "scheduled_report", report.ID, nil, report)
	return report, nil
}

// ListScheduledReports returns all scheduled reports.
//
//encore:api method=GET path=/reports/scheduled
func (s *Service) ListScheduledReports(ctx context.Context, criteria *ScheduledReportListCriteria) (*ScheduledReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	if criteria == nil {
		criteria = &ScheduledReportListCriteria{Limit: 50}
	}
	if criteria.Limit <= 0 || criteria.Limit > 200 {
		criteria.Limit = 50
	}
	if criteria.Page <= 0 {
		criteria.Page = 1
	}
	offset := (criteria.Page - 1) * criteria.Limit

	query := `
		SELECT id, tenant_id, name, report_type, format, schedule, recipients,
			parameters, is_active, last_run_at, next_run_at, created_at, updated_at
		FROM scheduled_reports
		WHERE tenant_id = $1
	`
	args := []any{tenantID}
	argN := 1

	if criteria.IsActive != "" {
		argN++
		active, err := strconv.ParseBool(criteria.IsActive)
		if err != nil {
			return nil, &errs.Error{Code: errs.InvalidArgument, Message: "is_active must be true or false"}
		}
		query += fmt.Sprintf(" AND is_active = $%d", argN)
		args = append(args, active)
	}

	query += fmt.Sprintf(" ORDER BY created_at DESC LIMIT $%d OFFSET $%d", argN+1, argN+2)
	args = append(args, criteria.Limit, offset)

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to list scheduled reports: %w", err)
	}
	defer rows.Close()

	var reports []ScheduledReport
	for rows.Next() {
		var r ScheduledReport
		err := rows.Scan(
			&r.ID, &r.TenantID, &r.Name, &r.ReportType, &r.Format, &r.Schedule,
			&r.Recipients, &r.Parameters, &r.IsActive, &r.LastRunAt, &r.NextRunAt,
			&r.CreatedAt, &r.UpdatedAt,
		)
		if err != nil {
			continue
		}
		reports = append(reports, r)
	}

	// Get total count
	var total int
	err = s.db.QueryRow(ctx, "SELECT COUNT(*) FROM scheduled_reports WHERE tenant_id = $1", tenantID).Scan(&total)
	if err != nil {
		return nil, err
	}

	totalPages := total / criteria.Limit
	if total%criteria.Limit > 0 {
		totalPages++
	}

	return &ScheduledReportListResponse{
		Data:       reports,
		Total:      total,
		Page:       criteria.Page,
		Limit:      criteria.Limit,
		TotalPages: totalPages,
	}, nil
}

// UpdateScheduledReport updates a scheduled report.
//
//encore:api method=PATCH path=/reports/scheduled/:id
func (s *Service) UpdateScheduledReport(ctx context.Context, id string, req *UpdateScheduledReportRequest) (*ScheduledReport, error) {
	reportID, err := uuid.Parse(id)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid report ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	// Get existing
	var existing ScheduledReport
	err = s.db.QueryRow(ctx, `
		SELECT id, tenant_id, name, report_type, format, schedule, recipients,
			parameters, is_active
		FROM scheduled_reports
		WHERE id = $1 AND tenant_id = $2`,
		reportID, tenantID).Scan(
		&existing.ID, &existing.TenantID, &existing.Name, &existing.ReportType,
		&existing.Format, &existing.Schedule, &existing.Recipients,
		&existing.Parameters, &existing.IsActive,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, &errs.Error{Code: errs.NotFound, Message: "scheduled report not found"}
		}
		return nil, err
	}

	// Apply updates
	if req.Name != nil {
		existing.Name = *req.Name
	}
	if req.Format != nil {
		existing.Format = *req.Format
	}
	if req.Schedule != nil {
		existing.Schedule = *req.Schedule
	}
	if req.Recipients != nil {
		existing.Recipients = req.Recipients
	}
	if req.Parameters != nil {
		existing.Parameters = req.Parameters
	}
	if req.IsActive != nil {
		existing.IsActive = *req.IsActive
	}
	existing.UpdatedAt = s.now()

	_, err = s.db.Exec(ctx, `
		UPDATE scheduled_reports SET
			name=$1, format=$2, schedule=$3, recipients=$4,
			parameters=$5, is_active=$6, updated_at=$7
		WHERE id=$8 AND tenant_id=$9`,
		existing.Name, existing.Format, existing.Schedule, existing.Recipients,
		existing.Parameters, existing.IsActive, existing.UpdatedAt,
		reportID, tenantID,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to update scheduled report: %w", err)
	}

	s.auditLog(ctx, "SCHEDULED_REPORT_UPDATED", "scheduled_report", reportID, nil, existing)
	return &existing, nil
}

// DeleteScheduledReport removes a scheduled report.
//
//encore:api method=DELETE path=/reports/scheduled/:id
func (s *Service) DeleteScheduledReport(ctx context.Context, id string) error {
	reportID, err := uuid.Parse(id)
	if err != nil {
		return &errs.Error{Code: errs.InvalidArgument, Message: "invalid report ID"}
	}

	tenantID, err := requireTenant(ctx)
	if err != nil {
		return err
	}

	_, err = s.db.Exec(ctx, "DELETE FROM scheduled_reports WHERE id = $1 AND tenant_id = $2", reportID, tenantID)
	if err != nil {
		return fmt.Errorf("failed to delete scheduled report: %w", err)
	}

	s.auditLog(ctx, "SCHEDULED_REPORT_DELETED", "scheduled_report", reportID, nil, nil)
	return nil
}

// ---- Helper Functions ----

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

// ---- Analytics Endpoints ----

// GetBedOccupancyForecast returns a 7-day bed occupancy forecast.
// Uses simple moving average + linear trend. No ML required.
//
//encore:api method=GET path=/analytics/bed-occupancy-forecast
func (s *Service) GetBedOccupancyForecast(ctx context.Context) (*BedOccupancyForecast, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	cached, err := s.withAnalyticsCache(ctx, tenantID, cacheTypeBedOccupancyForecast, 15*time.Minute, func() (any, error) {
		return s.computeBedOccupancyForecast(ctx, tenantID)
	})
	if err != nil {
		return nil, err
	}
	return cached.(*BedOccupancyForecast), nil
}

func (s *Service) computeBedOccupancyForecast(ctx context.Context, tenantID uuid.UUID) (*BedOccupancyForecast, error) {
	now := s.now()
	forecast := &BedOccupancyForecast{
		GeneratedAt: now,
		TenantID:    tenantID,
		Historical:  []DailyBedOccupancy{},
		Forecast:    []ForecastDay{},
	}

	// Query last 30 days of bed occupancy per day
	// For each day: count total beds and occupied beds
	rows, err := s.db.Query(ctx, `
		WITH daily_occupancy AS (
			SELECT 
				DATE(b.occupied_at) as date,
				COUNT(DISTINCT b.id) as occupied_beds,
				(SELECT COUNT(*) FROM beds WHERE tenant_id = $1 AND status = 'active') as total_beds
			FROM beds b
			WHERE b.tenant_id = $1 
				AND b.occupied_at >= $2
				AND b.status = 'occupied'
			GROUP BY DATE(b.occupied_at)
			ORDER BY date DESC
			LIMIT 30
		)
		SELECT date, total_beds, occupied_beds,
			CASE WHEN total_beds > 0 THEN (occupied_beds::float / total_beds) ELSE 0 END as rate
		FROM daily_occupancy
		ORDER BY date ASC
	`, tenantID, now.AddDate(0, 0, -30).Format("2006-01-02"))
	if err != nil {
		return nil, fmt.Errorf("failed to query occupancy: %w", err)
	}
	defer rows.Close()

	var rates []float64
	var dates []string
	for rows.Next() {
		var d DailyBedOccupancy
		var date time.Time
		err := rows.Scan(&date, &d.TotalBeds, &d.OccupiedBeds, &d.OccupancyRate)
		if err != nil {
			continue
		}
		d.Date = date.Format("2006-01-02")
		forecast.Historical = append(forecast.Historical, d)
		rates = append(rates, d.OccupancyRate)
		dates = append(dates, d.Date)
	}

	// Simple forecasting: 7-day moving average + trend from last 14 days
	if len(rates) >= 7 {
		// Calculate 7-day MA
		var ma7 float64
		for i := len(rates) - 7; i < len(rates); i++ {
			ma7 += rates[i]
		}
		ma7 /= 7

		// Calculate trend from last 14 days (if available)
		var trend float64
		if len(rates) >= 14 {
			firstHalf := 0.0
			secondHalf := 0.0
			for i := len(rates) - 14; i < len(rates)-7; i++ {
				firstHalf += rates[i]
			}
			for i := len(rates) - 7; i < len(rates); i++ {
				secondHalf += rates[i]
			}
			trend = (secondHalf/7 - firstHalf/7) / 7 // daily trend
		}

		// Generate 7-day forecast
		for i := 1; i <= 7; i++ {
			predicted := ma7 + trend*float64(i)
			// Clamp between 0 and 1
			if predicted < 0 {
				predicted = 0
			}
			if predicted > 1 {
				predicted = 1
			}

			forecastDay := ForecastDay{
				Date:          now.AddDate(0, 0, i).Format("2006-01-02"),
				PredictedRate: predicted,
				LowerBound:    predicted * 0.85,
				UpperBound:    predicted*0.85 + 0.15,
				Confidence:    0.8,
			}
			forecast.Forecast = append(forecast.Forecast, forecastDay)
		}

		// Simple accuracy score: how well did the same model predict the last 7 days
		if len(rates) >= 14 {
			var totalError float64
			for i := len(rates) - 7; i < len(rates); i++ {
				// Use the model that would have been built at that point
				idx := i - 7
				if idx >= 0 {
					var localMa float64
					for j := idx; j < idx+7 && j < len(rates); j++ {
						localMa += rates[j]
					}
					localMa /= 7
					predicted := localMa
					actual := rates[i]
					err := predicted - actual
					if err < 0 {
						err = -err
					}
					totalError += err
				}
			}
			forecast.AccuracyScore = 1 - (totalError / 7)
			if forecast.AccuracyScore < 0 {
				forecast.AccuracyScore = 0
			}
		}
	}

	s.auditLogRead(ctx, "ANALYTICS_VIEWED", "bed_occupancy_forecast", uuid.Nil)
	return forecast, nil
}

// GetRevenueLeakagePatterns detects revenue anomalies in the last 7 days.
//
//encore:api method=GET path=/analytics/revenue-leakage
func (s *Service) GetRevenueLeakagePatterns(ctx context.Context) (*RevenueLeakageReport, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	cached, err := s.withAnalyticsCache(ctx, tenantID, cacheTypeRevenueLeakage, 15*time.Minute, func() (any, error) {
		return s.computeRevenueLeakagePatterns(ctx, tenantID)
	})
	if err != nil {
		return nil, err
	}
	return cached.(*RevenueLeakageReport), nil
}

func (s *Service) computeRevenueLeakagePatterns(ctx context.Context, tenantID uuid.UUID) (*RevenueLeakageReport, error) {
	now := s.now()
	startDate := now.AddDate(0, 0, -7).Format("2006-01-02")
	endDate := now.Format("2006-01-02")

	report := &RevenueLeakageReport{
		GeneratedAt:    now,
		TenantID:       tenantID,
		PeriodStart:    startDate,
		PeriodEnd:      endDate,
		Patterns:       []RevenueLeakagePattern{},
		PatternsByType: make(map[string]int),
	}

	// Pattern 1: Unbilled services - appointments with no billing record in 24h
	rows, err := s.db.Query(ctx, `
		SELECT 
			a.id::text, a.patient_id::text, p.name as patient_name,
			a.scheduled_at, a.appointment_type
		FROM appointments a
		JOIN patients p ON a.patient_id = p.id
		LEFT JOIN billing_records br ON br.reference_id = a.id::text AND br.tenant_id = a.tenant_id
		WHERE a.tenant_id = $1 
			AND a.scheduled_at >= $2
			AND a.scheduled_at <= $3
			AND a.status = 'completed'
			AND br.id IS NULL
		LIMIT 50
	`, tenantID, startDate+" 00:00:00", endDate+" 23:59:59")
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var pattern RevenueLeakagePattern
			var scheduledAt time.Time
			var apptType string
			var patientID, patientName string
			err := rows.Scan(&pattern.ID, &patientID, &patientName, &scheduledAt, &apptType)
			if err != nil {
				continue
			}
			pattern.PatternType = "unbilled_service"
			pattern.Severity = "warning"
			pattern.Title = "Unbilled " + apptType
			pattern.Description = "Appointment completed but no billing record found"
			pattern.AmountAtRisk = 50000 // Default 500 INR estimate
			pattern.Count = 1
			pattern.PatientID = &patientID
			pattern.PatientName = &patientName
			pattern.DetectedAt = now
			report.Patterns = append(report.Patterns, pattern)
			report.PatternsByType["unbilled_service"]++
			report.TotalAtRisk += pattern.AmountAtRisk
		}
	}

	// Pattern 2: No-shows - cancelled appointments within 2h of scheduled time
	rows2, err := s.db.Query(ctx, `
		SELECT 
			a.id::text, a.patient_id::text, p.name as patient_name,
			a.scheduled_at, a.cancelled_at
		FROM appointments a
		JOIN patients p ON a.patient_id = p.id
		WHERE a.tenant_id = $1 
			AND a.scheduled_at >= $2
			AND a.scheduled_at <= $3
			AND a.status = 'cancelled'
			AND a.cancelled_at IS NOT NULL
			AND EXTRACT(EPOCH FROM (a.scheduled_at - a.cancelled_at)) < 7200
		LIMIT 50
	`, tenantID, startDate+" 00:00:00", endDate+" 23:59:59")
	if err == nil {
		defer rows2.Close()
		for rows2.Next() {
			var pattern RevenueLeakagePattern
			var scheduledAt, cancelledAt time.Time
			var patientID, patientName string
			err := rows2.Scan(&pattern.ID, &patientID, &patientName, &scheduledAt, &cancelledAt)
			if err != nil {
				continue
			}
			pattern.PatternType = "no_show"
			pattern.Severity = "info"
			pattern.Title = "Late Cancellation"
			pattern.Description = "Appointment cancelled within 2 hours"
			pattern.AmountAtRisk = 20000 // 200 INR estimate
			pattern.Count = 1
			pattern.PatientID = &patientID
			pattern.PatientName = &patientName
			pattern.DetectedAt = now
			report.Patterns = append(report.Patterns, pattern)
			report.PatternsByType["no_show"]++
			report.TotalAtRisk += pattern.AmountAtRisk
		}
	}

	report.TotalPatterns = len(report.Patterns)

	s.auditLogRead(ctx, "ANALYTICS_VIEWED", "revenue_leakage", uuid.Nil)
	return report, nil
}

// GetVoiceEscalationMetrics returns P0 escalation statistics.
//
//encore:api method=GET path=/analytics/voice-escalations
func (s *Service) GetVoiceEscalationMetrics(ctx context.Context) (*VoiceEscalationMetrics, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}

	cached, err := s.withAnalyticsCache(ctx, tenantID, cacheTypeVoiceEscalationMetrics, 15*time.Minute, func() (any, error) {
		return s.computeVoiceEscalationMetrics(ctx, tenantID)
	})
	if err != nil {
		return nil, err
	}
	return cached.(*VoiceEscalationMetrics), nil
}

func (s *Service) computeVoiceEscalationMetrics(ctx context.Context, tenantID uuid.UUID) (*VoiceEscalationMetrics, error) {
	now := s.now()
	periodStart := now.AddDate(0, 0, -7).Format("2006-01-02")
	periodEnd := now.Format("2006-01-02")

	metrics := &VoiceEscalationMetrics{
		GeneratedAt: now,
		TenantID:    tenantID,
		PeriodStart: periodStart,
		PeriodEnd:   periodEnd,
	}

	// Query total escalations this period
	var totalEscalations int
	var avgTimeToEscalation float64
	err := s.db.QueryRow(ctx, `
		SELECT 
			COUNT(*),
			COALESCE(AVG(EXTRACT(EPOCH FROM (escalated_at - created_at))), 0)
		FROM escalations 
		WHERE tenant_id = $1 
			AND created_at >= $2 
			AND created_at <= $3
	`, tenantID, periodStart+" 00:00:00", periodEnd+" 23:59:59").Scan(&totalEscalations, &avgTimeToEscalation)
	if err != nil {
		return nil, fmt.Errorf("failed to query escalations: %w", err)
	}
	metrics.TotalEscalations = totalEscalations
	metrics.AvgTimeToEscalationSec = avgTimeToEscalation

	// Query total voice sessions this period for rate calculation
	var totalSessions int
	err = s.db.QueryRow(ctx, `
		SELECT COUNT(*) FROM voice_sessions 
		WHERE tenant_id = $1 
			AND created_at >= $2 
			AND created_at <= $3
	`, tenantID, periodStart+" 00:00:00", periodEnd+" 23:59:59").Scan(&totalSessions)
	if err == nil && totalSessions > 0 {
		metrics.EscalationRate = float64(totalEscalations) / float64(totalSessions)
	}

	// Query P0 cases resolved vs open
	var resolved, open int
	s.db.QueryRow(ctx, `
		SELECT 
			COUNT(CASE WHEN status = 'resolved' THEN 1 END),
			COUNT(CASE WHEN status != 'resolved' THEN 1 END)
		FROM escalations 
		WHERE tenant_id = $1 
			AND created_at >= $2 
			AND created_at <= $3
	`, tenantID, periodStart+" 00:00:00", periodEnd+" 23:59:59").Scan(&resolved, &open)
	metrics.P0CasesResolved = resolved
	metrics.P0CasesOpen = open

	// Compare to previous period for trend
	prevStart := now.AddDate(0, 0, -14).Format("2006-01-02")
	prevEnd := now.AddDate(0, 0, -7).Format("2006-01-02")
	var prevEscalations int
	s.db.QueryRow(ctx, `
		SELECT COUNT(*) FROM escalations 
		WHERE tenant_id = $1 
			AND created_at >= $2 
			AND created_at <= $3
	`, tenantID, prevStart+" 00:00:00", prevEnd+" 23:59:59").Scan(&prevEscalations)
	if prevEscalations > 0 {
		metrics.TrendVsLastPeriod = (float64(totalEscalations-prevEscalations) / float64(prevEscalations)) * 100
	}

	s.auditLogRead(ctx, "ANALYTICS_VIEWED", "voice_escalation_metrics", uuid.Nil)
	return metrics, nil
}

// NetworkOccupancyData represents bed occupancy for a single hospital.
type NetworkOccupancyData struct {
	HospitalID    uuid.UUID `json:"hospital_id"`
	HospitalName  string    `json:"hospital_name"`
	TotalBeds     int       `json:"total_beds"`
	OccupiedBeds  int       `json:"occupied_beds"`
	OccupancyRate float64   `json:"occupancy_rate"`
	AvailableBeds int       `json:"available_beds"`
}

// NetworkOccupancyResponse aggregates occupancy across the network.
type NetworkOccupancyResponse struct {
	Hospitals       []NetworkOccupancyData `json:"hospitals"`
	NetworkTotal    int                    `json:"network_total_beds"`
	NetworkOccupied int                    `json:"network_occupied_beds"`
	NetworkRate     float64                `json:"network_occupancy_rate"`
}

// GetNetworkOccupancy returns bed occupancy for all hospitals in the network.
//
//encore:api auth method=GET path=/reports/network/occupancy
func (s *Service) GetNetworkOccupancy(ctx context.Context) (*NetworkOccupancyResponse, error) {
	rows, err := s.db.Query(ctx, `
		SELECT 
			h.id, h.name,
			COUNT(b.id) as total_beds,
			COUNT(CASE WHEN b.status = 'occupied' THEN 1 END) as occupied_beds
		FROM hospitals h
		LEFT JOIN wards w ON w.hospital_id = h.id
		LEFT JOIN beds b ON b.ward_id = w.id
		WHERE h.status = 'active'
		GROUP BY h.id, h.name
		ORDER BY h.name
	`)
	if err != nil {
		return nil, errs.WrapCode(err, errs.Internal, "failed to get network occupancy")
	}
	defer rows.Close()

	var hospitals []NetworkOccupancyData
	var networkTotal, networkOccupied int

	for rows.Next() {
		var h NetworkOccupancyData
		var name sql.Null[string]
		err := rows.Scan(&h.HospitalID, &name, &h.TotalBeds, &h.OccupiedBeds)
		if err != nil {
			continue
		}
		if name.Valid {
			h.HospitalName = name.V
		}
		h.AvailableBeds = h.TotalBeds - h.OccupiedBeds
		if h.TotalBeds > 0 {
			h.OccupancyRate = float64(h.OccupiedBeds) / float64(h.TotalBeds)
		}
		networkTotal += h.TotalBeds
		networkOccupied += h.OccupiedBeds
		hospitals = append(hospitals, h)
	}

	networkRate := 0.0
	if networkTotal > 0 {
		networkRate = float64(networkOccupied) / float64(networkTotal)
	}

	s.auditLogRead(ctx, "ANALYTICS_VIEWED", "network_occupancy", uuid.Nil)
	return &NetworkOccupancyResponse{
		Hospitals:       hospitals,
		NetworkTotal:    networkTotal,
		NetworkOccupied: networkOccupied,
		NetworkRate:     networkRate,
	}, nil
}

// NetworkRevenueData represents revenue metrics for a single hospital.
type NetworkRevenueData struct {
	HospitalID      uuid.UUID `json:"hospital_id"`
	HospitalName    string    `json:"hospital_name"`
	TotalRevenue    int64     `json:"total_revenue_paisa"`
	InvoiceCount    int       `json:"invoice_count"`
	AvgInvoiceValue int64     `json:"avg_invoice_value_paisa"`
}

// NetworkRevenueResponse aggregates revenue across the network.
type NetworkRevenueResponse struct {
	Hospitals       []NetworkRevenueData `json:"hospitals"`
	NetworkRevenue  int64                `json:"network_total_revenue_paisa"`
	NetworkInvoices int                  `json:"network_total_invoices"`
}

// GetNetworkRevenue returns revenue metrics for all hospitals in the network.
//
//encore:api auth method=GET path=/reports/network/revenue
func (s *Service) GetNetworkRevenue(ctx context.Context) (*NetworkRevenueResponse, error) {
	rows, err := s.db.Query(ctx, `
		SELECT 
			h.id, h.name,
			COALESCE(SUM(i.total_amount), 0) as total_revenue,
			COUNT(i.id) as invoice_count
		FROM hospitals h
		LEFT JOIN invoices i ON i.tenant_id = h.id::text
			AND i.created_at >= NOW() - INTERVAL '30 days'
		WHERE h.status = 'active'
		GROUP BY h.id, h.name
		ORDER BY h.name
	`)
	if err != nil {
		return nil, errs.WrapCode(err, errs.Internal, "failed to get network revenue")
	}
	defer rows.Close()

	var hospitals []NetworkRevenueData
	var networkRevenue int64
	var networkInvoices int

	for rows.Next() {
		var h NetworkRevenueData
		var name sql.Null[string]
		var totalRevenue sql.Null[int64]
		err := rows.Scan(&h.HospitalID, &name, &totalRevenue, &h.InvoiceCount)
		if err != nil {
			continue
		}
		if name.Valid {
			h.HospitalName = name.V
		}
		if totalRevenue.Valid {
			h.TotalRevenue = totalRevenue.V
		}
		if h.InvoiceCount > 0 {
			h.AvgInvoiceValue = h.TotalRevenue / int64(h.InvoiceCount)
		}
		networkRevenue += h.TotalRevenue
		networkInvoices += h.InvoiceCount
		hospitals = append(hospitals, h)
	}

	s.auditLogRead(ctx, "ANALYTICS_VIEWED", "network_revenue", uuid.Nil)
	return &NetworkRevenueResponse{
		Hospitals:       hospitals,
		NetworkRevenue:  networkRevenue,
		NetworkInvoices: networkInvoices,
	}, nil
}

// NetworkSatisfactionData represents satisfaction scores for a single hospital.
type NetworkSatisfactionData struct {
	HospitalID   uuid.UUID `json:"hospital_id"`
	HospitalName string    `json:"hospital_name"`
	AvgRating    float64   `json:"avg_rating"`
	TotalReviews int       `json:"total_reviews"`
}

// NetworkSatisfactionResponse aggregates satisfaction across the network.
type NetworkSatisfactionResponse struct {
	Hospitals      []NetworkSatisfactionData `json:"hospitals"`
	NetworkRating  float64                   `json:"network_avg_rating"`
	NetworkReviews int                       `json:"network_total_reviews"`
}

// GetNetworkSatisfaction returns patient satisfaction scores for all hospitals.
//
//encore:api auth method=GET path=/reports/network/satisfaction
func (s *Service) GetNetworkSatisfaction(ctx context.Context) (*NetworkSatisfactionResponse, error) {
	rows, err := s.db.Query(ctx, `
		SELECT 
			h.id, h.name,
			COALESCE(AVG(f.rating), 0) as avg_rating,
			COUNT(f.id) as total_reviews
		FROM hospitals h
		LEFT JOIN feedback f ON f.tenant_id = h.id::text
			AND f.created_at >= NOW() - INTERVAL '30 days'
		WHERE h.status = 'active'
		GROUP BY h.id, h.name
		ORDER BY h.name
	`)
	if err != nil {
		return nil, errs.WrapCode(err, errs.Internal, "failed to get network satisfaction")
	}
	defer rows.Close()

	var hospitals []NetworkSatisfactionData
	var totalRating float64
	var totalReviews int

	for rows.Next() {
		var h NetworkSatisfactionData
		var name sql.Null[string]
		var avgRating sql.Null[float64]
		err := rows.Scan(&h.HospitalID, &name, &avgRating, &h.TotalReviews)
		if err != nil {
			continue
		}
		if name.Valid {
			h.HospitalName = name.V
		}
		if avgRating.Valid {
			h.AvgRating = avgRating.V
		}
		totalRating += h.AvgRating * float64(h.TotalReviews)
		totalReviews += h.TotalReviews
		hospitals = append(hospitals, h)
	}

	networkRating := 0.0
	if totalReviews > 0 {
		networkRating = totalRating / float64(totalReviews)
	}

	s.auditLogRead(ctx, "ANALYTICS_VIEWED", "network_satisfaction", uuid.Nil)
	return &NetworkSatisfactionResponse{
		Hospitals:      hospitals,
		NetworkRating:  networkRating,
		NetworkReviews: totalReviews,
	}, nil
}

func (s *Service) auditLogRead(ctx context.Context, action string, resourceType string, entityID uuid.UUID) {
	if s.logger == nil {
		return
	}
	s.logger.LogRead(ctx, action, resourceType, entityID)
}

func requireTenant(ctx context.Context) (uuid.UUID, error) {
	return requestctx.RequireTenantUUID(ctx)
}

func getUserID(ctx context.Context) uuid.UUID {
	userID, _ := auth.UserID()
	if userID == "" {
		return uuid.Nil
	}
	uid, _ := uuid.Parse(string(userID))
	return uid
}
