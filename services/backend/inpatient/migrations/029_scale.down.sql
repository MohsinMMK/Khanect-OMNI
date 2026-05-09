-- Drop triggers first
DROP TRIGGER IF EXISTS update_scale_tenant_quotas_updated_at ON scale_tenant_quotas;
DROP TRIGGER IF EXISTS update_scale_feature_flags_updated_at ON scale_feature_flags;
DROP TRIGGER IF EXISTS update_scale_webhooks_updated_at ON scale_webhooks;
DROP TRIGGER IF EXISTS update_scale_rate_limits_updated_at ON scale_rate_limits;
DROP TRIGGER IF EXISTS update_scale_sso_updated_at ON scale_sso_configs;
DROP TRIGGER IF EXISTS update_scale_api_gateway_updated_at ON scale_api_gateway;
DROP TRIGGER IF EXISTS update_scale_load_balancing_updated_at ON scale_load_balancing;
DROP TRIGGER IF EXISTS update_scale_auto_scaling_updated_at ON scale_auto_scaling;
DROP TRIGGER IF EXISTS update_scale_disaster_recovery_updated_at ON scale_disaster_recovery;
DROP TRIGGER IF EXISTS update_scale_backup_jobs_updated_at ON scale_backup_jobs;
DROP TRIGGER IF EXISTS update_scale_alerting_updated_at ON scale_alerting_rules;

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_tenant_quotas;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_feature_flags;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_webhooks;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_rate_limits;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_sso_configs;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_api_gateway;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_load_balancing;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_auto_scaling;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_disaster_recovery;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_backup_jobs;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_monitoring_metrics;
DROP POLICY IF EXISTS tenant_isolation_policy ON scale_alerting_rules;

-- Drop tables
DROP TABLE IF EXISTS scale_alerting_rules;
DROP TABLE IF EXISTS scale_monitoring_metrics;
DROP TABLE IF EXISTS scale_backup_jobs;
DROP TABLE IF EXISTS scale_disaster_recovery;
DROP TABLE IF EXISTS scale_auto_scaling;
DROP TABLE IF EXISTS scale_load_balancing;
DROP TABLE IF EXISTS scale_api_gateway;
DROP TABLE IF EXISTS scale_sso_configs;
DROP TABLE IF EXISTS scale_rate_limits;
DROP TABLE IF EXISTS scale_webhooks;
DROP TABLE IF EXISTS scale_feature_flags;
DROP TABLE IF EXISTS scale_tenant_quotas;