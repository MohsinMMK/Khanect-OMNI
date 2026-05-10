-- v0.29 Compliance & Accreditation

-- 01 DPDP Compliance
CREATE TABLE IF NOT EXISTS compliance_dpdp (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    consent_type TEXT NOT NULL CHECK (consent_type IN ('treatment', 'research', 'marketing', 'data_sharing', 'third_party')),
    consent_given BOOLEAN NOT NULL DEFAULT FALSE,
    consent_date TIMESTAMPTZ,
    withdrawal_date TIMESTAMPTZ,
    purpose TEXT NOT NULL,
    data_elements TEXT[],
    retention_period_days INT,
    dpdp_version TEXT NOT NULL DEFAULT 'v2',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'withdrawn', 'expired', 'pending')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Data Retention Policies
CREATE TABLE IF NOT EXISTS compliance_data_retention (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    policy_name TEXT NOT NULL,
    data_category TEXT NOT NULL CHECK (data_category IN ('patient_records', 'billing', 'imaging', 'lab_results', 'audit_logs', 'communications')),
    retention_period_days INT NOT NULL,
    archive_after_days INT,
    delete_after_days INT,
    legal_hold BOOLEAN NOT NULL DEFAULT FALSE,
    applicable_regulations TEXT[],
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Consent Audit Trails
CREATE TABLE IF NOT EXISTS compliance_consent_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    consent_id UUID,
    action TEXT NOT NULL CHECK (action IN ('granted', 'withdrawn', 'updated', 'viewed', 'expired')),
    performed_by UUID,
    performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 NABH Documentation
CREATE TABLE IF NOT EXISTS compliance_nabh_docs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    standard_code TEXT NOT NULL,
    standard_name TEXT NOT NULL,
    objective TEXT NOT NULL,
    evidence_required TEXT,
    evidence_provided TEXT,
    compliance_status TEXT NOT NULL DEFAULT 'pending' CHECK (compliance_status IN ('pending', 'partial', 'compliant', 'non_compliant', 'na')),
    assessed_by UUID,
    assessed_at TIMESTAMPTZ,
    next_assessment_date DATE,
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 JCI Documentation
CREATE TABLE IF NOT EXISTS compliance_jci_docs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    chapter TEXT NOT NULL,
    standard TEXT NOT NULL,
    measurable_element TEXT NOT NULL,
    requirement TEXT NOT NULL,
    implementation_status TEXT NOT NULL DEFAULT 'not_started' CHECK (implementation_status IN ('not_started', 'in_progress', 'implemented', 'verified')),
    evidence_documents TEXT[],
    responsible_person UUID,
    target_date DATE,
    completed_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 ISO Documentation
CREATE TABLE IF NOT EXISTS compliance_iso_docs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    iso_standard TEXT NOT NULL CHECK (iso_standard IN ('9001', '13485', '27001', '14001', '45001')),
    clause TEXT NOT NULL,
    requirement TEXT NOT NULL,
    current_status TEXT NOT NULL DEFAULT 'gap' CHECK (current_status IN ('gap', 'partial', 'compliant', 'exceeds')),
    gap_analysis TEXT,
    action_plan TEXT,
    responsible_person UUID,
    target_date DATE,
    completion_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Breach Response
CREATE TABLE IF NOT EXISTS compliance_breach_response (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    breach_id TEXT NOT NULL,
    breach_type TEXT NOT NULL CHECK (breach_type IN ('unauthorized_access', 'data_loss', 'ransomware', 'insider_threat', 'misconfiguration', 'phishing')),
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    description TEXT NOT NULL,
    affected_records_count INT,
    affected_patients_count INT,
    discovered_at TIMESTAMPTZ NOT NULL,
    reported_at TIMESTAMPTZ,
    containment_actions TEXT,
    remediation_actions TEXT,
    status TEXT NOT NULL DEFAULT 'detected' CHECK (status IN ('detected', 'contained', 'remediated', 'closed', 'escalated')),
    reported_to_regulator BOOLEAN NOT NULL DEFAULT FALSE,
    dpdp_notified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Risk Register
CREATE TABLE IF NOT EXISTS compliance_risk_register (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    risk_id TEXT NOT NULL,
    risk_description TEXT NOT NULL,
    risk_category TEXT NOT NULL CHECK (risk_category IN ('clinical', 'operational', 'financial', 'legal', 'technological', 'reputational')),
    likelihood INT NOT NULL CHECK (likelihood >= 1 AND likelihood <= 5),
    impact INT NOT NULL CHECK (impact >= 1 AND impact <= 5),
    risk_score INT GENERATED ALWAYS AS (likelihood * impact) STORED,
    risk_level TEXT GENERATED ALWAYS AS (
        CASE
            WHEN likelihood * impact >= 15 THEN 'critical'
            WHEN likelihood * impact >= 10 THEN 'high'
            WHEN likelihood * impact >= 5 THEN 'medium'
            ELSE 'low'
        END
    ) STORED,
    mitigation_strategy TEXT,
    risk_owner UUID,
    review_date DATE,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'mitigated', 'accepted', 'transferred', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Policy Management
CREATE TABLE IF NOT EXISTS compliance_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    policy_name TEXT NOT NULL,
    policy_category TEXT NOT NULL CHECK (policy_category IN ('clinical', 'administrative', 'hr', 'it', 'security', 'privacy', 'quality')),
    version TEXT NOT NULL,
    effective_date DATE NOT NULL,
    review_date DATE,
    expiry_date DATE,
    content TEXT,
    approved_by UUID,
    approved_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'under_review', 'approved', 'active', 'superseded', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Training Compliance
CREATE TABLE IF NOT EXISTS compliance_training (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    training_name TEXT NOT NULL,
    training_type TEXT NOT NULL CHECK (training_type IN ('induction', 'annual', 'mandatory', 'specialized', 'refresher')),
    description TEXT,
    target_roles TEXT[],
    frequency_months INT,
    completion_deadline DATE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'overdue')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Audit Scheduling
CREATE TABLE IF NOT EXISTS compliance_audit_schedule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    audit_name TEXT NOT NULL,
    audit_type TEXT NOT NULL CHECK (audit_type IN ('internal', 'external', 'regulatory', 'accreditation', 'special')),
    scope TEXT,
    scheduled_date DATE NOT NULL,
    duration_days INT NOT NULL DEFAULT 1,
    lead_auditor UUID,
    audit_team UUID[],
    department_scope TEXT[],
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled', 'postponed')),
    findings_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Corrective Actions
CREATE TABLE IF NOT EXISTS compliance_corrective_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    action_id TEXT NOT NULL,
    source_type TEXT NOT NULL CHECK (source_type IN ('audit', 'incident', 'complaint', 'risk_assessment', 'regulatory')),
    source_id UUID,
    description TEXT NOT NULL,
    root_cause TEXT,
    corrective_action TEXT NOT NULL,
    preventive_action TEXT,
    assigned_to UUID,
    due_date DATE,
    completed_date DATE,
    verification_method TEXT,
    effectiveness_review TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'implemented', 'verified', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_compliance_dpdp ON compliance_dpdp(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_retention ON compliance_data_retention(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_consent_audit ON compliance_consent_audit(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_nabh ON compliance_nabh_docs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_jci ON compliance_jci_docs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_iso ON compliance_iso_docs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_breach ON compliance_breach_response(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_risk ON compliance_risk_register(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_policies ON compliance_policies(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_training ON compliance_training(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_audit ON compliance_audit_schedule(tenant_id);
CREATE INDEX IF NOT EXISTS idx_compliance_corrective ON compliance_corrective_actions(tenant_id);

-- Enable Row Level Security
ALTER TABLE compliance_dpdp ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_dpdp FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_data_retention ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_data_retention FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_consent_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_consent_audit FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_nabh_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_nabh_docs FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_jci_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_jci_docs FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_iso_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_iso_docs FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_breach_response ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_breach_response FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_risk_register ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_risk_register FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_policies FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_training ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_training FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_audit_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_audit_schedule FORCE ROW LEVEL SECURITY;
ALTER TABLE compliance_corrective_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_corrective_actions FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON compliance_dpdp USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_data_retention USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_consent_audit USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_nabh_docs USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_jci_docs USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_iso_docs USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_breach_response USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_risk_register USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_policies USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_training USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_audit_schedule USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON compliance_corrective_actions USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_compliance_dpdp_updated_at BEFORE UPDATE ON compliance_dpdp FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_retention_updated_at BEFORE UPDATE ON compliance_data_retention FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_nabh_updated_at BEFORE UPDATE ON compliance_nabh_docs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_jci_updated_at BEFORE UPDATE ON compliance_jci_docs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_iso_updated_at BEFORE UPDATE ON compliance_iso_docs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_breach_updated_at BEFORE UPDATE ON compliance_breach_response FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_risk_updated_at BEFORE UPDATE ON compliance_risk_register FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_policies_updated_at BEFORE UPDATE ON compliance_policies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_training_updated_at BEFORE UPDATE ON compliance_training FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_audit_updated_at BEFORE UPDATE ON compliance_audit_schedule FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_corrective_updated_at BEFORE UPDATE ON compliance_corrective_actions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
