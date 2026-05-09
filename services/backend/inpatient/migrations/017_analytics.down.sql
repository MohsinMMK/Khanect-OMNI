-- Drop triggers first
DROP TRIGGER IF EXISTS update_analytics_executive_dashboards_updated_at ON analytics_executive_dashboards;
DROP TRIGGER IF EXISTS update_analytics_custom_reports_updated_at ON analytics_custom_reports;
DROP TRIGGER IF EXISTS update_analytics_data_exports_updated_at ON analytics_data_exports;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_executive_dashboards;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_revenue;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_demographics;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_clinical_outcomes;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_operational_efficiency;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_predictive_occupancy;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_alos;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_readmission_rates;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_doctor_performance;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_department_pnl;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_custom_reports;
DROP POLICY IF EXISTS tenant_isolation_policy ON analytics_data_exports;

-- Drop tables
DROP TABLE IF EXISTS analytics_data_exports;
DROP TABLE IF EXISTS analytics_custom_reports;
DROP TABLE IF EXISTS analytics_department_pnl;
DROP TABLE IF EXISTS analytics_doctor_performance;
DROP TABLE IF EXISTS analytics_readmission_rates;
DROP TABLE IF EXISTS analytics_alos;
DROP TABLE IF EXISTS analytics_predictive_occupancy;
DROP TABLE IF EXISTS analytics_operational_efficiency;
DROP TABLE IF EXISTS analytics_clinical_outcomes;
DROP TABLE IF EXISTS analytics_demographics;
DROP TABLE IF EXISTS analytics_revenue;
DROP TABLE IF EXISTS analytics_executive_dashboards;
