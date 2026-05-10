-- v0.36 Maternity & NICU

-- 01 Antenatal Registration
CREATE TABLE IF NOT EXISTS maternity_antenatal_registration (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    registration_date DATE NOT NULL,
    lmp DATE,
    edd DATE,
    gravida INT,
    para INT,
    abortions INT,
    blood_group TEXT,
    rh_factor TEXT,
    previous_pregnancy_complications TEXT,
    medical_history TEXT,
    obstetric_history TEXT,
    husband_name TEXT,
    husband_blood_group TEXT,
    contact_number TEXT,
    address TEXT,
    risk_stratification TEXT DEFAULT 'low',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'delivered', 'postpartum')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 ANC Visits
CREATE TABLE IF NOT EXISTS maternity_anc_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    visit_date TIMESTAMPTZ NOT NULL,
    gestational_age_weeks INT,
    weight_kg NUMERIC(5,2),
    blood_pressure TEXT,
    fundal_height_cm NUMERIC(5,2),
    fetal_heart_rate INT,
    fetal_movement BOOLEAN,
    hemoglobin NUMERIC(5,2),
    urine_protein TEXT,
    urine_sugar TEXT,
    complaints TEXT,
    examination_findings TEXT,
    advice TEXT,
    next_visit_date DATE,
    doctor_id UUID,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 High-Risk Pregnancy
CREATE TABLE IF NOT EXISTS maternity_high_risk (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    risk_identified_date DATE NOT NULL,
    risk_category TEXT NOT NULL,
    risk_factors JSONB,
    severity TEXT DEFAULT 'moderate',
    management_plan TEXT,
    referral_needed BOOLEAN DEFAULT FALSE,
    referred_to TEXT,
    follow_up_frequency TEXT,
    outcome TEXT,
    doctor_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'delivered')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Labor & Delivery
CREATE TABLE IF NOT EXISTS maternity_labor_delivery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    admission_date TIMESTAMPTZ NOT NULL,
    delivery_date TIMESTAMPTZ,
    gestational_age_at_delivery INT,
    mode_of_delivery TEXT,
    labor_onset TEXT,
    induction BOOLEAN DEFAULT FALSE,
    augmentation BOOLEAN DEFAULT FALSE,
    analgesia TEXT,
    episiotomy BOOLEAN DEFAULT FALSE,
    laceration_degree TEXT,
    blood_loss_ml INT,
    placenta TEXT,
    baby_weight_g INT,
    baby_apgar_1 INT,
    baby_apgar_5 INT,
    baby_gender TEXT,
    baby_outcome TEXT,
    doctor_id UUID,
    midwife_id UUID,
    status TEXT NOT NULL DEFAULT 'in_labor' CHECK (status IN ('in_labor', 'delivered', 'postpartum')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 NICU Admission
CREATE TABLE IF NOT EXISTS maternity_nicu_admission (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    baby_id UUID NOT NULL,
    mother_id UUID NOT NULL,
    admission_date TIMESTAMPTZ NOT NULL,
    gestational_age_weeks INT,
    birth_weight_g INT,
    admission_weight_g INT,
    reason_for_admission TEXT,
    diagnosis JSONB,
    ventilation_support TEXT,
    feeding_method TEXT,
    phototherapy BOOLEAN DEFAULT FALSE,
    iv_access TEXT,
    doctor_id UUID,
    nurse_id UUID,
    discharge_date TIMESTAMPTZ,
    discharge_weight_g INT,
    discharge_status TEXT,
    status TEXT NOT NULL DEFAULT 'admitted' CHECK (status IN ('admitted', 'discharged', 'transferred', 'deceased')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Neonatal Vitals
CREATE TABLE IF NOT EXISTS maternity_neonatal_vitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    baby_id UUID NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL,
    temperature NUMERIC(4,2),
    heart_rate INT,
    respiratory_rate INT,
    blood_pressure TEXT,
    spo2 NUMERIC(5,2),
    weight_g INT,
    blood_glucose NUMERIC(5,2),
    jaundice_level NUMERIC(5,2),
    activity TEXT,
    pulse_oximetry NUMERIC(5,2),
    nurse_id UUID,
    status TEXT NOT NULL DEFAULT 'normal' CHECK (status IN ('normal', 'alert', 'critical')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Lactation Support
CREATE TABLE IF NOT EXISTS maternity_lactation_support (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    mother_id UUID NOT NULL,
    consultation_date TIMESTAMPTZ NOT NULL,
    consultation_type TEXT,
    breastfeeding_challenges TEXT,
    nipple_condition TEXT,
    milk_supply TEXT,
    latch_assessment TEXT,
    positioning TEXT,
    interventions JSONB,
    follow_up_plan TEXT,
    lactation_consultant_id UUID,
    satisfaction_score INT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'ongoing')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Postpartum Care
CREATE TABLE IF NOT EXISTS maternity_postpartum_care (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    delivery_id UUID,
    visit_date TIMESTAMPTZ NOT NULL,
    days_postpartum INT,
    uterine_involution TEXT,
    lochia TEXT,
    perineum TEXT,
    breast_condition TEXT,
    mood_assessment TEXT,
    contraception_counseling TEXT,
    vaccination_given JSONB,
    complications TEXT,
    doctor_id UUID,
    next_visit_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'referred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Newborn Screening
CREATE TABLE IF NOT EXISTS maternity_newborn_screening (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    baby_id UUID NOT NULL,
    screening_date DATE NOT NULL,
    hearing_screen BOOLEAN,
    hearing_result TEXT,
    metabolic_screen BOOLEAN,
    metabolic_result TEXT,
    congenital_heart_screen BOOLEAN,
    congenital_heart_result TEXT,
    hip_dysplasia_screen BOOLEAN,
    hip_dysplasia_result TEXT,
    ophthalmia_neonatorum_prophylaxis BOOLEAN,
    vitamin_k_given BOOLEAN,
    hepatitis_b_vaccine_given BOOLEAN,
    bcg_vaccine_given BOOLEAN,
    remarks TEXT,
    nurse_id UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'referred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Prenatal Diagnostics
CREATE TABLE IF NOT EXISTS maternity_prenatal_diagnostics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    test_date DATE NOT NULL,
    test_type TEXT NOT NULL,
    gestational_age_weeks INT,
    nt_measurement NUMERIC(5,2),
    nuchal_translucency TEXT,
    cvs_result TEXT,
    amniocentesis_result TEXT,
    quadruple_screen_result TEXT,
    nipt_result TEXT,
    anomaly_scan_findings TEXT,
    fetal_echo_findings TEXT,
    doctor_id UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'normal', 'abnormal', 'inconclusive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Maternity Ward
CREATE TABLE IF NOT EXISTS maternity_ward (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ward_name TEXT NOT NULL,
    ward_type TEXT,
    capacity INT NOT NULL DEFAULT 0,
    occupied INT NOT NULL DEFAULT 0,
    floor TEXT,
    wing TEXT,
    head_nurse_id UUID,
    facilities JSONB,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Maternity Pharmacy
CREATE TABLE IF NOT EXISTS maternity_pharmacy (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    drug_name TEXT NOT NULL,
    generic_name TEXT,
    category TEXT,
    dosage_forms JSONB,
    indications TEXT,
    contraindications_pregnancy TEXT,
    fda_category TEXT,
    stock_quantity INT NOT NULL DEFAULT 0,
    reorder_level INT,
    supplier_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discontinued', 'recalled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_maternity_antenatal_tenant ON maternity_antenatal_registration(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_anc_tenant ON maternity_anc_visits(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_high_risk_tenant ON maternity_high_risk(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_labor_tenant ON maternity_labor_delivery(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_nicu_tenant ON maternity_nicu_admission(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_neonatal_tenant ON maternity_neonatal_vitals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_lactation_tenant ON maternity_lactation_support(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_postpartum_tenant ON maternity_postpartum_care(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_screening_tenant ON maternity_newborn_screening(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_prenatal_tenant ON maternity_prenatal_diagnostics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_ward_tenant ON maternity_ward(tenant_id);
CREATE INDEX IF NOT EXISTS idx_maternity_pharmacy_tenant ON maternity_pharmacy(tenant_id);

-- RLS
ALTER TABLE maternity_antenatal_registration ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_antenatal_registration FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_anc_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_anc_visits FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_high_risk ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_high_risk FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_labor_delivery ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_labor_delivery FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_nicu_admission ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_nicu_admission FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_neonatal_vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_neonatal_vitals FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_lactation_support ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_lactation_support FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_postpartum_care ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_postpartum_care FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_newborn_screening ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_newborn_screening FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_prenatal_diagnostics ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_prenatal_diagnostics FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_ward ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_ward FORCE ROW LEVEL SECURITY;
ALTER TABLE maternity_pharmacy ENABLE ROW LEVEL SECURITY;
ALTER TABLE maternity_pharmacy FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON maternity_antenatal_registration USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_anc_visits USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_high_risk USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_labor_delivery USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_nicu_admission USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_neonatal_vitals USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_lactation_support USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_postpartum_care USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_newborn_screening USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_prenatal_diagnostics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_ward USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON maternity_pharmacy USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_maternity_antenatal_updated_at BEFORE UPDATE ON maternity_antenatal_registration FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_anc_updated_at BEFORE UPDATE ON maternity_anc_visits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_high_risk_updated_at BEFORE UPDATE ON maternity_high_risk FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_labor_updated_at BEFORE UPDATE ON maternity_labor_delivery FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_nicu_updated_at BEFORE UPDATE ON maternity_nicu_admission FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_neonatal_updated_at BEFORE UPDATE ON maternity_neonatal_vitals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_lactation_updated_at BEFORE UPDATE ON maternity_lactation_support FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_postpartum_updated_at BEFORE UPDATE ON maternity_postpartum_care FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_screening_updated_at BEFORE UPDATE ON maternity_newborn_screening FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_prenatal_updated_at BEFORE UPDATE ON maternity_prenatal_diagnostics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_ward_updated_at BEFORE UPDATE ON maternity_ward FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_maternity_pharmacy_updated_at BEFORE UPDATE ON maternity_pharmacy FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
