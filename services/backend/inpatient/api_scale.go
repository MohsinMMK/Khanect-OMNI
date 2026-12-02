package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Scale Tenant Quotas ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-tenant-quotas auth
func (s *Service) ListScaleTenantQuotas(ctx context.Context) (*ScaleTenantQuotaListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, max_users, max_patients, max_storage_gb, max_api_calls_per_minute, max_concurrent_sessions, current_users, current_patients, current_storage_gb, quota_enforced, plan_tier, created_at, updated_at FROM scale_tenant_quotas WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list tenant quotas"}
	}
	defer rows.Close()
	var items []ScaleTenantQuota
	for rows.Next() {
		var i ScaleTenantQuota
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MaxUsers, &i.MaxPatients, &i.MaxStorageGB, &i.MaxAPICallsPerMinute, &i.MaxConcurrentSessions, &i.CurrentUsers, &i.CurrentPatients, &i.CurrentStorageGB, &i.QuotaEnforced, &i.PlanTier, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan tenant quota"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate tenant quotas"}
	}
	return &ScaleTenantQuotaListResponse{Data: items}, nil
}

// ── 02 Scale Feature Flags ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-feature-flags auth
func (s *Service) ListScaleFeatureFlags(ctx context.Context) (*ScaleFeatureFlagListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, feature_name, feature_key, enabled, rollout_percentage, target_roles, target_tiers, description, created_by, created_at, updated_at FROM scale_feature_flags WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list feature flags"}
	}
	defer rows.Close()
	var items []ScaleFeatureFlag
	for rows.Next() {
		var i ScaleFeatureFlag
		var description sql.Null[string]
		var createdBy sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.FeatureName, &i.FeatureKey, &i.Enabled, &i.RolloutPercentage, &i.TargetRoles, &i.TargetTiers, &description, &createdBy, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan feature flag"}
		}
		if description.Valid {
			i.Description = &description.V
		}
		if createdBy.Valid {
			i.CreatedBy = &createdBy.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate feature flags"}
	}
	return &ScaleFeatureFlagListResponse{Data: items}, nil
}

// ── 03 Scale Webhooks ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-webhooks auth
func (s *Service) ListScaleWebhooks(ctx context.Context) (*ScaleWebhookListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, webhook_name, endpoint_url, event_types, secret_key, is_active, retry_count, timeout_seconds, last_triggered_at, last_status_code, failure_count, created_at, updated_at FROM scale_webhooks WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list webhooks"}
	}
	defer rows.Close()
	var items []ScaleWebhook
	for rows.Next() {
		var i ScaleWebhook
		var secretKey sql.Null[string]
		var lastTriggeredAt sql.Null[time.Time]
		var lastStatusCode sql.Null[int]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.WebhookName, &i.EndpointURL, &i.EventTypes, &secretKey, &i.IsActive, &i.RetryCount, &i.TimeoutSeconds, &lastTriggeredAt, &lastStatusCode, &i.FailureCount, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan webhook"}
		}
		if secretKey.Valid {
			i.SecretKey = &secretKey.V
		}
		if lastTriggeredAt.Valid {
			i.LastTriggeredAt = &lastTriggeredAt.V
		}
		if lastStatusCode.Valid {
			i.LastStatusCode = &lastStatusCode.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate webhooks"}
	}
	return &ScaleWebhookListResponse{Data: items}, nil
}

// ── 04 Scale Rate Limits ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-rate-limits auth
func (s *Service) ListScaleRateLimits(ctx context.Context) (*ScaleRateLimitListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, resource_type, limit_per_minute, limit_per_hour, limit_per_day, burst_allowance, current_minute_usage, current_hour_usage, current_day_usage, is_active, created_at, updated_at FROM scale_rate_limits WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list rate limits"}
	}
	defer rows.Close()
	var items []ScaleRateLimit
	for rows.Next() {
		var i ScaleRateLimit
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ResourceType, &i.LimitPerMinute, &i.LimitPerHour, &i.LimitPerDay, &i.BurstAllowance, &i.CurrentMinuteUsage, &i.CurrentHourUsage, &i.CurrentDayUsage, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan rate limit"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate rate limits"}
	}
	return &ScaleRateLimitListResponse{Data: items}, nil
}

// ── 05 Scale SSO Configs ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-sso-configs auth
func (s *Service) ListScaleSSOConfigs(ctx context.Context) (*ScaleSSOConfigListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, provider, provider_name, metadata_url, metadata_xml, entity_id, sso_url, slo_url, certificate, attribute_mappings, is_active, created_at, updated_at FROM scale_sso_configs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list SSO configs"}
	}
	defer rows.Close()
	var items []ScaleSSOConfig
	for rows.Next() {
		var i ScaleSSOConfig
		var metadataURL, metadataXML, entityID, ssoURL, sloURL, certificate sql.Null[string]
		var attributeMappings []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.Provider, &i.ProviderName, &metadataURL, &metadataXML, &entityID, &ssoURL, &sloURL, &certificate, &attributeMappings, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan SSO config"}
		}
		if metadataURL.Valid {
			i.MetadataURL = &metadataURL.V
		}
		if metadataXML.Valid {
			i.MetadataXML = &metadataXML.V
		}
		if entityID.Valid {
			i.EntityID = &entityID.V
		}
		if ssoURL.Valid {
			i.SSOURL = &ssoURL.V
		}
		if sloURL.Valid {
			i.SLOURL = &sloURL.V
		}
		if certificate.Valid {
			i.Certificate = &certificate.V
		}
		if len(attributeMappings) > 0 {
			i.AttributeMappings = attributeMappings
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate SSO configs"}
	}
	return &ScaleSSOConfigListResponse{Data: items}, nil
}

// ── 06 Scale API Gateway ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-api-gateway auth
func (s *Service) ListScaleAPIGateway(ctx context.Context) (*ScaleAPIGatewayListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, route_path, upstream_url, methods, auth_required, caching_enabled, cache_ttl_seconds, rate_limit_enabled, request_timeout_ms, circuit_breaker_enabled, is_active, created_at, updated_at FROM scale_api_gateway WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list API gateway configs"}
	}
	defer rows.Close()
	var items []ScaleAPIGateway
	for rows.Next() {
		var i ScaleAPIGateway
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RoutePath, &i.UpstreamURL, &i.Methods, &i.AuthRequired, &i.CachingEnabled, &i.CacheTTLSeconds, &i.RateLimitEnabled, &i.RequestTimeoutMs, &i.CircuitBreakerEnabled, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan API gateway config"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate API gateway configs"}
	}
	return &ScaleAPIGatewayListResponse{Data: items}, nil
}

// ── 07 Scale Load Balancing ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-load-balancing auth
func (s *Service) ListScaleLoadBalancing(ctx context.Context) (*ScaleLoadBalancingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, rule_name, service_name, algorithm, backend_instances, health_check_enabled, health_check_interval_seconds, health_check_path, sticky_sessions, is_active, created_at, updated_at FROM scale_load_balancing WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list load balancing rules"}
	}
	defer rows.Close()
	var items []ScaleLoadBalancing
	for rows.Next() {
		var i ScaleLoadBalancing
		var backendInstances []byte
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RuleName, &i.ServiceName, &i.Algorithm, &backendInstances, &i.HealthCheckEnabled, &i.HealthCheckIntervalSeconds, &i.HealthCheckPath, &i.StickySessions, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan load balancing rule"}
		}
		if len(backendInstances) > 0 {
			i.BackendInstances = backendInstances
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate load balancing rules"}
	}
	return &ScaleLoadBalancingListResponse{Data: items}, nil
}

// ── 08 Scale Auto Scaling ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-auto-scaling auth
func (s *Service) ListScaleAutoScaling(ctx context.Context) (*ScaleAutoScalingListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, policy_name, service_name, metric_type, scale_up_threshold, scale_down_threshold, min_instances, max_instances, scale_up_step, scale_down_step, cooldown_seconds, is_active, created_at, updated_at FROM scale_auto_scaling WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list auto scaling policies"}
	}
	defer rows.Close()
	var items []ScaleAutoScaling
	for rows.Next() {
		var i ScaleAutoScaling
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PolicyName, &i.ServiceName, &i.MetricType, &i.ScaleUpThreshold, &i.ScaleDownThreshold, &i.MinInstances, &i.MaxInstances, &i.ScaleUpStep, &i.ScaleDownStep, &i.CooldownSeconds, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan auto scaling policy"}
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate auto scaling policies"}
	}
	return &ScaleAutoScalingListResponse{Data: items}, nil
}

// ── 09 Scale Disaster Recovery ───────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-disaster-recovery auth
func (s *Service) ListScaleDisasterRecovery(ctx context.Context) (*ScaleDisasterRecoveryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, plan_name, recovery_objective_rpo_minutes, recovery_objective_rto_minutes, backup_frequency, backup_retention_days, replication_regions, last_backup_at, last_dr_test_at, dr_test_status, is_active, created_at, updated_at FROM scale_disaster_recovery WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list disaster recovery plans"}
	}
	defer rows.Close()
	var items []ScaleDisasterRecovery
	for rows.Next() {
		var i ScaleDisasterRecovery
		var lastBackupAt, lastDRTestAt sql.Null[time.Time]
		var drTestStatus sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PlanName, &i.RecoveryObjectiveRPOMinutes, &i.RecoveryObjectiveRTOMinutes, &i.BackupFrequency, &i.BackupRetentionDays, &i.ReplicationRegions, &lastBackupAt, &lastDRTestAt, &drTestStatus, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan disaster recovery plan"}
		}
		if lastBackupAt.Valid {
			i.LastBackupAt = &lastBackupAt.V
		}
		if lastDRTestAt.Valid {
			i.LastDRTestAt = &lastDRTestAt.V
		}
		if drTestStatus.Valid {
			i.DRTestStatus = &drTestStatus.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate disaster recovery plans"}
	}
	return &ScaleDisasterRecoveryListResponse{Data: items}, nil
}

// ── 10 Scale Backup Jobs ─────────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-backup-jobs auth
func (s *Service) ListScaleBackupJobs(ctx context.Context) (*ScaleBackupJobListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, job_name, backup_type, target_resource, schedule_cron, storage_location, encryption_enabled, compression_enabled, last_run_at, last_status, last_size_bytes, retention_days, is_active, created_at, updated_at FROM scale_backup_jobs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list backup jobs"}
	}
	defer rows.Close()
	var items []ScaleBackupJob
	for rows.Next() {
		var i ScaleBackupJob
		var lastRunAt sql.Null[time.Time]
		var lastStatus sql.Null[string]
		var lastSizeBytes sql.Null[int64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.JobName, &i.BackupType, &i.TargetResource, &i.ScheduleCron, &i.StorageLocation, &i.EncryptionEnabled, &i.CompressionEnabled, &lastRunAt, &lastStatus, &lastSizeBytes, &i.RetentionDays, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan backup job"}
		}
		if lastRunAt.Valid {
			i.LastRunAt = &lastRunAt.V
		}
		if lastStatus.Valid {
			i.LastStatus = &lastStatus.V
		}
		if lastSizeBytes.Valid {
			i.LastSizeBytes = &lastSizeBytes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate backup jobs"}
	}
	return &ScaleBackupJobListResponse{Data: items}, nil
}

// ── 11 Scale Monitoring Metrics ──────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-monitoring-metrics auth
func (s *Service) ListScaleMonitoringMetrics(ctx context.Context) (*ScaleMonitoringMetricListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, metric_name, metric_category, metric_value, metric_unit, resource_id, resource_type, collected_at, created_at FROM scale_monitoring_metrics WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list monitoring metrics"}
	}
	defer rows.Close()
	var items []ScaleMonitoringMetric
	for rows.Next() {
		var i ScaleMonitoringMetric
		var metricUnit, resourceID, resourceType sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.MetricName, &i.MetricCategory, &i.MetricValue, &metricUnit, &resourceID, &resourceType, &i.CollectedAt, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan monitoring metric"}
		}
		if metricUnit.Valid {
			i.MetricUnit = &metricUnit.V
		}
		if resourceID.Valid {
			i.ResourceID = &resourceID.V
		}
		if resourceType.Valid {
			i.ResourceType = &resourceType.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate monitoring metrics"}
	}
	return &ScaleMonitoringMetricListResponse{Data: items}, nil
}

// ── 12 Scale Alerting Rules ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/scale-alerting-rules auth
func (s *Service) ListScaleAlertingRules(ctx context.Context) (*ScaleAlertingRuleListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, rule_name, rule_description, metric_name, condition_operator, threshold_value, duration_minutes, severity, notification_channels, auto_resolve, is_active, created_at, updated_at FROM scale_alerting_rules WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list alerting rules"}
	}
	defer rows.Close()
	var items []ScaleAlertingRule
	for rows.Next() {
		var i ScaleAlertingRule
		var ruleDescription sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.RuleName, &ruleDescription, &i.MetricName, &i.ConditionOperator, &i.ThresholdValue, &i.DurationMinutes, &i.Severity, &i.NotificationChannels, &i.AutoResolve, &i.IsActive, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan alerting rule"}
		}
		if ruleDescription.Valid {
			i.RuleDescription = &ruleDescription.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate alerting rules"}
	}
	return &ScaleAlertingRuleListResponse{Data: items}, nil
}
