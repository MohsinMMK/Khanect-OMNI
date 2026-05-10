-- v0.38 Mental Health & Psychiatry

CREATE TABLE IF NOT EXISTS mental_health_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assessment_date TIMESTAMPTZ NOT NULL,
    assessor_id UUID,
    presenting_complaint TEXT,
    history_of_present_illness TEXT,
    past_psychiatric_history TEXT,
    family_history TEXT,
    personal_history TEXT,
    substance_use TEXT,
    mental_status_examination TEXT,
    risk_assessment JSONB,
    diagnosis TEXT,
    icd10_code TEXT,
    treatment_plan TEXT,
    follow_up_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'chronic')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_mood_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    recorded_date DATE NOT NULL,
    mood_score INT,
    anxiety_score INT,
    sleep_quality INT,
    energy_level INT,
    appetite INT,
    concentration INT,
    social_interaction TEXT,
    notes TEXT,
    triggers JSONB,
    medications_taken JSONB,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_therapy_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    therapist_id UUID,
    session_type TEXT,
    duration_minutes INT,
    subjective TEXT,
    objective TEXT,
    assessment TEXT,
    plan TEXT,
    homework TEXT,
    progress_notes TEXT,
    next_session_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_crisis_intervention (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    crisis_date TIMESTAMPTZ NOT NULL,
    trigger_event TEXT,
    severity TEXT,
    risk_level TEXT,
    presenting_symptoms JSONB,
    intervention_provided TEXT,
    medications_given JSONB,
    restraint_used BOOLEAN DEFAULT FALSE,
    restraint_duration_minutes INT,
    outcome TEXT,
    disposition TEXT,
    follow_up_required BOOLEAN DEFAULT FALSE,
    follow_up_date DATE,
    intervening_clinician_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'referred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_ect_scheduling (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    session_number INT,
    anesthesiologist_id UUID,
    psychiatrist_id UUID,
    pre_procedure_assessment TEXT,
    seizure_duration_seconds INT,
    motor_seizure_duration INT,
    eeg_seizure_duration INT,
    recovery_time_minutes INT,
    complications TEXT,
    cognitive_status_post TEXT,
    next_session_date DATE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_group_therapy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    group_name TEXT NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    facilitator_id UUID,
    co_facilitator_id UUID,
    topic TEXT,
    objectives TEXT,
    activities JSONB,
    attendance JSONB,
    participant_feedback TEXT,
    outcomes TEXT,
    next_session_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_rehab_psychiatry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    enrollment_date DATE NOT NULL,
    rehab_goals JSONB,
    cognitive_rehabilitation TEXT,
    social_skills_training TEXT,
    vocational_rehabilitation TEXT,
    family_psychoeducation TEXT,
    progress_assessment TEXT,
    functional_outcomes TEXT,
    discharge_plan TEXT,
    discharge_date DATE,
    rehab_coordinator_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discharged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_medication_management (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    prescription_date DATE NOT NULL,
    drug_name TEXT NOT NULL,
    dose TEXT,
    frequency TEXT,
    route TEXT,
    indication TEXT,
    side_effects JSONB,
    adherence_score INT,
    blood_level_checked BOOLEAN DEFAULT FALSE,
    blood_level_result TEXT,
    psychiatrist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discontinued', 'changed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_suicide_risk_assessment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assessment_date TIMESTAMPTZ NOT NULL,
    ideation BOOLEAN DEFAULT FALSE,
    plan BOOLEAN DEFAULT FALSE,
    intent BOOLEAN DEFAULT FALSE,
    means_access TEXT,
    protective_factors JSONB,
    risk_factors JSONB,
    overall_risk_level TEXT,
    safety_plan_created BOOLEAN DEFAULT FALSE,
    safety_plan_details TEXT,
    assessor_id UUID,
    next_assessment_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'ongoing')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_psychological_testing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    test_date DATE NOT NULL,
    test_name TEXT NOT NULL,
    test_type TEXT,
    raw_score NUMERIC(8,2),
    scaled_score NUMERIC(8,2),
    percentile NUMERIC(5,2),
    interpretation TEXT,
    recommendations TEXT,
    psychologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_case_management (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assigned_date DATE NOT NULL,
    case_manager_id UUID,
    care_plan JSONB,
    referrals JSONB,
    appointments JSONB,
    barriers TEXT,
    progress_notes TEXT,
    outcomes TEXT,
    closure_date DATE,
    closure_reason TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed', 'transferred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mental_health_family_therapy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    family_members JSONB,
    therapist_id UUID,
    presenting_issues TEXT,
    family_dynamics TEXT,
    interventions TEXT,
    homework TEXT,
    progress TEXT,
    next_session_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mh_assessments_tenant ON mental_health_assessments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_mood_tenant ON mental_health_mood_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_therapy_notes_tenant ON mental_health_therapy_notes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_crisis_tenant ON mental_health_crisis_intervention(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_ect_tenant ON mental_health_ect_scheduling(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_group_tenant ON mental_health_group_therapy(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_rehab_tenant ON mental_health_rehab_psychiatry(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_medication_tenant ON mental_health_medication_management(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_suicide_risk_tenant ON mental_health_suicide_risk_assessment(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_testing_tenant ON mental_health_psychological_testing(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_case_mgmt_tenant ON mental_health_case_management(tenant_id);
CREATE INDEX IF NOT EXISTS idx_mh_family_therapy_tenant ON mental_health_family_therapy(tenant_id);

ALTER TABLE mental_health_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_assessments FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_mood_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_mood_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_therapy_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_therapy_notes FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_crisis_intervention ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_crisis_intervention FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_ect_scheduling ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_ect_scheduling FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_group_therapy ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_group_therapy FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_rehab_psychiatry ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_rehab_psychiatry FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_medication_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_medication_management FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_suicide_risk_assessment ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_suicide_risk_assessment FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_psychological_testing ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_psychological_testing FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_case_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_case_management FORCE ROW LEVEL SECURITY;
ALTER TABLE mental_health_family_therapy ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_family_therapy FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON mental_health_assessments USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_mood_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_therapy_notes USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_crisis_intervention USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_ect_scheduling USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_group_therapy USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_rehab_psychiatry USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_medication_management USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_suicide_risk_assessment USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_psychological_testing USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_case_management USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON mental_health_family_therapy USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_mh_assessments_updated_at BEFORE UPDATE ON mental_health_assessments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_mood_updated_at BEFORE UPDATE ON mental_health_mood_tracking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_therapy_notes_updated_at BEFORE UPDATE ON mental_health_therapy_notes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_crisis_updated_at BEFORE UPDATE ON mental_health_crisis_intervention FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_ect_updated_at BEFORE UPDATE ON mental_health_ect_scheduling FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_group_updated_at BEFORE UPDATE ON mental_health_group_therapy FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_rehab_updated_at BEFORE UPDATE ON mental_health_rehab_psychiatry FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_medication_updated_at BEFORE UPDATE ON mental_health_medication_management FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_suicide_risk_updated_at BEFORE UPDATE ON mental_health_suicide_risk_assessment FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_testing_updated_at BEFORE UPDATE ON mental_health_psychological_testing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_case_mgmt_updated_at BEFORE UPDATE ON mental_health_case_management FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mh_family_therapy_updated_at BEFORE UPDATE ON mental_health_family_therapy FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
