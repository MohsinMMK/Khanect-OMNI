package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 API Gateways ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-api-gateways auth
func (s *Service) ListPlatformAPIGateways(ctx context.Context) (*PlatformAPIGatewayListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, gateway_name, gateway_version, endpoint_url, auth_type, rate_limit_requests, rate_limit_window_seconds, timeout_seconds, retry_count, circuit_breaker_enabled, logging_enabled, status, created_at, updated_at FROM platform_api_gateways WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform API gateways"}
	}
	defer rows.Close()
	var items []PlatformAPIGateway
	for rows.Next() {
		var i PlatformAPIGateway
		var gv, eu, at sql.Null[string]
		var cbe, le sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.GatewayName, &gv, &eu, &at, &i.RateLimitRequests, &i.RateLimitWindowSeconds, &i.TimeoutSeconds, &i.RetryCount, &cbe, &le, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform API gateway"}
		}
		if gv.Valid {
			i.GatewayVersion = &gv.V
		}
		if eu.Valid {
			i.EndpointURL = &eu.V
		}
		if at.Valid {
			i.AuthType = &at.V
		}
		if cbe.Valid {
			i.CircuitBreakerEnabled = &cbe.V
		}
		if le.Valid {
			i.LoggingEnabled = &le.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform API gateways"}
	}
	return &PlatformAPIGatewayListResponse{Data: items}, nil
}

// ── 02 Developer Portals ───────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-developer-portals auth
func (s *Service) ListPlatformDeveloperPortals(ctx context.Context) (*PlatformDeveloperPortalListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, portal_name, portal_url, api_docs_url, sdk_download_url, webhook_docs_url, sample_code_url, changelog_url, support_email, support_slack, status, created_at, updated_at FROM platform_developer_portals WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform developer portals"}
	}
	defer rows.Close()
	var items []PlatformDeveloperPortal
	for rows.Next() {
		var i PlatformDeveloperPortal
		var pu, adu, sdu, wdu, scu, cu, se, ss sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PortalName, &pu, &adu, &sdu, &wdu, &scu, &cu, &se, &ss, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform developer portal"}
		}
		if pu.Valid {
			i.PortalURL = &pu.V
		}
		if adu.Valid {
			i.APIDocsURL = &adu.V
		}
		if sdu.Valid {
			i.SDKDownloadURL = &sdu.V
		}
		if wdu.Valid {
			i.WebhookDocsURL = &wdu.V
		}
		if scu.Valid {
			i.SampleCodeURL = &scu.V
		}
		if cu.Valid {
			i.ChangelogURL = &cu.V
		}
		if se.Valid {
			i.SupportEmail = &se.V
		}
		if ss.Valid {
			i.SupportSlack = &ss.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform developer portals"}
	}
	return &PlatformDeveloperPortalListResponse{Data: items}, nil
}

// ── 03 Partner Integrations ────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-partner-integrations auth
func (s *Service) ListPlatformPartnerIntegrations(ctx context.Context) (*PlatformPartnerIntegrationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, partner_name, partner_type, integration_name, api_key, webhook_url, event_types, last_sync_date, sync_status, error_count, status, created_at, updated_at FROM platform_partner_integrations WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform partner integrations"}
	}
	defer rows.Close()
	var items []PlatformPartnerIntegration
	for rows.Next() {
		var i PlatformPartnerIntegration
		var pt, iname, ak, wu, et sql.Null[string]
		var lsd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PartnerName, &pt, &iname, &ak, &wu, &et, &lsd, &i.SyncStatus, &i.ErrorCount, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform partner integration"}
		}
		if pt.Valid {
			i.PartnerType = &pt.V
		}
		if iname.Valid {
			i.IntegrationName = &iname.V
		}
		if ak.Valid {
			i.APIKey = &ak.V
		}
		if wu.Valid {
			i.WebhookURL = &wu.V
		}
		if et.Valid {
			i.EventTypes = &et.V
		}
		if lsd.Valid {
			i.LastSyncDate = &lsd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform partner integrations"}
	}
	return &PlatformPartnerIntegrationListResponse{Data: items}, nil
}

// ── 04 Marketplace ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-marketplace auth
func (s *Service) ListPlatformMarketplace(ctx context.Context) (*PlatformMarketplaceListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, app_name, app_version, developer_name, category, description, pricing_model, price, install_count, rating, review_count, app_icon_url, app_screenshots, changelog, status, created_at, updated_at FROM platform_marketplace WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform marketplace"}
	}
	defer rows.Close()
	var items []PlatformMarketplace
	for rows.Next() {
		var i PlatformMarketplace
		var av, dn, cat, desc, pm, aiurl, asu, chg sql.Null[string]
		var price, rat sql.Null[float64]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.AppName, &av, &dn, &cat, &desc, &pm, &price, &i.InstallCount, &rat, &i.ReviewCount, &aiurl, &asu, &chg, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform marketplace item"}
		}
		if av.Valid {
			i.AppVersion = &av.V
		}
		if dn.Valid {
			i.DeveloperName = &dn.V
		}
		if cat.Valid {
			i.Category = &cat.V
		}
		if desc.Valid {
			i.Description = &desc.V
		}
		if pm.Valid {
			i.PricingModel = &pm.V
		}
		if price.Valid {
			i.Price = &price.V
		}
		if rat.Valid {
			i.Rating = &rat.V
		}
		if aiurl.Valid {
			i.AppIconURL = &aiurl.V
		}
		if asu.Valid {
			i.AppScreenshots = &asu.V
		}
		if chg.Valid {
			i.Changelog = &chg.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform marketplace"}
	}
	return &PlatformMarketplaceListResponse{Data: items}, nil
}

// ── 05 Plugins ─────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-plugins auth
func (s *Service) ListPlatformPlugins(ctx context.Context) (*PlatformPluginListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, plugin_name, plugin_version, plugin_type, hook_points, config_schema, default_config, enabled, priority, status, created_at, updated_at FROM platform_plugins WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform plugins"}
	}
	defer rows.Close()
	var items []PlatformPlugin
	for rows.Next() {
		var i PlatformPlugin
		var pv, pt, hp sql.Null[string]
		var cs, dc sql.Null[[]byte]
		var en sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.PluginName, &pv, &pt, &hp, &cs, &dc, &en, &i.Priority, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform plugin"}
		}
		if pv.Valid {
			i.PluginVersion = &pv.V
		}
		if pt.Valid {
			i.PluginType = &pt.V
		}
		if hp.Valid {
			i.HookPoints = &hp.V
		}
		if cs.Valid {
			i.ConfigSchema = cs.V
		}
		if dc.Valid {
			i.DefaultConfig = dc.V
		}
		if en.Valid {
			i.Enabled = &en.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform plugins"}
	}
	return &PlatformPluginListResponse{Data: items}, nil
}

// ── 06 Deployments ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-deployments auth
func (s *Service) ListPlatformDeployments(ctx context.Context) (*PlatformDeploymentListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, deployment_name, environment, region, version_tag, git_commit, build_id, deploy_date, deployed_by, rollback_version, health_check_url, metrics_url, logs_url, status, created_at, updated_at FROM platform_deployments WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform deployments"}
	}
	defer rows.Close()
	var items []PlatformDeployment
	for rows.Next() {
		var i PlatformDeployment
		var env, reg, vt, gc, bid, db, rv, hcu, mu, lu sql.Null[string]
		var dd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DeploymentName, &env, &reg, &vt, &gc, &bid, &dd, &db, &rv, &hcu, &mu, &lu, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform deployment"}
		}
		if env.Valid {
			i.Environment = &env.V
		}
		if reg.Valid {
			i.Region = &reg.V
		}
		if vt.Valid {
			i.VersionTag = &vt.V
		}
		if gc.Valid {
			i.GitCommit = &gc.V
		}
		if bid.Valid {
			i.BuildID = &bid.V
		}
		if dd.Valid {
			i.DeployDate = &dd.V
		}
		if db.Valid {
			i.DeployedBy = &db.V
		}
		if rv.Valid {
			i.RollbackVersion = &rv.V
		}
		if hcu.Valid {
			i.HealthCheckURL = &hcu.V
		}
		if mu.Valid {
			i.MetricsURL = &mu.V
		}
		if lu.Valid {
			i.LogsURL = &lu.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform deployments"}
	}
	return &PlatformDeploymentListResponse{Data: items}, nil
}

// ── 07 Feature Flags ───────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-feature-flags auth
func (s *Service) ListPlatformFeatureFlags(ctx context.Context) (*PlatformFeatureFlagListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, flag_name, flag_key, description, default_value, allowed_values, rollout_percentage, target_user_segments, target_tenants, enabled, status, created_at, updated_at FROM platform_feature_flags WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform feature flags"}
	}
	defer rows.Close()
	var items []PlatformFeatureFlag
	for rows.Next() {
		var i PlatformFeatureFlag
		var desc, dv, av, tus, tt sql.Null[string]
		var en sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.FlagName, &i.FlagKey, &desc, &dv, &av, &i.RolloutPercentage, &tus, &tt, &en, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform feature flag"}
		}
		if desc.Valid {
			i.Description = &desc.V
		}
		if dv.Valid {
			i.DefaultValue = &dv.V
		}
		if av.Valid {
			i.AllowedValues = &av.V
		}
		if tus.Valid {
			i.TargetUserSegments = &tus.V
		}
		if tt.Valid {
			i.TargetTenants = &tt.V
		}
		if en.Valid {
			i.Enabled = &en.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform feature flags"}
	}
	return &PlatformFeatureFlagListResponse{Data: items}, nil
}

// ── 08 Webhooks ────────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-webhooks auth
func (s *Service) ListPlatformWebhooks(ctx context.Context) (*PlatformWebhookListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, webhook_name, event_type, endpoint_url, http_method, headers, payload_template, secret, retry_policy, max_retries, timeout_seconds, last_triggered_at, success_count, failure_count, status, created_at, updated_at FROM platform_webhooks WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform webhooks"}
	}
	defer rows.Close()
	var items []PlatformWebhook
	for rows.Next() {
		var i PlatformWebhook
		var hm, pt, sec, rp sql.Null[string]
		var h sql.Null[[]byte]
		var lta sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.WebhookName, &i.EventType, &i.EndpointURL, &hm, &h, &pt, &sec, &rp, &i.MaxRetries, &i.TimeoutSeconds, &lta, &i.SuccessCount, &i.FailureCount, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform webhook"}
		}
		if hm.Valid {
			i.HTTPMethod = &hm.V
		}
		if h.Valid {
			i.Headers = h.V
		}
		if pt.Valid {
			i.PayloadTemplate = &pt.V
		}
		if sec.Valid {
			i.Secret = &sec.V
		}
		if rp.Valid {
			i.RetryPolicy = &rp.V
		}
		if lta.Valid {
			i.LastTriggeredAt = &lta.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform webhooks"}
	}
	return &PlatformWebhookListResponse{Data: items}, nil
}

// ── 09 Audit Logs ──────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-audit-logs auth
func (s *Service) ListPlatformAuditLogs(ctx context.Context) (*PlatformAuditLogListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, user_id, action, resource_type, resource_id, old_values, new_values, ip_address, user_agent, session_id, success, error_message, created_at FROM platform_audit_logs WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform audit logs"}
	}
	defer rows.Close()
	var items []PlatformAuditLog
	for rows.Next() {
		var i PlatformAuditLog
		var uid sql.Null[uuid.UUID]
		var rt, rid, ip, ua, sid, em sql.Null[string]
		var ov, nv sql.Null[[]byte]
		var succ sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &uid, &i.Action, &rt, &rid, &ov, &nv, &ip, &ua, &sid, &succ, &em, &i.CreatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform audit log"}
		}
		if uid.Valid {
			i.UserID = &uid.V
		}
		if rt.Valid {
			i.ResourceType = &rt.V
		}
		if rid.Valid {
			i.ResourceID = &rid.V
		}
		if ov.Valid {
			i.OldValues = ov.V
		}
		if nv.Valid {
			i.NewValues = nv.V
		}
		if ip.Valid {
			i.IPAddress = &ip.V
		}
		if ua.Valid {
			i.UserAgent = &ua.V
		}
		if sid.Valid {
			i.SessionID = &sid.V
		}
		if succ.Valid {
			i.Success = &succ.V
		}
		if em.Valid {
			i.ErrorMessage = &em.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform audit logs"}
	}
	return &PlatformAuditLogListResponse{Data: items}, nil
}

// ── 10 Rate Limits ─────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-rate-limits auth
func (s *Service) ListPlatformRateLimits(ctx context.Context) (*PlatformRateLimitListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, limit_name, limit_type, max_requests, window_seconds, burst_size, scope, target_resource, current_usage, reset_at, status, created_at, updated_at FROM platform_rate_limits WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform rate limits"}
	}
	defer rows.Close()
	var items []PlatformRateLimit
	for rows.Next() {
		var i PlatformRateLimit
		var lt, sc, tr sql.Null[string]
		var ra sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.LimitName, &lt, &i.MaxRequests, &i.WindowSeconds, &i.BurstSize, &sc, &tr, &i.CurrentUsage, &ra, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform rate limit"}
		}
		if lt.Valid {
			i.LimitType = &lt.V
		}
		if sc.Valid {
			i.Scope = &sc.V
		}
		if tr.Valid {
			i.TargetResource = &tr.V
		}
		if ra.Valid {
			i.ResetAt = &ra.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform rate limits"}
	}
	return &PlatformRateLimitListResponse{Data: items}, nil
}

// ── 11 Service Health ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-service-health auth
func (s *Service) ListPlatformServiceHealth(ctx context.Context) (*PlatformServiceHealthListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, service_name, service_version, health_check_url, uptime_percentage, avg_response_time_ms, error_rate, last_checked_at, last_incident_at, incident_count, status, created_at, updated_at FROM platform_service_health WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform service health"}
	}
	defer rows.Close()
	var items []PlatformServiceHealth
	for rows.Next() {
		var i PlatformServiceHealth
		var sv, hcu sql.Null[string]
		var up, er sql.Null[float64]
		var art sql.Null[int]
		var lca, lia sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ServiceName, &sv, &hcu, &up, &art, &er, &lca, &lia, &i.IncidentCount, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform service health"}
		}
		if sv.Valid {
			i.ServiceVersion = &sv.V
		}
		if hcu.Valid {
			i.HealthCheckURL = &hcu.V
		}
		if up.Valid {
			i.UptimePercentage = &up.V
		}
		if art.Valid {
			i.AvgResponseTimeMs = &art.V
		}
		if er.Valid {
			i.ErrorRate = &er.V
		}
		if lca.Valid {
			i.LastCheckedAt = &lca.V
		}
		if lia.Valid {
			i.LastIncidentAt = &lia.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform service health"}
	}
	return &PlatformServiceHealthListResponse{Data: items}, nil
}

// ── 12 Changelog ───────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-changelog auth
func (s *Service) ListPlatformChangelog(ctx context.Context) (*PlatformChangelogListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, version_tag, release_date, release_notes, breaking_changes, deprecation_notices, security_fixes, bug_fixes, features, published_by, status, created_at, updated_at FROM platform_changelog WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform changelog"}
	}
	defer rows.Close()
	var items []PlatformChangelog
	for rows.Next() {
		var i PlatformChangelog
		var rd sql.Null[time.Time]
		var rn, bc, dn, sf, bf, feat, pb sql.Null[string]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.VersionTag, &rd, &rn, &bc, &dn, &sf, &bf, &feat, &pb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform changelog"}
		}
		if rd.Valid {
			i.ReleaseDate = &rd.V
		}
		if rn.Valid {
			i.ReleaseNotes = &rn.V
		}
		if bc.Valid {
			i.BreakingChanges = &bc.V
		}
		if dn.Valid {
			i.DeprecationNotices = &dn.V
		}
		if sf.Valid {
			i.SecurityFixes = &sf.V
		}
		if bf.Valid {
			i.BugFixes = &bf.V
		}
		if feat.Valid {
			i.Features = &feat.V
		}
		if pb.Valid {
			i.PublishedBy = &pb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform changelog"}
	}
	return &PlatformChangelogListResponse{Data: items}, nil
}

// ── 13 V1 Readiness ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/platform-v1-readiness auth
func (s *Service) ListPlatformV1Readiness(ctx context.Context) (*PlatformV1ReadinessListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, checklist_item, category, priority, completed, completed_by, completed_at, notes, status, created_at, updated_at FROM platform_v1_readiness WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list platform v1 readiness"}
	}
	defer rows.Close()
	var items []PlatformV1Readiness
	for rows.Next() {
		var i PlatformV1Readiness
		var cat, pri, notes sql.Null[string]
		var comp sql.Null[bool]
		var cb sql.Null[uuid.UUID]
		var ca sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ChecklistItem, &cat, &pri, &comp, &cb, &ca, &notes, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan platform v1 readiness"}
		}
		if cat.Valid {
			i.Category = &cat.V
		}
		if pri.Valid {
			i.Priority = &pri.V
		}
		if comp.Valid {
			i.Completed = &comp.V
		}
		if cb.Valid {
			i.CompletedBy = &cb.V
		}
		if ca.Valid {
			i.CompletedAt = &ca.V
		}
		if notes.Valid {
			i.Notes = &notes.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate platform v1 readiness"}
	}
	return &PlatformV1ReadinessListResponse{Data: items}, nil
}
