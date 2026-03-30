// Package reports provides the reports service implementation.
package reports

import (
	"context"
	"database/sql"
	"fmt"
	"strconv"
	"time"

	"encore.dev/beta/auth"
	"encore.dev/beta/errs"
	"encore.dev/storage/sqldb"
	"github.com/google/uuid"

	"backend/auditlog"
	"backend/tenant"
)

// Service provides report generation operations.
//
//encore:service
type Service struct {
	db     *sqldb.Database
	logger *auditlog.Logger
}

var dbReports = sqldb.NewDatabase("reports", sqldb.DatabaseConfig{
	Migrations: "./migrations",
})

// initService initializes the reports service with its database.
func initService() (*Service, error) {
	return &Service{
		db:     dbReports,
		logger: auditlog.NewLogger(dbReports),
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
		GeneratedAt: time.Now(),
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
	var totalValue sql.NullInt64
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
	report.TotalValue = totalValue.Int64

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
		GeneratedAt: time.Now(),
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
		GeneratedAt: time.Now(),
		TenantID:    tenantID,
		PeriodStart: startDate,
		PeriodEnd:   endDate,
	}

	// Get total consumption (negative differences = consumption)
	var totalConsumed sql.NullInt64
	var totalValue sql.NullInt64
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
	report.TotalConsumed = int(totalConsumed.Int64)
	report.TotalValue = totalValue.Int64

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
		GeneratedAt: time.Now(),
		TenantID:    tenantID,
		Method:      "Average Cost", // Default method
	}

	// Get total value and quantity
	var totalValue sql.NullInt64
	var totalQty sql.NullInt64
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
	report.TotalValue = totalValue.Int64
	report.TotalQuantity = int(totalQty.Int64)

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
		GeneratedAt: time.Now(),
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
	args := []interface{}{tenantID}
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
		CreatedAt:  time.Now(),
		UpdatedAt:  time.Now(),
		CreatedBy:  getUserID(ctx),
	}

	// Calculate next run time based on schedule (simplified - would use cron parser)
	nextRun := time.Now().Add(24 * time.Hour)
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
	args := []interface{}{tenantID}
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
		if err == sql.ErrNoRows {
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
	existing.UpdatedAt = time.Now()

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
