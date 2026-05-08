-- v0.14 Multi-hospital Orchestration

-- 01 Cross-hospital Transfer
CREATE TABLE IF NOT EXISTS cross_hospital_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    from_hospital_id UUID NOT NULL,
    to_hospital_id UUID NOT NULL,
    transfer_reason TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'in_transit', 'completed', 'cancelled')),
    transferred_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Resource Sharing
CREATE TABLE IF NOT EXISTS shared_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    resource_type TEXT NOT NULL CHECK (resource_type IN ('staff', 'equipment', 'blood')),
    resource_id UUID NOT NULL,
    owning_hospital_id UUID NOT NULL,
    shared_with_hospital_id UUID NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Centralized Reporting
CREATE TABLE IF NOT EXISTS group_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    report_type TEXT NOT NULL,
    hospitals_included UUID[] NOT NULL DEFAULT '{}',
    report_data JSONB NOT NULL,
    generated_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Hospital Group Admin
CREATE TABLE IF NOT EXISTS hospital_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_name TEXT NOT NULL,
    admin_user_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 White-label Branding
CREATE TABLE IF NOT EXISTS white_label_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    hospital_name TEXT NOT NULL,
    logo_url TEXT,
    primary_color TEXT,
    secondary_color TEXT,
    custom_domain TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Tenant Onboarding
CREATE TABLE IF NOT EXISTS tenant_onboardings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    hospital_name TEXT NOT NULL,
    admin_email TEXT NOT NULL,
    onboarding_status TEXT NOT NULL DEFAULT 'pending' CHECK (onboarding_status IN ('pending', 'in_progress', 'completed', 'rejected')),
    config JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Regional DR
CREATE TABLE IF NOT EXISTS dr_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    primary_region TEXT NOT NULL,
    dr_region TEXT NOT NULL,
    rpo_minutes INT NOT NULL DEFAULT 60,
    rto_minutes INT NOT NULL DEFAULT 120,
    last_dr_test TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Load Balancing
CREATE TABLE IF NOT EXISTS lb_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    traffic_rule TEXT NOT NULL,
    weight INT NOT NULL DEFAULT 100,
    target_region TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 DB Sharding
CREATE TABLE IF NOT EXISTS shard_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    shard_key TEXT NOT NULL,
    shard_id INT NOT NULL,
    db_host TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'migrating', 'decommissioned')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Central Monitoring
CREATE TABLE IF NOT EXISTS monitoring_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    alert_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
    message TEXT NOT NULL,
    acknowledged_by UUID,
    acknowledged_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Multi-tenant Billing
CREATE TABLE IF NOT EXISTS group_billing_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    hospital_id UUID NOT NULL,
    invoice_period TEXT NOT NULL,
    amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Group Security Audit
CREATE TABLE IF NOT EXISTS group_security_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    audit_type TEXT NOT NULL,
    findings JSONB,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'ignored')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_cross_transfers_tenant ON cross_hospital_transfers(tenant_id);
CREATE INDEX IF NOT EXISTS idx_shared_resources_tenant ON shared_resources(tenant_id);
CREATE INDEX IF NOT EXISTS idx_group_reports_tenant ON group_reports(tenant_id);
CREATE INDEX IF NOT EXISTS idx_white_label_tenant ON white_label_configs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_onboardings ON tenant_onboardings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dr_configs_tenant ON dr_configs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_lb_configs_tenant ON lb_configs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_shard_mappings_tenant ON shard_mappings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_monitoring_alerts_tenant ON monitoring_alerts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_group_billing_tenant ON group_billing_invoices(tenant_id);
CREATE INDEX IF NOT EXISTS idx_group_security_audits_tenant ON group_security_audits(tenant_id);
