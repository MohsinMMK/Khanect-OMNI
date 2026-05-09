-- v0.18 Advanced Analytics & BI

-- 01 Executive Dashboard
CREATE TABLE IF NOT EXISTS analytics_executive_dashboards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    dashboard_name TEXT NOT NULL,
    dashboard_config JSONB NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Revenue Analytics
CREATE TABLE IF NOT EXISTS analytics_revenue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    period TEXT NOT NULL,
    total_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
    inpatient_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
    outpatient_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
    pharmacy_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
    diagnostics_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
    other_revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Patient Demographics
CREATE TABLE IF NOT EXISTS analytics_demographics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    age_group TEXT NOT NULL,
    gender TEXT,
    count INT NOT NULL DEFAULT 0,
    period TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Clinical Outcomes
CREATE TABLE IF NOT EXISTS analytics_clinical_outcomes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    outcome_type TEXT NOT NULL,
    department TEXT,
    success_count INT NOT NULL DEFAULT 0,
    total_count INT NOT NULL DEFAULT 0,
    period TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Operational Efficiency
CREATE TABLE IF NOT EXISTS analytics_operational_efficiency (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC(10,2) NOT NULL,
    unit TEXT,
    department TEXT,
    period TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Predictive Occupancy
CREATE TABLE IF NOT EXISTS analytics_predictive_occupancy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ward_type TEXT NOT NULL,
    predicted_occupancy NUMERIC(5,2) NOT NULL,
    prediction_date DATE NOT NULL,
    confidence_score NUMERIC(4,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 ALOS Analysis
CREATE TABLE IF NOT EXISTS analytics_alos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    department TEXT NOT NULL,
    avg_length_of_stay NUMERIC(6,2) NOT NULL,
    period TEXT NOT NULL,
    benchmark NUMERIC(6,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Readmission Rates
CREATE TABLE IF NOT EXISTS analytics_readmission_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    department TEXT,
    readmission_count INT NOT NULL DEFAULT 0,
    total_discharges INT NOT NULL DEFAULT 0,
    rate_percent NUMERIC(5,2),
    period TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Doctor Performance
CREATE TABLE IF NOT EXISTS analytics_doctor_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    doctor_id UUID NOT NULL,
    patient_count INT NOT NULL DEFAULT 0,
    avg_consultation_time INT,
    satisfaction_score NUMERIC(3,2),
    period TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Department P&L
CREATE TABLE IF NOT EXISTS analytics_department_pnl (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    department TEXT NOT NULL,
    revenue NUMERIC(14,2) NOT NULL DEFAULT 0,
    expenses NUMERIC(14,2) NOT NULL DEFAULT 0,
    profit NUMERIC(14,2) NOT NULL DEFAULT 0,
    period TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Custom Report Builder
CREATE TABLE IF NOT EXISTS analytics_custom_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    report_name TEXT NOT NULL,
    report_query TEXT NOT NULL,
    report_config JSONB,
    created_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Data Export & API
CREATE TABLE IF NOT EXISTS analytics_data_exports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    export_name TEXT NOT NULL,
    export_format TEXT NOT NULL CHECK (export_format IN ('csv', 'xlsx', 'json', 'pdf')),
    export_query TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    file_url TEXT,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_analytics_exec_dashboards ON analytics_executive_dashboards(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_revenue ON analytics_revenue(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_demographics ON analytics_demographics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_clinical ON analytics_clinical_outcomes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_operational ON analytics_operational_efficiency(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_occupancy ON analytics_predictive_occupancy(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_alos ON analytics_alos(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_readmission ON analytics_readmission_rates(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_doctor ON analytics_doctor_performance(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_pnl ON analytics_department_pnl(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_custom ON analytics_custom_reports(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_exports ON analytics_data_exports(tenant_id);

-- Enable Row Level Security
ALTER TABLE analytics_executive_dashboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_revenue ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_demographics ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_clinical_outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_operational_efficiency ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_predictive_occupancy ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_alos ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_readmission_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_doctor_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_department_pnl ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_custom_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_data_exports ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON analytics_executive_dashboards USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_revenue USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_demographics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_clinical_outcomes USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_operational_efficiency USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_predictive_occupancy USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_alos USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_readmission_rates USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_doctor_performance USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_department_pnl USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_custom_reports USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON analytics_data_exports USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_analytics_executive_dashboards_updated_at BEFORE UPDATE ON analytics_executive_dashboards FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_analytics_custom_reports_updated_at BEFORE UPDATE ON analytics_custom_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_analytics_data_exports_updated_at BEFORE UPDATE ON analytics_data_exports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();