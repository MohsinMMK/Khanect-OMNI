-- v0.37 Pediatrics & Child Health

CREATE TABLE IF NOT EXISTS pediatrics_growth_charts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    measurement_date DATE NOT NULL,
    age_months INT,
    weight_kg NUMERIC(5,2),
    height_cm NUMERIC(5,2),
    head_circumference_cm NUMERIC(5,2),
    bmi NUMERIC(5,2),
    weight_for_age_percentile NUMERIC(5,2),
    height_for_age_percentile NUMERIC(5,2),
    weight_for_height_percentile NUMERIC(5,2),
    head_circumference_percentile NUMERIC(5,2),
    notes TEXT,
    measured_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_developmental_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assessment_date DATE NOT NULL,
    age_group TEXT,
    gross_motor TEXT,
    fine_motor TEXT,
    language TEXT,
    social_emotional TEXT,
    cognitive TEXT,
    milestones_achieved JSONB,
    milestones_delayed JSONB,
    concerns TEXT,
    recommendations TEXT,
    assessed_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'follow_up_required')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_vaccinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    vaccine_name TEXT NOT NULL,
    dose_number INT,
    date_given DATE,
    due_date DATE,
    site TEXT,
    batch_number TEXT,
    manufacturer TEXT,
    expiry_date DATE,
    adverse_reaction TEXT,
    administered_by UUID,
    status TEXT NOT NULL DEFAULT 'due' CHECK (status IN ('due', 'given', 'overdue', 'contraindicated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_well_child_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    visit_date TIMESTAMPTZ NOT NULL,
    age_months INT,
    weight_kg NUMERIC(5,2),
    height_cm NUMERIC(5,2),
    temperature NUMERIC(4,2),
    heart_rate INT,
    respiratory_rate INT,
    blood_pressure TEXT,
    physical_exam TEXT,
    vision_screening TEXT,
    hearing_screening TEXT,
    developmental_screening TEXT,
    nutritional_assessment TEXT,
    advice_given TEXT,
    next_visit_date DATE,
    doctor_id UUID,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'completed', 'missed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_dosing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    drug_name TEXT NOT NULL,
    generic_name TEXT,
    indication TEXT,
    weight_based_dose_mg_kg NUMERIC(6,2),
    fixed_dose_mg NUMERIC(8,2),
    frequency TEXT,
    route TEXT,
    max_dose_mg NUMERIC(8,2),
    duration_days INT,
    special_population TEXT,
    age_range TEXT,
    weight_range_kg TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discontinued')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_school_health (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    school_name TEXT,
    grade TEXT,
    academic_year TEXT,
    screening_date DATE,
    height_cm NUMERIC(5,2),
    weight_kg NUMERIC(5,2),
    bmi NUMERIC(5,2),
    vision TEXT,
    hearing TEXT,
    dental TEXT,
    skin TEXT,
    nutritional_status TEXT,
    immunization_status TEXT,
    referrals TEXT,
    follow_up_needed BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'referred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_nutrition (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assessment_date DATE NOT NULL,
    feeding_type TEXT,
    breast_feeding_frequency TEXT,
    formula_details TEXT,
    complementary_foods TEXT,
    appetite TEXT,
    allergies JSONB,
    micronutrient_supplements JSONB,
    nutritional_risk TEXT,
    anthropometry JSONB,
    recommendations TEXT,
    dietitian_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'ongoing')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_neurology (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    consultation_date TIMESTAMPTZ NOT NULL,
    chief_complaint TEXT,
    history TEXT,
    examination TEXT,
    milestones TEXT,
    tone TEXT,
    reflexes TEXT,
    sensory TEXT,
    gait TEXT,
    diagnosis TEXT,
    investigations JSONB,
    treatment_plan TEXT,
    follow_up_date DATE,
    neurologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'chronic')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_cardiology (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    consultation_date TIMESTAMPTZ NOT NULL,
    chief_complaint TEXT,
    history TEXT,
    examination TEXT,
    murmur TEXT,
    ecg_findings TEXT,
    echo_findings TEXT,
    chest_xray TEXT,
    diagnosis TEXT,
    treatment TEXT,
    surgery_needed BOOLEAN DEFAULT FALSE,
    follow_up_date DATE,
    cardiologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'post_surgery')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_respiratory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    consultation_date TIMESTAMPTZ NOT NULL,
    chief_complaint TEXT,
    history TEXT,
    examination TEXT,
    respiratory_rate INT,
    oxygen_saturation NUMERIC(5,2),
    auscultation TEXT,
    chest_xray TEXT,
    spirometry TEXT,
    diagnosis TEXT,
    treatment TEXT,
    inhaler_teaching BOOLEAN DEFAULT FALSE,
    follow_up_date DATE,
    pulmonologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'chronic')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_gastroenterology (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    consultation_date TIMESTAMPTZ NOT NULL,
    chief_complaint TEXT,
    history TEXT,
    examination TEXT,
    abdomen TEXT,
    stool_pattern TEXT,
    feeding_history TEXT,
    weight_trend TEXT,
    diagnosis TEXT,
    investigations JSONB,
    treatment TEXT,
    dietary_advice TEXT,
    follow_up_date DATE,
    gastroenterologist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'chronic')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pediatrics_infectious_disease (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    consultation_date TIMESTAMPTZ NOT NULL,
    fever_duration TEXT,
    rash TEXT,
    exposure_history TEXT,
    travel_history TEXT,
    immunization_status TEXT,
    diagnosis TEXT,
    organism TEXT,
    treatment TEXT,
    isolation_needed BOOLEAN DEFAULT FALSE,
    contact_tracing JSONB,
    follow_up_date DATE,
    infectious_disease_specialist_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'chronic')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pediatrics_growth_tenant ON pediatrics_growth_charts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_dev_tenant ON pediatrics_developmental_milestones(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_vacc_tenant ON pediatrics_vaccinations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_well_child_tenant ON pediatrics_well_child_visits(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_dosing_tenant ON pediatrics_dosing(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_school_tenant ON pediatrics_school_health(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_nutrition_tenant ON pediatrics_nutrition(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_neuro_tenant ON pediatrics_neurology(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_cardio_tenant ON pediatrics_cardiology(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_resp_tenant ON pediatrics_respiratory(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_gastro_tenant ON pediatrics_gastroenterology(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pediatrics_infectious_tenant ON pediatrics_infectious_disease(tenant_id);

ALTER TABLE pediatrics_growth_charts ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_growth_charts FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_developmental_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_developmental_milestones FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_vaccinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_vaccinations FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_well_child_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_well_child_visits FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_dosing ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_dosing FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_school_health ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_school_health FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_nutrition ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_nutrition FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_neurology ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_neurology FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_cardiology ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_cardiology FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_respiratory ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_respiratory FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_gastroenterology ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_gastroenterology FORCE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_infectious_disease ENABLE ROW LEVEL SECURITY;
ALTER TABLE pediatrics_infectious_disease FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON pediatrics_growth_charts USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_developmental_milestones USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_vaccinations USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_well_child_visits USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_dosing USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_school_health USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_nutrition USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_neurology USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_cardiology USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_respiratory USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_gastroenterology USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pediatrics_infectious_disease USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pediatrics_growth_updated_at BEFORE UPDATE ON pediatrics_growth_charts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_dev_updated_at BEFORE UPDATE ON pediatrics_developmental_milestones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_vacc_updated_at BEFORE UPDATE ON pediatrics_vaccinations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_well_child_updated_at BEFORE UPDATE ON pediatrics_well_child_visits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_dosing_updated_at BEFORE UPDATE ON pediatrics_dosing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_school_updated_at BEFORE UPDATE ON pediatrics_school_health FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_nutrition_updated_at BEFORE UPDATE ON pediatrics_nutrition FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_neuro_updated_at BEFORE UPDATE ON pediatrics_neurology FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_cardio_updated_at BEFORE UPDATE ON pediatrics_cardiology FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_resp_updated_at BEFORE UPDATE ON pediatrics_respiratory FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_gastro_updated_at BEFORE UPDATE ON pediatrics_gastroenterology FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pediatrics_infectious_updated_at BEFORE UPDATE ON pediatrics_infectious_disease FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
