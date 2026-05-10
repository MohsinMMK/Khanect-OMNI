-- v0.31 Dental & Specialty Clinics

-- 01 Dental Charting
CREATE TABLE IF NOT EXISTS dental_charting (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    tooth_number INT NOT NULL CHECK (tooth_number BETWEEN 1 AND 32),
    surface TEXT CHECK (surface IN ('occlusal', 'buccal', 'lingual', 'mesial', 'distal', 'incisal')),
    condition TEXT NOT NULL CHECK (condition IN ('healthy', 'decayed', 'filled', 'missing', 'crowned', 'root_canal', 'implant', 'fractured')),
    notes TEXT,
    charted_by UUID,
    charted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Dental Treatment Plans
CREATE TABLE IF NOT EXISTS dental_treatment_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    plan_name TEXT NOT NULL,
    diagnosis TEXT NOT NULL,
    proposed_treatments JSONB NOT NULL DEFAULT '[]',
    estimated_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'in_progress', 'completed', 'cancelled')),
    approved_by UUID,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Orthodontic Tracking
CREATE TABLE IF NOT EXISTS dental_orthodontic_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    treatment_type TEXT NOT NULL CHECK (treatment_type IN ('braces', 'aligners', 'retainers', 'expander', 'headgear')),
    start_date DATE NOT NULL,
    estimated_end_date DATE,
    actual_end_date DATE,
    progress_notes TEXT,
    adjustment_count INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'discontinued')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Oral Surgery
CREATE TABLE IF NOT EXISTS dental_oral_surgery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    procedure_type TEXT NOT NULL CHECK (procedure_type IN ('extraction', 'implant_placement', 'bone_graft', 'sinus_lift', 'biopsy', 'jaw_surgery')),
    tooth_number INT,
    surgeon_id UUID,
    surgery_date TIMESTAMPTZ NOT NULL,
    anesthesia_type TEXT CHECK (anesthesia_type IN ('local', 'sedation', 'general')),
    complications TEXT,
    post_op_instructions TEXT,
    follow_up_required BOOLEAN NOT NULL DEFAULT TRUE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Endodontics
CREATE TABLE IF NOT EXISTS dental_endodontics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    tooth_number INT NOT NULL,
    procedure_type TEXT NOT NULL CHECK (procedure_type IN ('root_canal', 're_treatment', 'apicoectomy', 'pulpotomy')),
    canals_treated INT,
    filling_material TEXT,
    dentist_id UUID,
    procedure_date TIMESTAMPTZ NOT NULL,
    outcome TEXT CHECK (outcome IN ('successful', 'pending_review', 'failed')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Prosthodontics
CREATE TABLE IF NOT EXISTS dental_prosthodontics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    restoration_type TEXT NOT NULL CHECK (restoration_type IN ('crown', 'bridge', 'denture', 'veneer', 'inlay', 'onlay')),
    tooth_numbers INT[],
    material TEXT CHECK (material IN ('porcelain', 'zirconia', 'metal', 'composite', 'acrylic')),
    lab_order_id TEXT,
    shade TEXT,
    dentist_id UUID,
    insertion_date DATE,
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'prepared', 'impression_taken', 'lab_sent', 'trial', 'inserted', 'adjusted')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Dental Imaging
CREATE TABLE IF NOT EXISTS dental_imaging (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    image_type TEXT NOT NULL CHECK (image_type IN ('opg', 'iopa', 'cbct', 'cephalometric', 'bitewing', 'occlusal')),
    image_url TEXT NOT NULL,
    tooth_numbers INT[],
    findings TEXT,
    radiologist_id UUID,
    image_date TIMESTAMPTZ NOT NULL,
    radiation_dose_msv NUMERIC(6,3),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Periodontics
CREATE TABLE IF NOT EXISTS dental_periodontics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    diagnosis TEXT NOT NULL CHECK (diagnosis IN ('gingivitis', 'mild_periodontitis', 'moderate_periodontitis', 'severe_periodontitis')),
    pocket_depths JSONB,
    bleeding_on_probing BOOLEAN DEFAULT FALSE,
    mobility_grades JSONB,
    recession_mm NUMERIC(4,1),
    treatment_plan TEXT,
    dentist_id UUID,
    assessment_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Pediatric Dentistry
CREATE TABLE IF NOT EXISTS dental_pediatric (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    age_at_visit INT NOT NULL,
    primary_teeth_present INT,
    permanent_teeth_present INT,
    caries_risk TEXT CHECK (caries_risk IN ('low', 'moderate', 'high')),
    fluoride_applied BOOLEAN DEFAULT FALSE,
    sealants_applied BOOLEAN DEFAULT FALSE,
    behavioral_notes TEXT,
    dentist_id UUID,
    visit_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Dental Implants
CREATE TABLE IF NOT EXISTS dental_implants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    implant_brand TEXT,
    implant_size TEXT,
    placement_site TEXT NOT NULL,
    surgeon_id UUID,
    placement_date TIMESTAMPTZ NOT NULL,
    loading_date TIMESTAMPTZ,
    bone_quality TEXT CHECK (bone_quality IN ('type_1', 'type_2', 'type_3', 'type_4')),
    stability_value NUMERIC(4,1),
    status TEXT NOT NULL DEFAULT 'placed' CHECK (status IN ('placed', 'integrated', 'restored', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Oral Pathology
CREATE TABLE IF NOT EXISTS dental_oral_pathology (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    lesion_location TEXT NOT NULL,
    lesion_description TEXT NOT NULL,
    lesion_type TEXT CHECK (lesion_type IN ('ulcer', 'white_patch', 'red_patch', 'swelling', 'pigmentation', 'vesicle')),
    biopsy_taken BOOLEAN DEFAULT FALSE,
    biopsy_date DATE,
    histopath_diagnosis TEXT,
    pathologist_id UUID,
    dentist_id UUID,
    examination_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Dental Lab Orders
CREATE TABLE IF NOT EXISTS dental_lab_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    lab_name TEXT NOT NULL,
    order_type TEXT NOT NULL CHECK (order_type IN ('crown', 'bridge', 'denture', 'splint', 'aligner', 'model')),
    work_description TEXT NOT NULL,
    due_date DATE,
    received_date DATE,
    quality_check_passed BOOLEAN,
    cost NUMERIC(10,2),
    status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'in_progress', 'ready', 'delivered', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_dental_charting_patient ON dental_charting(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_dental_treatment_plans ON dental_treatment_plans(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_orthodontic ON dental_orthodontic_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_oral_surgery ON dental_oral_surgery(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_endodontics ON dental_endodontics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_prosthodontics ON dental_prosthodontics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_imaging ON dental_imaging(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_periodontics ON dental_periodontics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_pediatric ON dental_pediatric(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_implants ON dental_implants(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_pathology ON dental_oral_pathology(tenant_id);
CREATE INDEX IF NOT EXISTS idx_dental_lab_orders ON dental_lab_orders(tenant_id);

-- Enable Row Level Security
ALTER TABLE dental_charting ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_charting FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_treatment_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_treatment_plans FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_orthodontic_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_orthodontic_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_oral_surgery ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_oral_surgery FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_endodontics ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_endodontics FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_prosthodontics ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_prosthodontics FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_imaging ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_imaging FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_periodontics ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_periodontics FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_pediatric ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_pediatric FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_implants ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_implants FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_oral_pathology ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_oral_pathology FORCE ROW LEVEL SECURITY;
ALTER TABLE dental_lab_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE dental_lab_orders FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON dental_charting USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_treatment_plans USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_orthodontic_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_oral_surgery USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_endodontics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_prosthodontics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_imaging USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_periodontics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_pediatric USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_implants USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_oral_pathology USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON dental_lab_orders USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_dental_charting_updated_at BEFORE UPDATE ON dental_charting FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_treatment_plans_updated_at BEFORE UPDATE ON dental_treatment_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_orthodontic_updated_at BEFORE UPDATE ON dental_orthodontic_tracking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_oral_surgery_updated_at BEFORE UPDATE ON dental_oral_surgery FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_endodontics_updated_at BEFORE UPDATE ON dental_endodontics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_prosthodontics_updated_at BEFORE UPDATE ON dental_prosthodontics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_imaging_updated_at BEFORE UPDATE ON dental_imaging FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_periodontics_updated_at BEFORE UPDATE ON dental_periodontics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_pediatric_updated_at BEFORE UPDATE ON dental_pediatric FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_implants_updated_at BEFORE UPDATE ON dental_implants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_pathology_updated_at BEFORE UPDATE ON dental_oral_pathology FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dental_lab_orders_updated_at BEFORE UPDATE ON dental_lab_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
