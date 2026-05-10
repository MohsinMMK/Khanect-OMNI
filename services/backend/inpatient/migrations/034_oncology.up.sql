-- v0.35 Oncology & Chemo Unit

-- 01 Cancer Registry
CREATE TABLE IF NOT EXISTS oncology_cancer_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    diagnosis_date DATE NOT NULL,
    cancer_type TEXT NOT NULL,
    cancer_site TEXT,
    histology TEXT,
    grade TEXT,
    stage TEXT,
    tnm_stage TEXT,
    biomarkers JSONB,
    staging_system TEXT,
    primary_physician_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'remission', 'relapsed', 'deceased')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Chemo Protocols
CREATE TABLE IF NOT EXISTS oncology_chemo_protocols (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    protocol_name TEXT NOT NULL,
    cancer_type TEXT NOT NULL,
    regimen TEXT NOT NULL,
    cycle_count INT NOT NULL DEFAULT 1,
    cycle_length_days INT,
    drugs JSONB,
    pre_medications JSONB,
    eligibility_criteria TEXT,
    contraindications TEXT,
    reference_study TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deprecated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Day Care Chemo
CREATE TABLE IF NOT EXISTS oncology_day_care_chemo (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    protocol_id UUID,
    cycle_number INT NOT NULL DEFAULT 1,
    day_number INT,
    pre_medications_given JSONB,
    chemo_drugs_given JSONB,
    vital_signs_pre JSONB,
    vital_signs_post JSONB,
    adverse_events JSONB,
    nurse_id UUID,
    oncologist_id UUID,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Radiation Therapy
CREATE TABLE IF NOT EXISTS oncology_radiation_therapy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    cancer_site TEXT NOT NULL,
    total_dose_cgy INT,
    fraction_count INT,
    fraction_dose_cgy INT,
    radiation_type TEXT,
    technique TEXT,
    machine TEXT,
    simulation_date DATE,
    planning_ct_date DATE,
    oncologist_id UUID,
    physicist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'on_hold', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Tumor Board
CREATE TABLE IF NOT EXISTS oncology_tumor_board (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    meeting_date TIMESTAMPTZ NOT NULL,
    case_patient_id UUID NOT NULL,
    cancer_type TEXT NOT NULL,
    stage TEXT,
    presenting_physician_id UUID,
    discussion_summary TEXT,
    recommendations JSONB,
    attendees JSONB,
    follow_up_required BOOLEAN DEFAULT FALSE,
    follow_up_date DATE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Biopsy Tracking
CREATE TABLE IF NOT EXISTS oncology_biopsy_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    biopsy_date DATE NOT NULL,
    biopsy_site TEXT NOT NULL,
    biopsy_type TEXT,
    specimen_id TEXT,
    pathologist_id UUID,
    gross_description TEXT,
    microscopic_description TEXT,
    diagnosis TEXT,
    immunohistochemistry JSONB,
    molecular_testing JSONB,
    report_date DATE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_review', 'reported', 'amended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Palliative Care
CREATE TABLE IF NOT EXISTS oncology_palliative_care (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    enrollment_date DATE NOT NULL,
    referral_reason TEXT,
    pain_score INT,
    symptoms JSONB,
    quality_of_life_score INT,
    care_plan JSONB,
    family_meeting_date DATE,
    advance_directives BOOLEAN DEFAULT FALSE,
    dnr_status BOOLEAN DEFAULT FALSE,
    palliative_team JSONB,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discharged', 'deceased')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Immunotherapy
CREATE TABLE IF NOT EXISTS oncology_immunotherapy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    start_date DATE NOT NULL,
    drug_name TEXT NOT NULL,
    dose_mg NUMERIC(10,2),
    schedule TEXT,
    cycle_number INT,
    response_assessment TEXT,
    immune_related_adverse_events JSONB,
    biomarkers JSONB,
    oncologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discontinued')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Hormone Therapy
CREATE TABLE IF NOT EXISTS oncology_hormone_therapy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    start_date DATE NOT NULL,
    drug_name TEXT NOT NULL,
    dose TEXT,
    route TEXT,
    frequency TEXT,
    indication TEXT,
    menopausal_status TEXT,
    receptor_status JSONB,
    side_effects JSONB,
    oncologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discontinued')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Stem Cell Transplant
CREATE TABLE IF NOT EXISTS oncology_stem_cell_transplant (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    transplant_date DATE NOT NULL,
    transplant_type TEXT NOT NULL,
    donor_type TEXT,
    conditioning_regimen TEXT,
    stem_cell_source TEXT,
    cell_dose NUMERIC(10,2),
    engraftment_date DATE,
    complications JSONB,
    gvhd_status TEXT,
    chimerism JSONB,
    oncologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'relapsed', 'deceased')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Supportive Care
CREATE TABLE IF NOT EXISTS oncology_supportive_care (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    intervention_date DATE NOT NULL,
    intervention_type TEXT NOT NULL,
    description TEXT,
    medications JSONB,
    blood_transfusions JSONB,
    nutrition_support JSONB,
    psychosocial_support JSONB,
    response TEXT,
    nurse_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'ongoing')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Oncology Pharmacy
CREATE TABLE IF NOT EXISTS oncology_pharmacy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    drug_name TEXT NOT NULL,
    generic_name TEXT,
    category TEXT,
    dosage_forms JSONB,
    storage_conditions TEXT,
    stock_quantity INT NOT NULL DEFAULT 0,
    reorder_level INT,
    supplier_id UUID,
    cost_per_unit NUMERIC(10,2),
    expiry_tracking BOOLEAN DEFAULT TRUE,
    narcotic BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discontinued', 'recalled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_oncology_registry_tenant ON oncology_cancer_registry(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_chemo_tenant ON oncology_chemo_protocols(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_daycare_tenant ON oncology_day_care_chemo(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_radiation_tenant ON oncology_radiation_therapy(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_tumor_board_tenant ON oncology_tumor_board(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_biopsy_tenant ON oncology_biopsy_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_palliative_tenant ON oncology_palliative_care(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_immunotherapy_tenant ON oncology_immunotherapy(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_hormone_tenant ON oncology_hormone_therapy(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_stem_cell_tenant ON oncology_stem_cell_transplant(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_supportive_tenant ON oncology_supportive_care(tenant_id);
CREATE INDEX IF NOT EXISTS idx_oncology_pharmacy_tenant ON oncology_pharmacy(tenant_id);

-- RLS
ALTER TABLE oncology_cancer_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_cancer_registry FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_chemo_protocols ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_chemo_protocols FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_day_care_chemo ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_day_care_chemo FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_radiation_therapy ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_radiation_therapy FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_tumor_board ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_tumor_board FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_biopsy_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_biopsy_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_palliative_care ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_palliative_care FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_immunotherapy ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_immunotherapy FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_hormone_therapy ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_hormone_therapy FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_stem_cell_transplant ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_stem_cell_transplant FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_supportive_care ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_supportive_care FORCE ROW LEVEL SECURITY;
ALTER TABLE oncology_pharmacy ENABLE ROW LEVEL SECURITY;
ALTER TABLE oncology_pharmacy FORCE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY tenant_isolation_policy ON oncology_cancer_registry USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_chemo_protocols USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_day_care_chemo USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_radiation_therapy USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_tumor_board USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_biopsy_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_palliative_care USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_immunotherapy USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_hormone_therapy USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_stem_cell_transplant USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_supportive_care USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON oncology_pharmacy USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- triggers
CREATE TRIGGER update_oncology_cancer_registry_updated_at BEFORE UPDATE ON oncology_cancer_registry FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_chemo_protocols_updated_at BEFORE UPDATE ON oncology_chemo_protocols FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_day_care_chemo_updated_at BEFORE UPDATE ON oncology_day_care_chemo FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_radiation_therapy_updated_at BEFORE UPDATE ON oncology_radiation_therapy FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_tumor_board_updated_at BEFORE UPDATE ON oncology_tumor_board FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_biopsy_tracking_updated_at BEFORE UPDATE ON oncology_biopsy_tracking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_palliative_care_updated_at BEFORE UPDATE ON oncology_palliative_care FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_immunotherapy_updated_at BEFORE UPDATE ON oncology_immunotherapy FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_hormone_therapy_updated_at BEFORE UPDATE ON oncology_hormone_therapy FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_stem_cell_transplant_updated_at BEFORE UPDATE ON oncology_stem_cell_transplant FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_supportive_care_updated_at BEFORE UPDATE ON oncology_supportive_care FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_oncology_pharmacy_updated_at BEFORE UPDATE ON oncology_pharmacy FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
