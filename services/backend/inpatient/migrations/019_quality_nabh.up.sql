-- v0.20 Quality Assurance & NABH

-- 01 Quality Indicators
CREATE TABLE IF NOT EXISTS quality_indicators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    indicator_name TEXT NOT NULL,
    indicator_type TEXT NOT NULL CHECK (indicator_type IN ('structure', 'process', 'outcome')),
    department TEXT,
    target_value NUMERIC(10,2),
    actual_value NUMERIC(10,2),
    unit TEXT,
    period TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'under_review')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Incident Reports
CREATE TABLE IF NOT EXISTS incident_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    incident_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'moderate', 'high', 'critical')),
    department TEXT,
    description TEXT,
    reported_by UUID,
    assigned_to UUID,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
    resolution_notes TEXT,
    occurred_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 RCA & CAPA
CREATE TABLE IF NOT EXISTS rca_capa (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    incident_id UUID,
    rca_method TEXT CHECK (rca_method IN ('5_whys', 'fishbone', 'fault_tree', 'pareto')),
    root_cause TEXT,
    corrective_actions JSONB NOT NULL DEFAULT '[]',
    preventive_actions JSONB NOT NULL DEFAULT '[]',
    assigned_to UUID,
    due_date DATE,
    completion_date DATE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'overdue')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Infection Control
CREATE TABLE IF NOT EXISTS infection_control (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    infection_type TEXT NOT NULL,
    department TEXT,
    patient_id UUID,
    diagnosis_date DATE,
    source TEXT,
    control_measures JSONB NOT NULL DEFAULT '[]',
    outcome TEXT CHECK (outcome IN ('recovered', 'under_treatment', 'deceased', 'transferred')),
    reported_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Medication Safety
CREATE TABLE IF NOT EXISTS medication_safety (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    event_type TEXT NOT NULL CHECK (event_type IN ('near_miss', 'error', 'adverse_reaction', 'allergy_alert')),
    medication_name TEXT NOT NULL,
    patient_id UUID,
    prescribed_by UUID,
    administered_by UUID,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'moderate', 'high', 'critical')),
    description TEXT,
    action_taken TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Patient Safety Goals
CREATE TABLE IF NOT EXISTS patient_safety_goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    goal_name TEXT NOT NULL,
    goal_description TEXT,
    category TEXT NOT NULL CHECK (category IN ('identification', 'communication', 'medication_safety', 'infection_prevention', 'surgical_safety')),
    target_metrics JSONB NOT NULL DEFAULT '{}',
    compliance_rate NUMERIC(5,2),
    period TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'achieved', 'inactive')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Clinical Audits
CREATE TABLE IF NOT EXISTS clinical_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    audit_name TEXT NOT NULL,
    audit_type TEXT NOT NULL CHECK (audit_type IN ('internal', 'external', 'peer', 'regulatory')),
    department TEXT,
    auditor_name TEXT,
    criteria JSONB NOT NULL DEFAULT '[]',
    findings JSONB NOT NULL DEFAULT '[]',
    score NUMERIC(5,2),
    recommendations TEXT,
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'in_progress', 'completed', 'follow_up')),
    audit_date DATE,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 NABH Checklists
CREATE TABLE IF NOT EXISTS nabh_checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    chapter TEXT NOT NULL,
    standard TEXT NOT NULL,
    objective_element TEXT NOT NULL,
    requirement TEXT,
    evidence_required JSONB NOT NULL DEFAULT '[]',
    compliance_status TEXT NOT NULL DEFAULT 'non_compliant' CHECK (compliance_status IN ('compliant', 'partially_compliant', 'non_compliant', 'not_applicable')),
    notes TEXT,
    reviewed_by UUID,
    review_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Accreditation Documents
CREATE TABLE IF NOT EXISTS accreditation_docs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    doc_name TEXT NOT NULL,
    doc_type TEXT NOT NULL CHECK (doc_type IN ('policy', 'procedure', 'guideline', 'form', 'evidence')),
    accreditation_body TEXT NOT NULL CHECK (accreditation_body IN ('nabh', 'jci', 'nabl', 'iso')),
    version TEXT,
    file_url TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'under_review', 'approved', 'archived')),
    approved_by UUID,
    effective_date DATE,
    expiry_date DATE,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Quality Dashboards
CREATE TABLE IF NOT EXISTS quality_dashboards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    dashboard_name TEXT NOT NULL,
    dashboard_config JSONB NOT NULL DEFAULT '{}',
    widgets JSONB NOT NULL DEFAULT '[]',
    refresh_interval INT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Peer Reviews
CREATE TABLE IF NOT EXISTS peer_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    review_type TEXT NOT NULL CHECK (review_type IN ('case_review', 'mortality_review', 'morbidity_review', 'audit')),
    patient_id UUID,
    reviewer_id UUID,
    reviewee_id UUID,
    department TEXT,
    findings TEXT,
    recommendations TEXT,
    outcome TEXT CHECK (outcome IN ('satisfactory', 'needs_improvement', 'unsatisfactory')),
    review_date DATE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Benchmarking
CREATE TABLE IF NOT EXISTS benchmarking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    metric_name TEXT NOT NULL,
    metric_category TEXT NOT NULL CHECK (metric_category IN ('clinical', 'operational', 'financial', 'patient_satisfaction')),
    our_value NUMERIC(14,2),
    benchmark_value NUMERIC(14,2),
    benchmark_source TEXT,
    period TEXT NOT NULL,
    department TEXT,
    gap_analysis TEXT,
    action_plan JSONB NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'inactive')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_quality_indicators ON quality_indicators(tenant_id);
CREATE INDEX IF NOT EXISTS idx_incident_reports ON incident_reports(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rca_capa ON rca_capa(tenant_id);
CREATE INDEX IF NOT EXISTS idx_infection_control ON infection_control(tenant_id);
CREATE INDEX IF NOT EXISTS idx_medication_safety ON medication_safety(tenant_id);
CREATE INDEX IF NOT EXISTS idx_patient_safety_goals ON patient_safety_goals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_clinical_audits ON clinical_audits(tenant_id);
CREATE INDEX IF NOT EXISTS idx_nabh_checklists ON nabh_checklists(tenant_id);
CREATE INDEX IF NOT EXISTS idx_accreditation_docs ON accreditation_docs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_quality_dashboards ON quality_dashboards(tenant_id);
CREATE INDEX IF NOT EXISTS idx_peer_reviews ON peer_reviews(tenant_id);
CREATE INDEX IF NOT EXISTS idx_benchmarking ON benchmarking(tenant_id);

-- Enable Row Level Security
ALTER TABLE quality_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE rca_capa ENABLE ROW LEVEL SECURITY;
ALTER TABLE infection_control ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_safety ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_safety_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE nabh_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE accreditation_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE quality_dashboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE peer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE benchmarking ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON quality_indicators USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON incident_reports USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rca_capa USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON infection_control USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON medication_safety USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON patient_safety_goals USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON clinical_audits USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON nabh_checklists USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON accreditation_docs USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON quality_dashboards USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON peer_reviews USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON benchmarking USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers (reuse existing function or create)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_quality_indicators_updated_at BEFORE UPDATE ON quality_indicators FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_incident_reports_updated_at BEFORE UPDATE ON incident_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rca_capa_updated_at BEFORE UPDATE ON rca_capa FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_infection_control_updated_at BEFORE UPDATE ON infection_control FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medication_safety_updated_at BEFORE UPDATE ON medication_safety FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_patient_safety_goals_updated_at BEFORE UPDATE ON patient_safety_goals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_clinical_audits_updated_at BEFORE UPDATE ON clinical_audits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_nabh_checklists_updated_at BEFORE UPDATE ON nabh_checklists FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_accreditation_docs_updated_at BEFORE UPDATE ON accreditation_docs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_quality_dashboards_updated_at BEFORE UPDATE ON quality_dashboards FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_peer_reviews_updated_at BEFORE UPDATE ON peer_reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_benchmarking_updated_at BEFORE UPDATE ON benchmarking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
