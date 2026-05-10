-- v0.34 Orthopedics & Sports Medicine

-- 01 Orthopedic Exams
CREATE TABLE IF NOT EXISTS orthopedics_exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    exam_date TIMESTAMPTZ NOT NULL,
    exam_type TEXT NOT NULL,
    chief_complaint TEXT,
    history_of_present_illness TEXT,
    past_medical_history TEXT,
    physical_examination TEXT,
    range_of_motion TEXT,
    special_tests TEXT,
    diagnosis TEXT,
    treatment_plan TEXT,
    surgeon_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'follow_up')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Fracture Registry
CREATE TABLE IF NOT EXISTS orthopedics_fractures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    injury_date TIMESTAMPTZ NOT NULL,
    fracture_type TEXT NOT NULL,
    bone TEXT NOT NULL,
    location TEXT,
    classification TEXT,
    displacement TEXT,
    open_fracture BOOLEAN DEFAULT FALSE,
    associated_injuries TEXT,
    treatment_type TEXT,
    surgery_date TIMESTAMPTZ,
    fixation_method TEXT,
    surgeon_id UUID,
    healing_status TEXT,
    complications TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'healed', 'malunion', 'nonunion')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Joint Replacement
CREATE TABLE IF NOT EXISTS orthopedics_joint_replacement (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    surgery_date TIMESTAMPTZ NOT NULL,
    joint_type TEXT NOT NULL,
    approach TEXT,
    implant_manufacturer TEXT,
    implant_model TEXT,
    implant_size TEXT,
    fixation_method TEXT,
    bearing_surface TEXT,
    pre_op_score NUMERIC(5,2),
    post_op_score NUMERIC(5,2),
    range_of_motion_pre NUMERIC(5,2),
    range_of_motion_post NUMERIC(5,2),
    complications TEXT,
    revision_required BOOLEAN DEFAULT FALSE,
    surgeon_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'recovered', 'revision_needed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Arthroscopy
CREATE TABLE IF NOT EXISTS orthopedics_arthroscopy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    procedure_date TIMESTAMPTZ NOT NULL,
    joint TEXT NOT NULL,
    indication TEXT,
    findings TEXT,
    procedures_performed TEXT,
    cartilage_status TEXT,
    meniscus_status TEXT,
    ligament_status TEXT,
    synovium_status TEXT,
    complications TEXT,
    post_op_protocol TEXT,
    surgeon_id UUID,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Sports Injury Clinic
CREATE TABLE IF NOT EXISTS orthopedics_sports_injuries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    injury_date TIMESTAMPTZ NOT NULL,
    sport TEXT,
    mechanism TEXT,
    injury_type TEXT NOT NULL,
    body_part TEXT NOT NULL,
    severity TEXT,
    imaging_findings TEXT,
    diagnosis TEXT,
    treatment_plan TEXT,
    return_to_play_timeline TEXT,
    physiotherapist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'recovered', 'surgery_required')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Physio Integration
CREATE TABLE IF NOT EXISTS orthopedics_physio (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    session_type TEXT NOT NULL,
    treatment_goals TEXT,
    interventions TEXT,
    exercises TEXT,
    pain_score_pre INT,
    pain_score_post INT,
    functional_score_pre NUMERIC(5,2),
    functional_score_post NUMERIC(5,2),
    progress_notes TEXT,
    home_exercise_program TEXT,
    next_session_date TIMESTAMPTZ,
    physiotherapist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discharged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Orthotics
CREATE TABLE IF NOT EXISTS orthopedics_orthotics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    prescription_date TIMESTAMPTZ NOT NULL,
    device_type TEXT NOT NULL,
    device_description TEXT,
    indication TEXT,
    measurements TEXT,
    manufacturer TEXT,
    fitting_date TIMESTAMPTZ,
    follow_up_date TIMESTAMPTZ,
    patient_compliance TEXT,
    adjustments TEXT,
    orthotist_id UUID,
    status TEXT NOT NULL DEFAULT 'prescribed' CHECK (status IN ('prescribed', 'fitted', 'active', 'discontinued')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Spine Surgery
CREATE TABLE IF NOT EXISTS orthopedics_spine (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    surgery_date TIMESTAMPTZ NOT NULL,
    diagnosis TEXT NOT NULL,
    procedure_type TEXT NOT NULL,
    levels TEXT,
    approach TEXT,
    implant_type TEXT,
    blood_loss_ml INT,
    surgery_duration_minutes INT,
    complications TEXT,
    neurologic_outcome TEXT,
    pain_score_pre NUMERIC(3,1),
    pain_score_post NUMERIC(3,1),
    functional_score_pre NUMERIC(5,2),
    functional_score_post NUMERIC(5,2),
    surgeon_id UUID,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'follow_up')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Trauma Orthopedics
CREATE TABLE IF NOT EXISTS orthopedics_trauma (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    admission_date TIMESTAMPTZ NOT NULL,
    mechanism TEXT,
    injury_severity_score INT,
    fractures TEXT,
    dislocations TEXT,
    soft_tissue_injuries TEXT,
    vascular_injuries TEXT,
    neurologic_injuries TEXT,
    initial_management TEXT,
    surgeries TEXT,
    icu_required BOOLEAN DEFAULT FALSE,
    icu_days INT,
    complications TEXT,
    outcome TEXT,
    surgeon_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'recovered', 'referred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Pediatric Orthopedics
CREATE TABLE IF NOT EXISTS orthopedics_pediatric (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    visit_date TIMESTAMPTZ NOT NULL,
    condition TEXT NOT NULL,
    age_at_diagnosis INT,
    developmental_history TEXT,
    family_history TEXT,
    physical_exam TEXT,
    imaging_findings TEXT,
    diagnosis TEXT,
    treatment_plan TEXT,
    surgical_plan TEXT,
    growth_projection TEXT,
    follow_up_schedule TEXT,
    surgeon_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'surgical')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Orthopedic Rehabilitation
CREATE TABLE IF NOT EXISTS orthopedics_rehab (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    enrollment_date TIMESTAMPTZ NOT NULL,
    program_type TEXT NOT NULL,
    surgery_type TEXT,
    surgery_date TIMESTAMPTZ,
    baseline_function NUMERIC(5,2),
    current_function NUMERIC(5,2),
    pain_baseline NUMERIC(3,1),
    pain_current NUMERIC(3,1),
    range_of_motion_baseline TEXT,
    range_of_motion_current TEXT,
    strength_baseline TEXT,
    strength_current TEXT,
    sessions_completed INT DEFAULT 0,
    total_sessions INT,
    goals TEXT,
    outcome_measures TEXT,
    rehab_specialist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discharged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Orthopedic Imaging
CREATE TABLE IF NOT EXISTS orthopedics_imaging (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    imaging_date TIMESTAMPTZ NOT NULL,
    imaging_type TEXT NOT NULL,
    body_part TEXT NOT NULL,
    findings TEXT,
    diagnosis TEXT,
    comparison_prior TEXT,
    recommendation TEXT,
    radiologist_id UUID,
    referring_physician_id UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'critical')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ortho_exams ON orthopedics_exams(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_fractures ON orthopedics_fractures(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_joint_replacement ON orthopedics_joint_replacement(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_arthroscopy ON orthopedics_arthroscopy(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_sports_injuries ON orthopedics_sports_injuries(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_physio ON orthopedics_physio(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_orthotics ON orthopedics_orthotics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_spine ON orthopedics_spine(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_trauma ON orthopedics_trauma(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_pediatric ON orthopedics_pediatric(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_rehab ON orthopedics_rehab(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ortho_imaging ON orthopedics_imaging(tenant_id);

-- RLS
ALTER TABLE orthopedics_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_exams FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_fractures ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_fractures FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_joint_replacement ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_joint_replacement FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_arthroscopy ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_arthroscopy FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_sports_injuries ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_sports_injuries FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_physio ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_physio FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_orthotics ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_orthotics FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_spine ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_spine FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_trauma ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_trauma FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_pediatric ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_pediatric FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_rehab ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_rehab FORCE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_imaging ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthopedics_imaging FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON orthopedics_exams USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_fractures USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_joint_replacement USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_arthroscopy USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_sports_injuries USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_physio USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_orthotics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_spine USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_trauma USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_pediatric USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_rehab USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON orthopedics_imaging USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_ortho_exams_updated_at BEFORE UPDATE ON orthopedics_exams FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_fractures_updated_at BEFORE UPDATE ON orthopedics_fractures FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_joint_replacement_updated_at BEFORE UPDATE ON orthopedics_joint_replacement FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_arthroscopy_updated_at BEFORE UPDATE ON orthopedics_arthroscopy FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_sports_injuries_updated_at BEFORE UPDATE ON orthopedics_sports_injuries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_physio_updated_at BEFORE UPDATE ON orthopedics_physio FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_orthotics_updated_at BEFORE UPDATE ON orthopedics_orthotics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_spine_updated_at BEFORE UPDATE ON orthopedics_spine FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_trauma_updated_at BEFORE UPDATE ON orthopedics_trauma FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_pediatric_updated_at BEFORE UPDATE ON orthopedics_pediatric FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_rehab_updated_at BEFORE UPDATE ON orthopedics_rehab FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ortho_imaging_updated_at BEFORE UPDATE ON orthopedics_imaging FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
