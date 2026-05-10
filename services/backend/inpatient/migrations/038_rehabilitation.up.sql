-- v0.39 Rehabilitation & PT/OT

CREATE TABLE IF NOT EXISTS rehabilitation_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assessment_date TIMESTAMPTZ NOT NULL,
    referrer_id UUID,
    diagnosis TEXT,
    icd10_code TEXT,
    impairment_category TEXT,
    functional_status JSONB,
    goals JSONB,
    prognosis TEXT,
    estimated_duration_weeks INT,
    frequency_per_week INT,
    primary_therapist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discharged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_pt_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    session_number INT,
    therapist_id UUID,
    interventions JSONB,
    exercises JSONB,
    pain_score_pre INT,
    pain_score_post INT,
    rom_pre TEXT,
    rom_post TEXT,
    strength_pre TEXT,
    strength_post TEXT,
    functional_ability_pre TEXT,
    functional_ability_post TEXT,
    session_notes TEXT,
    next_session_date DATE,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_ot_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    session_number INT,
    therapist_id UUID,
    adl_assessment JSONB,
    interventions JSONB,
    adaptive_equipment JSONB,
    cognitive_assessment TEXT,
    sensory_integration TEXT,
    fine_motor_skills TEXT,
    session_notes TEXT,
    home_recommendations TEXT,
    next_session_date DATE,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_speech_therapy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    session_number INT,
    therapist_id UUID,
    speech_assessment TEXT,
    language_assessment TEXT,
    swallowing_assessment TEXT,
    cognitive_communication TEXT,
    interventions JSONB,
    exercises JSONB,
    progress_notes TEXT,
    next_session_date DATE,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_neuro_rehab (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    enrollment_date DATE NOT NULL,
    diagnosis TEXT,
    lesion_location TEXT,
    cognitive_deficits JSONB,
    motor_deficits JSONB,
    sensory_deficits JSONB,
    communication_deficits JSONB,
    rehab_plan JSONB,
    team_members JSONB,
    functional_goals JSONB,
    progress_metrics JSONB,
    discharge_criteria TEXT,
    discharge_date DATE,
    coordinator_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discharged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_cardiac_rehab (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    enrollment_date DATE NOT NULL,
    cardiac_event TEXT,
    event_date DATE,
    ejection_fraction NUMERIC(5,2),
    risk_stratification TEXT,
    exercise_prescription JSONB,
    education_topics JSONB,
    psychosocial_support TEXT,
    medication_adherence TEXT,
    risk_factor_modification JSONB,
    functional_capacity_pre TEXT,
    functional_capacity_post TEXT,
    graduation_date DATE,
    coordinator_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'dropped_out')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_functional_outcomes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assessment_date DATE NOT NULL,
    outcome_measure TEXT,
    raw_score NUMERIC(8,2),
    scaled_score NUMERIC(8,2),
    percentile NUMERIC(5,2),
    interpretation TEXT,
    change_from_baseline NUMERIC(8,2),
    minimal_clinically_important_difference NUMERIC(8,2),
    responder_status TEXT,
    assessed_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_home_exercise (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    program_start_date DATE NOT NULL,
    program_end_date DATE,
    exercises JSONB,
    frequency TEXT,
    duration_minutes INT,
    adherence_log JSONB,
    progress_notes TEXT,
    modifications TEXT,
    therapist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discontinued')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_wheelchair_mobility (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assessment_date DATE NOT NULL,
    wheelchair_type TEXT,
    seating_system TEXT,
    pressure_mapping JSONB,
    propulsion_method TEXT,
    indoor_mobility TEXT,
    outdoor_mobility TEXT,
    transfers TEXT,
    transportation TEXT,
    training_provided BOOLEAN DEFAULT FALSE,
    therapist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_prosthetics_orthotics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    prescription_date DATE NOT NULL,
    device_type TEXT,
    device_description TEXT,
    limb_level TEXT,
    socket_type TEXT,
    suspension_system TEXT,
    foot_ankle_system TEXT,
    alignment TEXT,
    gait_analysis TEXT,
    fitting_date DATE,
    follow_up_date DATE,
    prosthetist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'replaced')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_vocational (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    enrollment_date DATE NOT NULL,
    pre_injury_occupation TEXT,
    education_level TEXT,
    skills_assessment TEXT,
    work_tolerance TEXT,
    job_modifications TEXT,
    assistive_technology JSONB,
    work_hardening TEXT,
    job_placement TEXT,
    employer_contact TEXT,
    outcome TEXT,
    counselor_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'employed', 'training', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rehabilitation_equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    equipment_name TEXT NOT NULL,
    equipment_type TEXT,
    manufacturer TEXT,
    model_number TEXT,
    serial_number TEXT,
    purchase_date DATE,
    warranty_expiry DATE,
    maintenance_schedule TEXT,
    last_maintenance_date DATE,
    next_maintenance_date DATE,
    location TEXT,
    assigned_patient_id UUID,
    condition TEXT,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'in_use', 'maintenance', 'retired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rehab_assessments_tenant ON rehabilitation_assessments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_pt_tenant ON rehabilitation_pt_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_ot_tenant ON rehabilitation_ot_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_speech_tenant ON rehabilitation_speech_therapy(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_neuro_tenant ON rehabilitation_neuro_rehab(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_cardiac_tenant ON rehabilitation_cardiac_rehab(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_outcomes_tenant ON rehabilitation_functional_outcomes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_home_exercise_tenant ON rehabilitation_home_exercise(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_wheelchair_tenant ON rehabilitation_wheelchair_mobility(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_prosthetics_tenant ON rehabilitation_prosthetics_orthotics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_vocational_tenant ON rehabilitation_vocational(tenant_id);
CREATE INDEX IF NOT EXISTS idx_rehab_equipment_tenant ON rehabilitation_equipment(tenant_id);

ALTER TABLE rehabilitation_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_assessments FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_pt_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_pt_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_ot_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_ot_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_speech_therapy ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_speech_therapy FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_neuro_rehab ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_neuro_rehab FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_cardiac_rehab ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_cardiac_rehab FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_functional_outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_functional_outcomes FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_home_exercise ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_home_exercise FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_wheelchair_mobility ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_wheelchair_mobility FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_prosthetics_orthotics ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_prosthetics_orthotics FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_vocational ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_vocational FORCE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE rehabilitation_equipment FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON rehabilitation_assessments USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_pt_sessions USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_ot_sessions USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_speech_therapy USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_neuro_rehab USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_cardiac_rehab USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_functional_outcomes USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_home_exercise USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_wheelchair_mobility USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_prosthetics_orthotics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_vocational USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON rehabilitation_equipment USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_rehab_assessments_updated_at BEFORE UPDATE ON rehabilitation_assessments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_pt_updated_at BEFORE UPDATE ON rehabilitation_pt_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_ot_updated_at BEFORE UPDATE ON rehabilitation_ot_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_speech_updated_at BEFORE UPDATE ON rehabilitation_speech_therapy FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_neuro_updated_at BEFORE UPDATE ON rehabilitation_neuro_rehab FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_cardiac_updated_at BEFORE UPDATE ON rehabilitation_cardiac_rehab FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_outcomes_updated_at BEFORE UPDATE ON rehabilitation_functional_outcomes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_home_exercise_updated_at BEFORE UPDATE ON rehabilitation_home_exercise FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_wheelchair_updated_at BEFORE UPDATE ON rehabilitation_wheelchair_mobility FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_prosthetics_updated_at BEFORE UPDATE ON rehabilitation_prosthetics_orthotics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_vocational_updated_at BEFORE UPDATE ON rehabilitation_vocational FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rehab_equipment_updated_at BEFORE UPDATE ON rehabilitation_equipment FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
