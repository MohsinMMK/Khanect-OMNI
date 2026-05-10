-- v0.25 Research & Clinical Trials

-- 01 Research Studies
CREATE TABLE IF NOT EXISTS research_studies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_title TEXT NOT NULL,
    study_code TEXT NOT NULL,
    protocol_number TEXT,
    phase TEXT CHECK (phase IN ('phase_1', 'phase_2', 'phase_3', 'phase_4', 'observational', 'retrospective')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed', 'terminated', 'archived')),
    sponsor TEXT,
    principal_investigator_id UUID,
    start_date DATE,
    end_date DATE,
    target_enrollment INT NOT NULL DEFAULT 0,
    actual_enrollment INT NOT NULL DEFAULT 0,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Research Participants
CREATE TABLE IF NOT EXISTS research_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    participant_code TEXT NOT NULL,
    enrollment_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('screening', 'enrolled', 'withdrawn', 'completed', 'lost_to_followup')),
    withdrawal_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Informed Consent
CREATE TABLE IF NOT EXISTS research_informed_consent (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    participant_id UUID NOT NULL,
    consent_version TEXT NOT NULL,
    consent_date TIMESTAMPTZ NOT NULL,
    consent_status TEXT NOT NULL DEFAULT 'pending' CHECK (consent_status IN ('pending', 'given', 'withdrawn', 'expired')),
    consent_document_url TEXT,
    witness_id UUID,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Adverse Events
CREATE TABLE IF NOT EXISTS research_adverse_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    participant_id UUID NOT NULL,
    event_description TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'life_threatening', 'fatal')),
    causality TEXT CHECK (causality IN ('unrelated', 'unlikely', 'possible', 'probable', 'definite')),
    onset_date DATE NOT NULL,
    resolution_date DATE,
    outcome TEXT CHECK (outcome IN ('recovered', 'recovering', 'not_recovered', 'fatal', 'unknown')),
    reported_to_regulator BOOLEAN NOT NULL DEFAULT FALSE,
    report_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Randomization
CREATE TABLE IF NOT EXISTS research_randomization (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    participant_id UUID NOT NULL,
    randomization_code TEXT NOT NULL,
    arm_assignment TEXT NOT NULL,
    randomization_date TIMESTAMPTZ NOT NULL,
    stratification_factors JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Regulatory Submissions
CREATE TABLE IF NOT EXISTS research_regulatory_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    submission_type TEXT NOT NULL CHECK (submission_type IN ('initial', 'amendment', 'annual_report', 'safety_report', 'closure', 'other')),
    authority_name TEXT NOT NULL,
    submission_date DATE NOT NULL,
    approval_date DATE,
    approval_reference TEXT,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'approved', 'rejected', 'withdrawn')),
    documents JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Data Collection
CREATE TABLE IF NOT EXISTS research_data_collection (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    participant_id UUID NOT NULL,
    visit_number INT NOT NULL,
    visit_date DATE NOT NULL,
    data_point TEXT NOT NULL,
    data_value TEXT,
    data_type TEXT CHECK (data_type IN ('numeric', 'text', 'boolean', 'date', 'file', 'json')),
    collected_by UUID,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Protocols
CREATE TABLE IF NOT EXISTS research_protocols (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    protocol_version TEXT NOT NULL,
    protocol_document_url TEXT NOT NULL,
    effective_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'superseded', 'archived')),
    amendment_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Ethics Approval
CREATE TABLE IF NOT EXISTS research_ethics_approval (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    ethics_committee TEXT NOT NULL,
    approval_number TEXT NOT NULL,
    approval_date DATE NOT NULL,
    expiry_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'suspended', 'withdrawn')),
    conditions TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Publications
CREATE TABLE IF NOT EXISTS research_publications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    title TEXT NOT NULL,
    authors TEXT NOT NULL,
    journal_name TEXT,
    publication_date DATE,
    doi TEXT,
    pubmed_id TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'under_review', 'accepted', 'published', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Grants
CREATE TABLE IF NOT EXISTS research_grants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    grant_title TEXT NOT NULL,
    funding_agency TEXT NOT NULL,
    grant_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'INR',
    start_date DATE,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'approved', 'active', 'closed', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Research Analytics
CREATE TABLE IF NOT EXISTS research_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    study_id UUID NOT NULL,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC(10,2) NOT NULL,
    metric_unit TEXT,
    period TEXT NOT NULL,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_research_studies ON research_studies(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_studies_status ON research_studies(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_research_participants ON research_participants(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_participants_study ON research_participants(study_id);
CREATE INDEX IF NOT EXISTS idx_research_consent ON research_informed_consent(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_consent_participant ON research_informed_consent(participant_id);
CREATE INDEX IF NOT EXISTS idx_research_adverse ON research_adverse_events(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_adverse_study ON research_adverse_events(study_id);
CREATE INDEX IF NOT EXISTS idx_research_randomization ON research_randomization(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_regulatory ON research_regulatory_submissions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_data_collection ON research_data_collection(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_protocols ON research_protocols(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_ethics ON research_ethics_approval(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_publications ON research_publications(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_grants ON research_grants(tenant_id);
CREATE INDEX IF NOT EXISTS idx_research_analytics ON research_analytics(tenant_id);

-- Enable Row Level Security
ALTER TABLE research_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_studies FORCE ROW LEVEL SECURITY;
ALTER TABLE research_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_participants FORCE ROW LEVEL SECURITY;
ALTER TABLE research_informed_consent ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_informed_consent FORCE ROW LEVEL SECURITY;
ALTER TABLE research_adverse_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_adverse_events FORCE ROW LEVEL SECURITY;
ALTER TABLE research_randomization ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_randomization FORCE ROW LEVEL SECURITY;
ALTER TABLE research_regulatory_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_regulatory_submissions FORCE ROW LEVEL SECURITY;
ALTER TABLE research_data_collection ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_data_collection FORCE ROW LEVEL SECURITY;
ALTER TABLE research_protocols ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_protocols FORCE ROW LEVEL SECURITY;
ALTER TABLE research_ethics_approval ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_ethics_approval FORCE ROW LEVEL SECURITY;
ALTER TABLE research_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_publications FORCE ROW LEVEL SECURITY;
ALTER TABLE research_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_grants FORCE ROW LEVEL SECURITY;
ALTER TABLE research_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_analytics FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON research_studies USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_participants USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_informed_consent USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_adverse_events USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_randomization USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_regulatory_submissions USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_data_collection USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_protocols USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_ethics_approval USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_publications USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_grants USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON research_analytics USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_research_studies_updated_at BEFORE UPDATE ON research_studies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_participants_updated_at BEFORE UPDATE ON research_participants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_consent_updated_at BEFORE UPDATE ON research_informed_consent FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_adverse_updated_at BEFORE UPDATE ON research_adverse_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_randomization_updated_at BEFORE UPDATE ON research_randomization FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_regulatory_updated_at BEFORE UPDATE ON research_regulatory_submissions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_data_collection_updated_at BEFORE UPDATE ON research_data_collection FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_protocols_updated_at BEFORE UPDATE ON research_protocols FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_ethics_updated_at BEFORE UPDATE ON research_ethics_approval FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_publications_updated_at BEFORE UPDATE ON research_publications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_research_grants_updated_at BEFORE UPDATE ON research_grants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
