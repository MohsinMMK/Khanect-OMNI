-- v0.15 Pilot Launch Readiness

-- 01 E2E Testing Suite
CREATE TABLE IF NOT EXISTS e2e_test_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    test_suite TEXT NOT NULL,
    test_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'passed', 'failed', 'skipped')),
    duration_ms INT,
    error_message TEXT,
    screenshot_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Performance Benchmarking
CREATE TABLE IF NOT EXISTS performance_benchmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    benchmark_name TEXT NOT NULL,
    metric TEXT NOT NULL,
    value NUMERIC(12,3) NOT NULL,
    unit TEXT NOT NULL,
    threshold NUMERIC(12,3),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'passed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Security Audit
CREATE TABLE IF NOT EXISTS security_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    audit_name TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('info', 'low', 'medium', 'high', 'critical')),
    finding TEXT NOT NULL,
    remediation TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'accepted')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Load Testing
CREATE TABLE IF NOT EXISTS load_test_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    test_name TEXT NOT NULL,
    concurrent_users INT NOT NULL DEFAULT 0,
    requests_per_second NUMERIC(10,2),
    avg_response_ms INT,
    p95_response_ms INT,
    error_rate_percent NUMERIC(5,2),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'passed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Chaos Engineering
CREATE TABLE IF NOT EXISTS chaos_experiments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    experiment_name TEXT NOT NULL,
    target_service TEXT NOT NULL,
    fault_type TEXT NOT NULL,
    duration_seconds INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
    result_summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Documentation
CREATE TABLE IF NOT EXISTS project_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    doc_type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    version TEXT NOT NULL DEFAULT '1.0',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'published', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Training Materials
CREATE TABLE IF NOT EXISTS training_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    material_type TEXT NOT NULL,
    title TEXT NOT NULL,
    content_url TEXT,
    target_role TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Pilot Checklist
CREATE TABLE IF NOT EXISTS pilot_checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    checklist_name TEXT NOT NULL,
    items JSONB NOT NULL DEFAULT '[]',
    completed_items INT NOT NULL DEFAULT 0,
    total_items INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'blocked')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Go-live Runbook
CREATE TABLE IF NOT EXISTS go_live_runbooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    runbook_name TEXT NOT NULL,
    steps JSONB NOT NULL DEFAULT '[]',
    rollback_plan JSONB,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'executed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Monitoring Dashboard
CREATE TABLE IF NOT EXISTS monitoring_dashboards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    dashboard_name TEXT NOT NULL,
    dashboard_config JSONB NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Alerting Rules
CREATE TABLE IF NOT EXISTS alerting_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    rule_name TEXT NOT NULL,
    condition TEXT NOT NULL,
    threshold_value NUMERIC(12,3),
    notification_channels TEXT[] NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'silenced')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Support Escalation
CREATE TABLE IF NOT EXISTS support_escalations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    issue_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT NOT NULL,
    assigned_to UUID,
    escalation_level INT NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'escalated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_e2e_results_tenant ON e2e_test_results(tenant_id);
CREATE INDEX IF NOT EXISTS idx_perf_benchmarks_tenant ON performance_benchmarks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_security_audits_tenant ON security_audits(tenant_id);
CREATE INDEX IF NOT EXISTS idx_load_tests_tenant ON load_test_results(tenant_id);
CREATE INDEX IF NOT EXISTS idx_chaos_experiments_tenant ON chaos_experiments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_project_docs_tenant ON project_documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_training_materials_tenant ON training_materials(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pilot_checklists_tenant ON pilot_checklists(tenant_id);
CREATE INDEX IF NOT EXISTS idx_go_live_runbooks_tenant ON go_live_runbooks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_monitoring_dashboards_tenant ON monitoring_dashboards(tenant_id);
CREATE INDEX IF NOT EXISTS idx_alerting_rules_tenant ON alerting_rules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_support_escalations_tenant ON support_escalations(tenant_id);
