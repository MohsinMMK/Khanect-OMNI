-- v0.33 Cardiology & Cath Lab

-- 01 ECG Management
CREATE TABLE IF NOT EXISTS cardiology_ecg (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    ecg_date TIMESTAMPTZ NOT NULL,
    ecg_type TEXT NOT NULL,
    heart_rate INT,
    rhythm TEXT,
    pr_interval NUMERIC(6,2),
    qrs_duration NUMERIC(6,2),
    qt_interval NUMERIC(6,2),
    axis TEXT,
    findings TEXT,
    diagnosis TEXT,
    technician_id UUID,
    reviewed_by UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'abnormal')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Echocardiography
CREATE TABLE IF NOT EXISTS cardiology_echo (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    echo_date TIMESTAMPTZ NOT NULL,
    echo_type TEXT NOT NULL,
    left_ventricle_ef NUMERIC(5,2),
    left_atrium_size NUMERIC(6,2),
    aortic_root NUMERIC(6,2),
    mitral_valve TEXT,
    aortic_valve TEXT,
    tricuspid_valve TEXT,
    pulmonary_valve TEXT,
    pericardium TEXT,
    findings TEXT,
    diagnosis TEXT,
    technician_id UUID,
    cardiologist_id UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'abnormal')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Stress Tests
CREATE TABLE IF NOT EXISTS cardiology_stress_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    test_date TIMESTAMPTZ NOT NULL,
    test_type TEXT NOT NULL,
    baseline_hr INT,
    peak_hr INT,
    baseline_bp TEXT,
    peak_bp TEXT,
    max_workload TEXT,
    duration_minutes INT,
    symptoms TEXT,
    ecg_changes TEXT,
    imaging_findings TEXT,
    test_result TEXT,
    conclusion TEXT,
    conducted_by UUID,
    reviewed_by UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'abnormal')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Cath Lab Scheduling
CREATE TABLE IF NOT EXISTS cardiology_cath_lab (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    scheduled_date TIMESTAMPTZ NOT NULL,
    procedure_type TEXT NOT NULL,
    urgency TEXT NOT NULL DEFAULT 'elective' CHECK (urgency IN ('elective', 'urgent', 'emergency')),
    operator_id UUID,
    assistant_id UUID,
    anesthesia_plan TEXT,
    contrast_allergy BOOLEAN DEFAULT FALSE,
    anticoagulation_status TEXT,
    renal_function NUMERIC(6,2),
    scheduled_by UUID,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Angiography
CREATE TABLE IF NOT EXISTS cardiology_angiography (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    procedure_date TIMESTAMPTZ NOT NULL,
    access_site TEXT,
    contrast_volume NUMERIC(6,2),
    lm_stenosis NUMERIC(5,2),
    lad_stenosis NUMERIC(5,2),
    lcx_stenosis NUMERIC(5,2),
    rca_stenosis NUMERIC(5,2),
    graft_findings TEXT,
    complications TEXT,
    recommendation TEXT,
    operator_id UUID,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'abnormal')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Pacemaker Registry
CREATE TABLE IF NOT EXISTS cardiology_pacemaker (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    implant_date TIMESTAMPTZ NOT NULL,
    device_type TEXT NOT NULL,
    device_model TEXT,
    serial_number TEXT,
    manufacturer TEXT,
    lead_configuration TEXT,
    lower_rate_limit INT,
    upper_rate_limit INT,
    mode TEXT,
    implanting_physician UUID,
    last_interrogation TIMESTAMPTZ,
    battery_status TEXT,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'elective_replacement', 'end_of_life')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Cardiac Rehab
CREATE TABLE IF NOT EXISTS cardiology_rehab (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    enrollment_date TIMESTAMPTZ NOT NULL,
    program_phase TEXT NOT NULL,
    sessions_completed INT DEFAULT 0,
    total_sessions INT,
    exercise_capacity_baseline NUMERIC(6,2),
    exercise_capacity_current NUMERIC(6,2),
    weight_change NUMERIC(6,2),
    bp_control BOOLEAN DEFAULT FALSE,
    diabetes_control BOOLEAN DEFAULT FALSE,
    smoking_status TEXT,
    medications_adherence NUMERIC(4,2),
    psychosocial_notes TEXT,
    rehab_specialist UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'dropped')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Cardiac Catheterization
CREATE TABLE IF NOT EXISTS cardiology_catheterization (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    procedure_date TIMESTAMPTZ NOT NULL,
    indication TEXT NOT NULL,
    access_site TEXT,
    hemodynamics TEXT,
    oxygen_saturation_data TEXT,
    shunt_assessment TEXT,
    biopsy_performed BOOLEAN DEFAULT FALSE,
    biopsy_findings TEXT,
    complications TEXT,
    operator_id UUID,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'abnormal')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Holter Monitoring
CREATE TABLE IF NOT EXISTS cardiology_holter (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    monitoring_date TIMESTAMPTZ NOT NULL,
    duration_hours INT,
    total_beats BIGINT,
    avg_hr INT,
    min_hr INT,
    max_hr INT,
    ventricular_episodes INT,
    supraventricular_episodes INT,
    pauses TEXT,
    st_changes TEXT,
    symptoms_correlation TEXT,
    technician_id UUID,
    interpreting_physician UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'abnormal')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Cardiac Surgery
CREATE TABLE IF NOT EXISTS cardiology_surgery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    surgery_date TIMESTAMPTZ NOT NULL,
    surgery_type TEXT NOT NULL,
    surgeon_id UUID,
    assistant_surgeon UUID,
    anesthesia_type TEXT,
    bypass_time INT,
    cross_clamp_time INT,
    valve_replaced TEXT,
    valve_size NUMERIC(6,2),
    grafts_used INT,
    iabp_used BOOLEAN DEFAULT FALSE,
    complications TEXT,
    icu_stay_hours INT,
    outcome TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Heart Failure Clinic
CREATE TABLE IF NOT EXISTS cardiology_heart_failure (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    visit_date TIMESTAMPTZ NOT NULL,
    nyha_class TEXT,
    weight NUMERIC(6,2),
    bp TEXT,
    hr INT,
    jvp TEXT,
    edema TEXT,
    lung_sounds TEXT,
    ef_current NUMERIC(5,2),
    bnp_level NUMERIC(10,2),
    creatinine NUMERIC(6,2),
    sodium NUMERIC(6,2),
    medication_changes TEXT,
    device_therapy TEXT,
    follow_up_plan TEXT,
    cardiologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'improved', 'worsened')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Arrhythmia Clinic
CREATE TABLE IF NOT EXISTS cardiology_arrhythmia (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    visit_date TIMESTAMPTZ NOT NULL,
    arrhythmia_type TEXT NOT NULL,
    frequency TEXT,
    duration TEXT,
    symptoms TEXT,
    triggers TEXT,
    ekg_findings TEXT,
    ablation_offered BOOLEAN DEFAULT FALSE,
    ablation_performed BOOLEAN DEFAULT FALSE,
    ablation_date TIMESTAMPTZ,
    device_indicated BOOLEAN DEFAULT FALSE,
    device_implanted BOOLEAN DEFAULT FALSE,
    antiarrhythmic_drugs TEXT,
    anticoagulation TEXT,
    stroke_risk_score NUMERIC(4,2),
    cardiologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'referred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_cardio_ecg ON cardiology_ecg(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_echo ON cardiology_echo(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_stress ON cardiology_stress_tests(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_cath_lab ON cardiology_cath_lab(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_angio ON cardiology_angiography(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_pacemaker ON cardiology_pacemaker(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_rehab ON cardiology_rehab(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_catheter ON cardiology_catheterization(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_holter ON cardiology_holter(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_surgery ON cardiology_surgery(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_hf ON cardiology_heart_failure(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cardio_arrhythmia ON cardiology_arrhythmia(tenant_id);

-- RLS
ALTER TABLE cardiology_ecg ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_ecg FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_echo ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_echo FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_stress_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_stress_tests FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_cath_lab ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_cath_lab FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_angiography ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_angiography FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_pacemaker ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_pacemaker FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_rehab ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_rehab FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_catheterization ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_catheterization FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_holter ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_holter FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_surgery ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_surgery FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_heart_failure ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_heart_failure FORCE ROW LEVEL SECURITY;
ALTER TABLE cardiology_arrhythmia ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardiology_arrhythmia FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON cardiology_ecg USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_echo USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_stress_tests USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_cath_lab USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_angiography USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_pacemaker USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_rehab USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_catheterization USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_holter USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_surgery USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_heart_failure USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cardiology_arrhythmia USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_cardio_ecg_updated_at BEFORE UPDATE ON cardiology_ecg FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_echo_updated_at BEFORE UPDATE ON cardiology_echo FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_stress_updated_at BEFORE UPDATE ON cardiology_stress_tests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_cath_lab_updated_at BEFORE UPDATE ON cardiology_cath_lab FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_angio_updated_at BEFORE UPDATE ON cardiology_angiography FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_pacemaker_updated_at BEFORE UPDATE ON cardiology_pacemaker FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_rehab_updated_at BEFORE UPDATE ON cardiology_rehab FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_catheter_updated_at BEFORE UPDATE ON cardiology_catheterization FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_holter_updated_at BEFORE UPDATE ON cardiology_holter FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_surgery_updated_at BEFORE UPDATE ON cardiology_surgery FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_hf_updated_at BEFORE UPDATE ON cardiology_heart_failure FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_arrhythmia_updated_at BEFORE UPDATE ON cardiology_arrhythmia FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
