-- v0.50 Platform Maturity & v1.0

CREATE TABLE IF NOT EXISTS platform_api_gateways (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    gateway_name TEXT NOT NULL,
    gateway_version TEXT,
    endpoint_url TEXT,
    auth_type TEXT,
    rate_limit_requests INT DEFAULT 0,
    rate_limit_window_seconds INT DEFAULT 0,
    timeout_seconds INT DEFAULT 30,
    retry_count INT DEFAULT 0,
    circuit_breaker_enabled BOOLEAN DEFAULT FALSE,
    logging_enabled BOOLEAN DEFAULT TRUE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deprecated', 'retired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_developer_portals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    portal_name TEXT NOT NULL,
    portal_url TEXT,
    api_docs_url TEXT,
    sdk_download_url TEXT,
    webhook_docs_url TEXT,
    sample_code_url TEXT,
    changelog_url TEXT,
    support_email TEXT,
    support_slack TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'offline')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_partner_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    partner_name TEXT NOT NULL,
    partner_type TEXT,
    integration_name TEXT,
    api_key TEXT,
    webhook_url TEXT,
    event_types TEXT,
    last_sync_date DATE,
    sync_status TEXT NOT NULL DEFAULT 'pending' CHECK (sync_status IN ('pending', 'syncing', 'synced', 'failed')),
    error_count INT DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_marketplace (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    app_name TEXT NOT NULL,
    app_version TEXT,
    developer_name TEXT,
    category TEXT,
    description TEXT,
    pricing_model TEXT,
    price NUMERIC(14,2),
    install_count INT DEFAULT 0,
    rating NUMERIC(3,2),
    review_count INT DEFAULT 0,
    app_icon_url TEXT,
    app_screenshots TEXT,
    changelog TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'published', 'deprecated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_plugins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    plugin_name TEXT NOT NULL,
    plugin_version TEXT,
    plugin_type TEXT,
    hook_points TEXT,
    config_schema JSONB,
    default_config JSONB,
    enabled BOOLEAN DEFAULT FALSE,
    priority INT DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled', 'deprecated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_deployments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    deployment_name TEXT NOT NULL,
    environment TEXT,
    region TEXT,
    version_tag TEXT,
    git_commit TEXT,
    build_id TEXT,
    deploy_date DATE,
    deployed_by TEXT,
    rollback_version TEXT,
    health_check_url TEXT,
    metrics_url TEXT,
    logs_url TEXT,
    status TEXT NOT NULL DEFAULT 'deploying' CHECK (status IN ('deploying', 'healthy', 'degraded', 'failed', 'rolled_back')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_feature_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    flag_name TEXT NOT NULL,
    flag_key TEXT NOT NULL,
    description TEXT,
    default_value TEXT,
    allowed_values TEXT,
    rollout_percentage INT DEFAULT 0,
    target_user_segments TEXT,
    target_tenants TEXT,
    enabled BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deprecated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_webhooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    webhook_name TEXT NOT NULL,
    event_type TEXT NOT NULL,
    endpoint_url TEXT NOT NULL,
    http_method TEXT DEFAULT 'POST',
    headers JSONB,
    payload_template TEXT,
    secret TEXT,
    retry_policy TEXT,
    max_retries INT DEFAULT 3,
    timeout_seconds INT DEFAULT 30,
    last_triggered_at DATE,
    success_count INT DEFAULT 0,
    failure_count INT DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'disabled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    user_id UUID,
    action TEXT NOT NULL,
    resource_type TEXT,
    resource_id TEXT,
    old_values JSONB,
    new_values JSONB,
    ip_address TEXT,
    user_agent TEXT,
    session_id TEXT,
    success BOOLEAN DEFAULT TRUE,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_rate_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    limit_name TEXT NOT NULL,
    limit_type TEXT,
    max_requests INT DEFAULT 0,
    window_seconds INT DEFAULT 0,
    burst_size INT DEFAULT 0,
    scope TEXT,
    target_resource TEXT,
    current_usage INT DEFAULT 0,
    reset_at DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_service_health (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    service_name TEXT NOT NULL,
    service_version TEXT,
    health_check_url TEXT,
    uptime_percentage NUMERIC(5,2),
    avg_response_time_ms INT,
    error_rate NUMERIC(5,2),
    last_checked_at DATE,
    last_incident_at DATE,
    incident_count INT DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'healthy' CHECK (status IN ('healthy', 'degraded', 'down', 'maintenance')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_changelog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    version_tag TEXT NOT NULL,
    release_date DATE,
    release_notes TEXT,
    breaking_changes TEXT,
    deprecation_notices TEXT,
    security_fixes TEXT,
    bug_fixes TEXT,
    features TEXT,
    published_by TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platform_v1_readiness (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    checklist_item TEXT NOT NULL,
    category TEXT,
    priority TEXT,
    completed BOOLEAN DEFAULT FALSE,
    completed_by UUID,
    completed_at DATE,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_platform_api_gateways ON platform_api_gateways(tenant_id);
CREATE INDEX idx_platform_developer_portals ON platform_developer_portals(tenant_id);
CREATE INDEX idx_platform_partner_integrations ON platform_partner_integrations(tenant_id);
CREATE INDEX idx_platform_marketplace ON platform_marketplace(tenant_id);
CREATE INDEX idx_platform_plugins ON platform_plugins(tenant_id);
CREATE INDEX idx_platform_deployments ON platform_deployments(tenant_id);
CREATE INDEX idx_platform_feature_flags ON platform_feature_flags(tenant_id);
CREATE INDEX idx_platform_webhooks ON platform_webhooks(tenant_id);
CREATE INDEX idx_platform_audit_logs ON platform_audit_logs(tenant_id);
CREATE INDEX idx_platform_rate_limits ON platform_rate_limits(tenant_id);
CREATE INDEX idx_platform_service_health ON platform_service_health(tenant_id);
CREATE INDEX idx_platform_changelog ON platform_changelog(tenant_id);
CREATE INDEX idx_platform_v1_readiness ON platform_v1_readiness(tenant_id);

ALTER TABLE platform_api_gateways ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_api_gateways FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_developer_portals ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_developer_portals FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_partner_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_partner_integrations FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_marketplace ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_marketplace FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_plugins ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_plugins FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_deployments ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_deployments FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_feature_flags FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_webhooks FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_audit_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_rate_limits FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_service_health ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_service_health FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_changelog ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_changelog FORCE ROW LEVEL SECURITY;
ALTER TABLE platform_v1_readiness ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_v1_readiness FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_platform_api_gateways ON platform_api_gateways USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_developer_portals ON platform_developer_portals USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_partner_integrations ON platform_partner_integrations USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_marketplace ON platform_marketplace USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_plugins ON platform_plugins USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_deployments ON platform_deployments USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_feature_flags ON platform_feature_flags USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_webhooks ON platform_webhooks USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_audit_logs ON platform_audit_logs USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_rate_limits ON platform_rate_limits USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_service_health ON platform_service_health USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_changelog ON platform_changelog USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_platform_v1_readiness ON platform_v1_readiness USING (tenant_id = current_setting('app.current_tenant')::UUID);
