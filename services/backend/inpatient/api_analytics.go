package inpatient

import (
	"context"
	"database/sql"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

//encore:api method=GET path=/inpatient/analytics/executive-dashboards auth
func (s *Service) ListAnalyticsExecutiveDashboards(ctx context.Context) (*AnalyticsExecutiveDashboardListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, dashboard_name, dashboard_config, status, created_at, updated_at FROM analytics_executive_dashboards WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list executive dashboards"}
	}
	defer rows.Close()
	var items []AnalyticsExecutiveDashboard
	for rows.Next() {
		var i AnalyticsExecutiveDashboard
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DashboardName, &i.DashboardConfig, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan executive dashboard"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate executive dashboards"}
	}
	return &AnalyticsExecutiveDashboardListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/revenue auth
func (s *Service) ListAnalyticsRevenue(ctx context.Context) (*AnalyticsRevenueListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, period, total_revenue, inpatient_revenue, outpatient_revenue, pharmacy_revenue, diagnostics_revenue, other_revenue, created_at FROM analytics_revenue WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list revenue analytics"}
	}
	defer rows.Close()
	var items []AnalyticsRevenue
	for rows.Next() {
		var i AnalyticsRevenue
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Period, &i.TotalRevenue, &i.InpatientRevenue, &i.OutpatientRevenue, &i.PharmacyRevenue, &i.DiagnosticsRevenue, &i.OtherRevenue, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan revenue"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate revenue analytics"}
	}
	return &AnalyticsRevenueListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/demographics auth
func (s *Service) ListAnalyticsDemographics(ctx context.Context) (*AnalyticsDemographicsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, age_group, gender, count, period, created_at FROM analytics_demographics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list demographics"}
	}
	defer rows.Close()
	var items []AnalyticsDemographics
	for rows.Next() {
		var i AnalyticsDemographics
		var gender sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AgeGroup, &gender, &i.Count, &i.Period, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan demographics"}
		}
		if gender.Valid {
			i.Gender = &gender.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate demographics"}
	}
	return &AnalyticsDemographicsListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/clinical-outcomes auth
func (s *Service) ListAnalyticsClinicalOutcomes(ctx context.Context) (*AnalyticsClinicalOutcomeListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, outcome_type, department, success_count, total_count, period, created_at FROM analytics_clinical_outcomes WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list clinical outcomes"}
	}
	defer rows.Close()
	var items []AnalyticsClinicalOutcome
	for rows.Next() {
		var i AnalyticsClinicalOutcome
		var dept sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.OutcomeType, &dept, &i.SuccessCount, &i.TotalCount, &i.Period, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan clinical outcome"}
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate clinical outcomes"}
	}
	return &AnalyticsClinicalOutcomeListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/operational-efficiency auth
func (s *Service) ListAnalyticsOperationalEfficiency(ctx context.Context) (*AnalyticsOperationalEfficiencyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, metric_name, metric_value, unit, department, period, created_at FROM analytics_operational_efficiency WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list operational efficiency"}
	}
	defer rows.Close()
	var items []AnalyticsOperationalEfficiency
	for rows.Next() {
		var i AnalyticsOperationalEfficiency
		var unit, dept sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MetricName, &i.MetricValue, &unit, &dept, &i.Period, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan operational efficiency"}
		}
		if unit.Valid {
			i.Unit = &unit.V
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate operational efficiency"}
	}
	return &AnalyticsOperationalEfficiencyListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/predictive-occupancy auth
func (s *Service) ListAnalyticsPredictiveOccupancy(ctx context.Context) (*AnalyticsPredictiveOccupancyListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, ward_type, predicted_occupancy, prediction_date, confidence_score, created_at FROM analytics_predictive_occupancy WHERE tenant_id = $1 ORDER BY prediction_date DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list predictive occupancy"}
	}
	defer rows.Close()
	var items []AnalyticsPredictiveOccupancy
	for rows.Next() {
		var i AnalyticsPredictiveOccupancy
		var cs sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.WardType, &i.PredictedOccupancy, &i.PredictionDate, &cs, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan predictive occupancy"}
		}
		if cs.Valid {
			i.ConfidenceScore = &cs.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate predictive occupancy"}
	}
	return &AnalyticsPredictiveOccupancyListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/alos auth
func (s *Service) ListAnalyticsALOS(ctx context.Context) (*AnalyticsALOSListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, department, avg_length_of_stay, period, benchmark, created_at FROM analytics_alos WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list ALOS"}
	}
	defer rows.Close()
	var items []AnalyticsALOS
	for rows.Next() {
		var i AnalyticsALOS
		var bench sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Department, &i.AvgLengthOfStay, &i.Period, &bench, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan ALOS"}
		}
		if bench.Valid {
			i.Benchmark = &bench.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate ALOS"}
	}
	return &AnalyticsALOSListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/readmission-rates auth
func (s *Service) ListAnalyticsReadmissionRates(ctx context.Context) (*AnalyticsReadmissionRateListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, department, readmission_count, total_discharges, rate_percent, period, created_at FROM analytics_readmission_rates WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list readmission rates"}
	}
	defer rows.Close()
	var items []AnalyticsReadmissionRate
	for rows.Next() {
		var i AnalyticsReadmissionRate
		var dept sql.Null[string]
		var rp sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &dept, &i.ReadmissionCount, &i.TotalDischarges, &rp, &i.Period, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan readmission rate"}
		}
		if dept.Valid {
			i.Department = &dept.V
		}
		if rp.Valid {
			i.RatePercent = &rp.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate readmission rates"}
	}
	return &AnalyticsReadmissionRateListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/doctor-performance auth
func (s *Service) ListAnalyticsDoctorPerformance(ctx context.Context) (*AnalyticsDoctorPerformanceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, doctor_id, patient_count, avg_consultation_time, satisfaction_score, period, created_at FROM analytics_doctor_performance WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list doctor performance"}
	}
	defer rows.Close()
	var items []AnalyticsDoctorPerformance
	for rows.Next() {
		var i AnalyticsDoctorPerformance
		var act sql.Null[int]
		var ss sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DoctorID, &i.PatientCount, &act, &ss, &i.Period, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan doctor performance"}
		}
		if act.Valid {
			i.AvgConsultationTime = &act.V
		}
		if ss.Valid {
			i.SatisfactionScore = &ss.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate doctor performance"}
	}
	return &AnalyticsDoctorPerformanceListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/department-pnl auth
func (s *Service) ListAnalyticsDepartmentPnL(ctx context.Context) (*AnalyticsDepartmentPnLListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, department, revenue, expenses, profit, period, created_at FROM analytics_department_pnl WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list department P&L"}
	}
	defer rows.Close()
	var items []AnalyticsDepartmentPnL
	for rows.Next() {
		var i AnalyticsDepartmentPnL
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Department, &i.Revenue, &i.Expenses, &i.Profit, &i.Period, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan department P&L"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate department P&L"}
	}
	return &AnalyticsDepartmentPnLListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/custom-reports auth
func (s *Service) ListAnalyticsCustomReports(ctx context.Context) (*AnalyticsCustomReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, report_name, report_query, report_config, created_by, status, created_at, updated_at FROM analytics_custom_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list custom reports"}
	}
	defer rows.Close()
	var items []AnalyticsCustomReport
	for rows.Next() {
		var i AnalyticsCustomReport
		var cb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ReportName, &i.ReportQuery, &i.ReportConfig, &cb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan custom report"}
		}
		if cb.Valid {
			i.CreatedBy = &cb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate custom reports"}
	}
	return &AnalyticsCustomReportListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/analytics/data-exports auth
func (s *Service) ListAnalyticsDataExports(ctx context.Context) (*AnalyticsDataExportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermAnalyticsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, export_name, export_format, export_query, status, file_url, created_by, created_at, updated_at FROM analytics_data_exports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list data exports"}
	}
	defer rows.Close()
	var items []AnalyticsDataExport
	for rows.Next() {
		var i AnalyticsDataExport
		var eq, fu sql.Null[string]
		var cb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ExportName, &i.ExportFormat, &eq, &i.Status, &fu, &cb, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan data export"}
		}
		if eq.Valid {
			i.ExportQuery = &eq.V
		}
		if fu.Valid {
			i.FileURL = &fu.V
		}
		if cb.Valid {
			i.CreatedBy = &cb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate data exports"}
	}
	return &AnalyticsDataExportListResponse{Data: items}, nil
}
