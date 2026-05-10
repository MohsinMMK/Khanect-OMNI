-- v0.30 Scale & Enterprise Features

-- 01 Tenant Quotas
CREATE TABLE IF NOT EXISTS scale_tenant_quotas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL UNIQUE,
    max_users INT NOT NULL DEFAULT 100,
    max_patients INT NOT NULL DEFAULT 10000,
    max_storage_gb INT NOT NULL DEFAULT 100,
    max_api_calls_per_minute INT NOT NULL DEFAULT 1000,
    max_concurrent_sessions INT NOT NULL DEFAULT 100,
    current_users INT NOT NULL DEFAULT 0,
    current_patients INT NOT NULL DEFAULT 0,
    current_storage_gb NUMERIC(10,2) NOT NULL DEFAULT 0,
    quota_enforced BOOLEAN NOT NULL DEFAULT TRUE,
    plan_tier TEXT NOT NULL DEFAULT 'standard' CHECK (plan_tier IN ('free', 'standard', 'professional', 'enterprise')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Feature Flags
CREATE TABLE IF NOT EXISTS scale_feature_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    feature_name TEXT NOT NULL,
    feature_key TEXT NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    rollout_percentage INT NOT NULL DEFAULT 0 CHECK (rollout_percentage >= 0 AND rollout_percentage <= 100),
    target_roles TEXT[],
    target_tiers TEXT[],
    description TEXT,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Webhooks
CREATE TABLE IF NOT EXISTS scale_webhooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    webhook_name TEXT NOT NULL,
    endpoint_url TEXT NOT NULL,
    event_types TEXT[] NOT NULL,
    secret_key TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    retry_count INT NOT NULL DEFAULT 3,
    timeout_seconds INT NOT NULL DEFAULT 30,
    last_triggered_at TIMESTAMPTZ,
    last_status_code INT,
    failure_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Rate Limits
CREATE TABLE IF NOT EXISTS scale_rate_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    resource_type TEXT NOT NULL CHECK (resource_type IN ('api', 'auth', 'upload', 'export', 'webhook')),
    limit_per_minute INT NOT NULL DEFAULT 60,
    limit_per_hour INT NOT NULL DEFAULT 1000,
    limit_per_day INT NOT NULL DEFAULT 10000,
    burst_allowance INT NOT NULL DEFAULT 10,
    current_minute_usage INT NOT NULL DEFAULT 0,
    current_hour_usage INT NOT NULL DEFAULT 0,
    current_day_usage INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 SSO Configurations
CREATE TABLE IF NOT EXISTS scale_sso_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    provider TEXT NOT NULL CHECK (provider IN ('saml', 'oidc', 'ldap', 'azure_ad', 'google_workspace', 'okta')),
    provider_name TEXT NOT NULL,
    metadata_url TEXT,
    metadata_xml TEXT,
    entity_id TEXT,
    sso_url TEXT,
    slo_url TEXT,
    certificate TEXT,
    attribute_mappings JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 API Gateway Configs
CREATE TABLE IF NOT EXISTS scale_api_gateway (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    route_path TEXT NOT NULL,
    upstream_url TEXT NOT NULL,
    methods TEXT[] NOT NULL DEFAULT '{GET,POST,PUT,DELETE}',
    auth_required BOOLEAN NOT NULL DEFAULT TRUE,
    caching_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    cache_ttl_seconds INT NOT NULL DEFAULT 300,
    rate_limit_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    request_timeout_ms INT NOT NULL DEFAULT 30000,
    circuit_breaker_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Load Balancing Rules
CREATE TABLE IF NOT EXISTS scale_load_balancing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    rule_name TEXT NOT NULL,
    service_name TEXT NOT NULL,
    algorithm TEXT NOT NULL DEFAULT 'round_robin' CHECK (algorithm IN ('round_robin', 'least_connections', 'ip_hash', 'weighted')),
    backend_instances JSONB NOT NULL DEFAULT '[]',
    health_check_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    health_check_interval_seconds INT NOT NULL DEFAULT 30,
    health_check_path TEXT DEFAULT '/health',
    sticky_sessions BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Auto Scaling Policies
CREATE TABLE IF NOT EXISTS scale_auto_scaling (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    policy_name TEXT NOT NULL,
    service_name TEXT NOT NULL,
    metric_type TEXT NOT NULL CHECK (metric_type IN ('cpu', 'memory', 'requests_per_second', 'queue_depth')),
    scale_up_threshold NUMERIC(5,2) NOT NULL DEFAULT 80.00,
    scale_down_threshold NUMERIC(5,2) NOT NULL DEFAULT 20.00,
    min_instances INT NOT NULL DEFAULT 1,
    max_instances INT NOT NULL DEFAULT 10,
    scale_up_step INT NOT NULL DEFAULT 1,
    scale_down_step INT NOT NULL DEFAULT 1,
    cooldown_seconds INT NOT NULL DEFAULT 300,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Disaster Recovery Plans
CREATE TABLE IF NOT EXISTS scale_disaster_recovery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    plan_name TEXT NOT NULL,
    recovery_objective_rpo_minutes INT NOT NULL DEFAULT 60,
    recovery_objective_rto_minutes INT NOT NULL DEFAULT 120,
    backup_frequency TEXT NOT NULL DEFAULT 'daily' CHECK (backup_frequency IN ('hourly', 'daily', 'weekly')),
    backup_retention_days INT NOT NULL DEFAULT 30,
    replication_regions TEXT[],
    last_backup_at TIMESTAMPTZ,
    last_dr_test_at TIMESTAMPTZ,
    dr_test_status TEXT CHECK (dr_test_status IN ('passed', 'failed', 'pending')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Backup Jobs
CREATE TABLE IF NOT EXISTS scale_backup_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    job_name TEXT NOT NULL,
    backup_type TEXT NOT NULL CHECK (backup_type IN ('full', 'incremental', 'differential')),
    target_resource TEXT NOT NULL,
    schedule_cron TEXT NOT NULL,
    storage_location TEXT NOT NULL,
    encryption_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    compression_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    last_run_at TIMESTAMPTZ,
    last_status TEXT CHECK (last_status IN ('success', 'failed', 'running')),
    last_size_bytes BIGINT,
    retention_days INT NOT NULL DEFAULT 30,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Monitoring Metrics
CREATE TABLE IF NOT EXISTS scale_monitoring_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    metric_name TEXT NOT NULL,
    metric_category TEXT NOT NULL CHECK (metric_category IN ('infrastructure', 'application', 'database', 'network', 'security')),
    metric_value NUMERIC(10,2) NOT NULL,
    metric_unit TEXT,
    resource_id TEXT,
    resource_type TEXT,
    collected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Alerting Rules
CREATE TABLE IF NOT EXISTS scale_alerting_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    rule_name TEXT NOT NULL,
    rule_description TEXT,
    metric_name TEXT NOT NULL,
    condition_operator TEXT NOT NULL CHECK (condition_operator IN ('gt', 'lt', 'eq', 'gte', 'lte')),
    threshold_value NUMERIC(10,2) NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 5,
    severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical', 'emergency')),
    notification_channels TEXT[] NOT NULL DEFAULT '{email}',
    auto_resolve BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_scale_tenant_quotas ON scale_tenant_quotas(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_feature_flags ON scale_feature_flags(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_webhooks ON scale_webhooks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_rate_limits ON scale_rate_limits(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_sso ON scale_sso_configs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_api_gateway ON scale_api_gateway(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_load_balancing ON scale_load_balancing(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_auto_scaling ON scale_auto_scaling(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_disaster_recovery ON scale_disaster_recovery(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_backup_jobs ON scale_backup_jobs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_monitoring ON scale_monitoring_metrics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_scale_alerting ON scale_alerting_rules(tenant_id);

-- Enable Row Level Security
ALTER TABLE scale_tenant_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_tenant_quotas FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_feature_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_feature_flags FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_webhooks FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_rate_limits FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_sso_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_sso_configs FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_api_gateway ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_api_gateway FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_load_balancing ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_load_balancing FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_auto_scaling ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_auto_scaling FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_disaster_recovery ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_disaster_recovery FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_backup_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_backup_jobs FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_monitoring_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_monitoring_metrics FORCE ROW LEVEL SECURITY;
ALTER TABLE scale_alerting_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE scale_alerting_rules FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON scale_tenant_quotas USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_feature_flags USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_webhooks USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_rate_limits USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_sso_configs USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_api_gateway USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_load_balancing USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_auto_scaling USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_disaster_recovery USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_backup_jobs USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_monitoring_metrics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON scale_alerting_rules USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_scale_tenant_quotas_updated_at BEFORE UPDATE ON scale_tenant_quotas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_feature_flags_updated_at BEFORE UPDATE ON scale_feature_flags FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_webhooks_updated_at BEFORE UPDATE ON scale_webhooks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_rate_limits_updated_at BEFORE UPDATE ON scale_rate_limits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_sso_updated_at BEFORE UPDATE ON scale_sso_configs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_api_gateway_updated_at BEFORE UPDATE ON scale_api_gateway FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_load_balancing_updated_at BEFORE UPDATE ON scale_load_balancing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_auto_scaling_updated_at BEFORE UPDATE ON scale_auto_scaling FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_disaster_recovery_updated_at BEFORE UPDATE ON scale_disaster_recovery FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_backup_jobs_updated_at BEFORE UPDATE ON scale_backup_jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scale_alerting_updated_at BEFORE UPDATE ON scale_alerting_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
