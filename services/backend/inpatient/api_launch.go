package inpatient

import (
	"context"
	"database/sql"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

//encore:api method=GET path=/inpatient/e2e-test-results auth
func (s *Service) ListE2ETestResults(ctx context.Context) (*E2ETestResultListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, test_suite, test_name, status, duration_ms, error_message, screenshot_url, created_at FROM e2e_test_results WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list e2e test results"}
	}
	defer rows.Close()
	var items []E2ETestResult
	for rows.Next() {
		var i E2ETestResult
		var dm sql.Null[int]
		var em, su sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TestSuite, &i.TestName, &i.Status, &dm, &em, &su, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan e2e test result"}
		}
		if dm.Valid {
			i.DurationMs = &dm.V
		}
		if em.Valid {
			i.ErrorMessage = &em.V
		}
		if su.Valid {
			i.ScreenshotURL = &su.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate e2e test result"}
	}
	return &E2ETestResultListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/performance-benchmarks auth
func (s *Service) ListPerformanceBenchmarks(ctx context.Context) (*PerformanceBenchmarkListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, benchmark_name, metric, value, unit, threshold, status, created_at FROM performance_benchmarks WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list performance benchmarks"}
	}
	defer rows.Close()
	var items []PerformanceBenchmark
	for rows.Next() {
		var i PerformanceBenchmark
		var th sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.BenchmarkName, &i.Metric, &i.Value, &i.Unit, &th, &i.Status, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan performance benchmark"}
		}
		if th.Valid {
			i.Threshold = &th.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate performance benchmark"}
	}
	return &PerformanceBenchmarkListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/security-audits auth
func (s *Service) ListSecurityAudits(ctx context.Context) (*SecurityAuditListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, audit_name, severity, finding, remediation, status, created_at, updated_at FROM security_audits WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list security audits"}
	}
	defer rows.Close()
	var items []SecurityAudit
	for rows.Next() {
		var i SecurityAudit
		var rem sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AuditName, &i.Severity, &i.Finding, &rem, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan security audit"}
		}
		if rem.Valid {
			i.Remediation = &rem.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate security audit"}
	}
	return &SecurityAuditListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/load-test-results auth
func (s *Service) ListLoadTestResults(ctx context.Context) (*LoadTestResultListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, test_name, concurrent_users, requests_per_second, avg_response_ms, p95_response_ms, error_rate_percent, status, created_at FROM load_test_results WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list load test results"}
	}
	defer rows.Close()
	var items []LoadTestResult
	for rows.Next() {
		var i LoadTestResult
		var rps, erp sql.Null[float64]
		var arm, p95 sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TestName, &i.ConcurrentUsers, &rps, &arm, &p95, &erp, &i.Status, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan load test result"}
		}
		if rps.Valid {
			i.RequestsPerSecond = &rps.V
		}
		if arm.Valid {
			i.AvgResponseMs = &arm.V
		}
		if p95.Valid {
			i.P95ResponseMs = &p95.V
		}
		if erp.Valid {
			i.ErrorRatePercent = &erp.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate load test result"}
	}
	return &LoadTestResultListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/chaos-experiments auth
func (s *Service) ListChaosExperiments(ctx context.Context) (*ChaosExperimentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, experiment_name, target_service, fault_type, duration_seconds, status, result_summary, created_at, updated_at FROM chaos_experiments WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list chaos experiments"}
	}
	defer rows.Close()
	var items []ChaosExperiment
	for rows.Next() {
		var i ChaosExperiment
		var rs sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ExperimentName, &i.TargetService, &i.FaultType, &i.DurationSeconds, &i.Status, &rs, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan chaos experiment"}
		}
		if rs.Valid {
			i.ResultSummary = &rs.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate chaos experiment"}
	}
	return &ChaosExperimentListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/project-documents auth
func (s *Service) ListProjectDocuments(ctx context.Context) (*ProjectDocumentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, doc_type, title, content, version, status, created_at, updated_at FROM project_documents WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list project documents"}
	}
	defer rows.Close()
	var items []ProjectDocument
	for rows.Next() {
		var i ProjectDocument
		var c sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DocType, &i.Title, &c, &i.Version, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan project document"}
		}
		if c.Valid {
			i.Content = &c.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate project document"}
	}
	return &ProjectDocumentListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/training-materials auth
func (s *Service) ListTrainingMaterials(ctx context.Context) (*TrainingMaterialListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, material_type, title, content_url, target_role, status, created_at, updated_at FROM training_materials WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list training materials"}
	}
	defer rows.Close()
	var items []TrainingMaterial
	for rows.Next() {
		var i TrainingMaterial
		var cu, tr sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MaterialType, &i.Title, &cu, &tr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan training material"}
		}
		if cu.Valid {
			i.ContentURL = &cu.V
		}
		if tr.Valid {
			i.TargetRole = &tr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate training material"}
	}
	return &TrainingMaterialListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/pilot-checklists auth
func (s *Service) ListPilotChecklists(ctx context.Context) (*PilotChecklistListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, checklist_name, items, completed_items, total_items, status, created_at, updated_at FROM pilot_checklists WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list pilot checklists"}
	}
	defer rows.Close()
	var items []PilotChecklist
	for rows.Next() {
		var i PilotChecklist
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ChecklistName, &i.Items, &i.CompletedItems, &i.TotalItems, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan pilot checklist"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate pilot checklist"}
	}
	return &PilotChecklistListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/go-live-runbooks auth
func (s *Service) ListGoLiveRunbooks(ctx context.Context) (*GoLiveRunbookListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, runbook_name, steps, rollback_plan, status, created_at, updated_at FROM go_live_runbooks WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list go-live runbooks"}
	}
	defer rows.Close()
	var items []GoLiveRunbook
	for rows.Next() {
		var i GoLiveRunbook
		var rp sql.Null[[]byte]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RunbookName, &i.Steps, &rp, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan go-live runbook"}
		}
		if rp.Valid {
			i.RollbackPlan = rp.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate go live runbook"}
	}
	return &GoLiveRunbookListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/monitoring-dashboards auth
func (s *Service) ListMonitoringDashboards(ctx context.Context) (*MonitoringDashboardListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, dashboard_name, dashboard_config, status, created_at, updated_at FROM monitoring_dashboards WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list monitoring dashboards"}
	}
	defer rows.Close()
	var items []MonitoringDashboard
	for rows.Next() {
		var i MonitoringDashboard
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DashboardName, &i.DashboardConfig, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan monitoring dashboard"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate monitoring dashboard"}
	}
	return &MonitoringDashboardListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/alerting-rules auth
func (s *Service) ListAlertingRules(ctx context.Context) (*AlertingRuleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, rule_name, condition, threshold_value, notification_channels, status, created_at, updated_at FROM alerting_rules WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list alerting rules"}
	}
	defer rows.Close()
	var items []AlertingRule
	for rows.Next() {
		var i AlertingRule
		var tv sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RuleName, &i.Condition, &tv, &i.NotificationChannels, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan alerting rule"}
		}
		if tv.Valid {
			i.ThresholdValue = &tv.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate alerting rule"}
	}
	return &AlertingRuleListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/support-escalations auth
func (s *Service) ListSupportEscalations(ctx context.Context) (*SupportEscalationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, issue_type, severity, description, assigned_to, escalation_level, status, created_at, updated_at FROM support_escalations WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list support escalations"}
	}
	defer rows.Close()
	var items []SupportEscalation
	for rows.Next() {
		var i SupportEscalation
		var at sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.IssueType, &i.Severity, &i.Description, &at, &i.EscalationLevel, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan support escalation"}
		}
		if at.Valid {
			i.AssignedTo = &at.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate support escalation"}
	}
	return &SupportEscalationListResponse{Data: items}, nil
}
