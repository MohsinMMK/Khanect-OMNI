package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

//encore:api method=GET path=/inpatient/cross-hospital-transfers auth
func (s *Service) ListCrossHospitalTransfers(ctx context.Context) (*CrossHospitalTransferListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, patient_id, from_hospital_id, to_hospital_id, transfer_reason, status, transferred_at, created_at, updated_at FROM cross_hospital_transfers WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list cross-hospital transfers"}
	}
	defer rows.Close()
	var items []CrossHospitalTransfer
	for rows.Next() {
		var i CrossHospitalTransfer
		var reason sql.Null[string]
		var ta sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PatientID, &i.FromHospitalID, &i.ToHospitalID, &reason, &i.Status, &ta, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan cross-hospital transfer"}
		}
		if reason.Valid {
			i.TransferReason = &reason.V
		}
		if ta.Valid {
			i.TransferredAt = &ta.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate cross hospital transfer"}
	}
	return &CrossHospitalTransferListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/shared-resources auth
func (s *Service) ListSharedResources(ctx context.Context) (*SharedResourceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, resource_type, resource_id, owning_hospital_id, shared_with_hospital_id, status, created_at, updated_at FROM shared_resources WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list shared resources"}
	}
	defer rows.Close()
	var items []SharedResource
	for rows.Next() {
		var i SharedResource
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ResourceType, &i.ResourceID, &i.OwningHospitalID, &i.SharedWithHospitalID, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan shared resource"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate shared resource"}
	}
	return &SharedResourceListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/group-reports auth
func (s *Service) ListGroupReports(ctx context.Context) (*GroupReportListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, report_type, hospitals_included, report_data, generated_by, created_at FROM group_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list group reports"}
	}
	defer rows.Close()
	var items []GroupReport
	for rows.Next() {
		var i GroupReport
		var gb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ReportType, &i.HospitalsIncluded, &i.ReportData, &gb, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan group report"}
		}
		if gb.Valid {
			i.GeneratedBy = &gb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate group report"}
	}
	return &GroupReportListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/hospital-groups auth
func (s *Service) ListHospitalGroups(ctx context.Context) (*HospitalGroupListResponse, error) {
	_, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	// hospital_groups has no tenant_id — scope to groups the caller administers.
	userID := getUserID(ctx)
	if userID == uuid.Nil {
		return &HospitalGroupListResponse{Data: []HospitalGroup{}}, nil
	}
	rows, err := s.db.Query(ctx, `SELECT id, group_name, admin_user_id, status, created_at, updated_at FROM hospital_groups WHERE admin_user_id = $1 ORDER BY group_name`, userID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list hospital groups"}
	}
	defer rows.Close()
	var items []HospitalGroup
	for rows.Next() {
		var i HospitalGroup
		var auid sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.GroupName, &auid, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan hospital group"}
		}
		if auid.Valid {
			i.AdminUserID = &auid.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate hospital group"}
	}
	return &HospitalGroupListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/white-label-configs auth
func (s *Service) ListWhiteLabelConfigs(ctx context.Context) (*WhiteLabelConfigListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, hospital_name, logo_url, primary_color, secondary_color, custom_domain, status, created_at, updated_at FROM white_label_configs WHERE tenant_id = $1`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list white-label configs"}
	}
	defer rows.Close()
	var items []WhiteLabelConfig
	for rows.Next() {
		var i WhiteLabelConfig
		var logo, pc, sc, cd sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.HospitalName, &logo, &pc, &sc, &cd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan white-label config"}
		}
		if logo.Valid {
			i.LogoURL = &logo.V
		}
		if pc.Valid {
			i.PrimaryColor = &pc.V
		}
		if sc.Valid {
			i.SecondaryColor = &sc.V
		}
		if cd.Valid {
			i.CustomDomain = &cd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate white label config"}
	}
	return &WhiteLabelConfigListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/tenant-onboardings auth
func (s *Service) ListTenantOnboardings(ctx context.Context) (*TenantOnboardingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, hospital_name, admin_email, onboarding_status, config, created_at, updated_at FROM tenant_onboardings WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tenant onboardings"}
	}
	defer rows.Close()
	var items []TenantOnboarding
	for rows.Next() {
		var i TenantOnboarding
		if err := rows.Scan(&i.ID, &i.TenantID, &i.HospitalName, &i.AdminEmail, &i.OnboardingStatus, &i.Config, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tenant onboarding"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tenant onboarding"}
	}
	return &TenantOnboardingListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/dr-configs auth
func (s *Service) ListDRConfigs(ctx context.Context) (*DRConfigListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, primary_region, dr_region, rpo_minutes, rto_minutes, last_dr_test, status, created_at, updated_at FROM dr_configs WHERE tenant_id = $1`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list DR configs"}
	}
	defer rows.Close()
	var items []DRConfig
	for rows.Next() {
		var i DRConfig
		var ldt sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PrimaryRegion, &i.DRRegion, &i.RPOMinutes, &i.RTOMinutes, &ldt, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan DR config"}
		}
		if ldt.Valid {
			i.LastDRTest = &ldt.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate dr config"}
	}
	return &DRConfigListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/lb-configs auth
func (s *Service) ListLBConfigs(ctx context.Context) (*LBConfigListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, traffic_rule, weight, target_region, status, created_at, updated_at FROM lb_configs WHERE tenant_id = $1`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list LB configs"}
	}
	defer rows.Close()
	var items []LBConfig
	for rows.Next() {
		var i LBConfig
		if err := rows.Scan(&i.ID, &i.TenantID, &i.TrafficRule, &i.Weight, &i.TargetRegion, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan LB config"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate lb config"}
	}
	return &LBConfigListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/shard-mappings auth
func (s *Service) ListShardMappings(ctx context.Context) (*ShardMappingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermSettingsView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, shard_key, shard_id, db_host, status, created_at, updated_at FROM shard_mappings WHERE tenant_id = $1`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list shard mappings"}
	}
	defer rows.Close()
	var items []ShardMapping
	for rows.Next() {
		var i ShardMapping
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ShardKey, &i.ShardID, &i.DBHost, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan shard mapping"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate shard mapping"}
	}
	return &ShardMappingListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/monitoring-alerts auth
func (s *Service) ListMonitoringAlerts(ctx context.Context) (*MonitoringAlertListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, alert_type, severity, message, acknowledged_by, acknowledged_at, created_at FROM monitoring_alerts WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list monitoring alerts"}
	}
	defer rows.Close()
	var items []MonitoringAlert
	for rows.Next() {
		var i MonitoringAlert
		var ab sql.Null[uuid.UUID]
		var aa sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AlertType, &i.Severity, &i.Message, &ab, &aa, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan monitoring alert"}
		}
		if ab.Valid {
			i.AcknowledgedBy = &ab.V
		}
		if aa.Valid {
			i.AcknowledgedAt = &aa.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate monitoring alert"}
	}
	return &MonitoringAlertListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/group-billing-invoices auth
func (s *Service) ListGroupBillingInvoices(ctx context.Context) (*GroupBillingInvoiceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, hospital_id, invoice_period, amount, status, created_at, updated_at FROM group_billing_invoices WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list group billing invoices"}
	}
	defer rows.Close()
	var items []GroupBillingInvoice
	for rows.Next() {
		var i GroupBillingInvoice
		if err := rows.Scan(&i.ID, &i.TenantID, &i.HospitalID, &i.InvoicePeriod, &i.Amount, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan group billing invoice"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate group billing invoice"}
	}
	return &GroupBillingInvoiceListResponse{Data: items}, nil
}

//encore:api method=GET path=/inpatient/group-security-audits auth
func (s *Service) ListGroupSecurityAudits(ctx context.Context) (*GroupSecurityAuditListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, audit_type, findings, status, created_at, updated_at FROM group_security_audits WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list group security audits"}
	}
	defer rows.Close()
	var items []GroupSecurityAudit
	for rows.Next() {
		var i GroupSecurityAudit
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AuditType, &i.Findings, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan group security audit"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate group security audit"}
	}
	return &GroupSecurityAuditListResponse{Data: items}, nil
}
