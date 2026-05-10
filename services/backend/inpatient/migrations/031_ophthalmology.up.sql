-- v0.32 Ophthalmology & Vision Care

-- 01 Eye Exam
CREATE TABLE IF NOT EXISTS ophthal_eye_exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    exam_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    exam_type TEXT NOT NULL,
    chief_complaint TEXT,
    history_of_present_illness TEXT,
    past_ocular_history TEXT,
    family_history TEXT,
    medications TEXT,
    allergies TEXT,
    visual_acuity_right TEXT,
    visual_acuity_left TEXT,
    intraocular_pressure_right NUMERIC(5,2),
    intraocular_pressure_left NUMERIC(5,2),
    refraction_right TEXT,
    refraction_left TEXT,
    slit_lamp_exam TEXT,
    fundus_exam TEXT,
    diagnosis TEXT,
    plan TEXT,
    examined_by UUID,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Visual Acuity
CREATE TABLE IF NOT EXISTS ophthal_visual_acuity (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    test_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    test_type TEXT NOT NULL,
    right_eye_snellen TEXT,
    left_eye_snellen TEXT,
    right_eye_logmar NUMERIC(3,2),
    left_eye_logmar NUMERIC(3,2),
    right_eye_decimal NUMERIC(4,2),
    left_eye_decimal NUMERIC(4,2),
    pinhole_right TEXT,
    pinhole_left TEXT,
    near_vision_right TEXT,
    near_vision_left TEXT,
    tested_by UUID,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 IOP Monitoring
CREATE TABLE IF NOT EXISTS ophthal_iop_monitoring (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    measurement_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    right_iop NUMERIC(5,2),
    left_iop NUMERIC(5,2),
    method TEXT NOT NULL DEFAULT 'goldmann',
    time_of_day TIME,
    medications TEXT,
    corneal_thickness_right NUMERIC(6,2),
    corneal_thickness_left NUMERIC(6,2),
    notes TEXT,
    recorded_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Cataract Surgery
CREATE TABLE IF NOT EXISTS ophthal_cataract_surgeries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    surgery_date TIMESTAMPTZ NOT NULL,
    eye TEXT NOT NULL CHECK (eye IN ('right', 'left', 'both')),
    surgery_type TEXT NOT NULL,
    iol_type TEXT,
    iol_power NUMERIC(6,2),
    surgeon_id UUID,
    anesthesia_type TEXT,
    complications TEXT,
    post_op_va_right TEXT,
    post_op_va_left TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'post_op')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Retinal Imaging
CREATE TABLE IF NOT EXISTS ophthal_retinal_imaging (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    image_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    image_type TEXT NOT NULL,
    image_url TEXT NOT NULL,
    eye TEXT NOT NULL CHECK (eye IN ('right', 'left', 'both')),
    findings TEXT,
    diagnosis TEXT,
    technician_id UUID,
    radiologist_id UUID,
    report TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'reported')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Optical Dispensing
CREATE TABLE IF NOT EXISTS ophthal_optical_dispensing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    dispense_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    prescription_id UUID,
    frame_type TEXT,
    frame_brand TEXT,
    lens_type TEXT,
    lens_material TEXT,
    coating TEXT,
    right_sph NUMERIC(5,2),
    right_cyl NUMERIC(5,2),
    right_axis INT,
    right_add NUMERIC(5,2),
    left_sph NUMERIC(5,2),
    left_cyl NUMERIC(5,2),
    left_axis INT,
    left_add NUMERIC(5,2),
    pd NUMERIC(4,1),
    total_cost NUMERIC(10,2),
    dispensed_by UUID,
    status TEXT NOT NULL DEFAULT 'ordered' CHECK (status IN ('ordered', 'ready', 'dispensed', 'returned')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Contact Lens Tracking
CREATE TABLE IF NOT EXISTS ophthal_contact_lens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    fitting_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    lens_type TEXT NOT NULL,
    lens_brand TEXT,
    lens_material TEXT,
    wearing_schedule TEXT,
    right_power NUMERIC(5,2),
    right_bc NUMERIC(4,2),
    right_dia NUMERIC(4,2),
    left_power NUMERIC(5,2),
    left_bc NUMERIC(4,2),
    left_dia NUMERIC(4,2),
    replacement_schedule TEXT,
    fit_assessment TEXT,
    over_refraction_right TEXT,
    over_refraction_left TEXT,
    fitted_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discontinued', 'trial')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Glaucoma Monitoring
CREATE TABLE IF NOT EXISTS ophthal_glaucoma_monitoring (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assessment_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    diagnosis TEXT,
    stage TEXT,
    right_cup_disc_ratio NUMERIC(3,2),
    left_cup_disc_ratio NUMERIC(3,2),
    right_rnfl_thickness NUMERIC(6,2),
    left_rnfl_thickness NUMERIC(6,2),
    right_visual_field TEXT,
    left_visual_field TEXT,
    medications JSONB,
    target_iop NUMERIC(5,2),
    compliance TEXT,
    next_followup DATE,
    assessed_by UUID,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Pediatric Eye
CREATE TABLE IF NOT EXISTS ophthal_pediatric_eye (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    visit_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    age_at_visit INT NOT NULL,
    fixation TEXT,
    tracking TEXT,
    accommodation TEXT,
    stereopsis TEXT,
    color_vision TEXT,
    ocular_alignment TEXT,
    cycloplegic_refraction_right TEXT,
    cycloplegic_refraction_left TEXT,
    amblyopia_present BOOLEAN DEFAULT FALSE,
    amblyopia_treatment TEXT,
    patch_hours INT,
    glasses_prescribed BOOLEAN DEFAULT FALSE,
    follow_up DATE,
    examined_by UUID,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Cornea Clinic
CREATE TABLE IF NOT EXISTS ophthal_cornea_clinic (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    visit_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    chief_complaint TEXT,
    right_cornea TEXT,
    left_cornea TEXT,
    topography_right TEXT,
    topography_left TEXT,
    pachymetry_right NUMERIC(6,2),
    pachymetry_left NUMERIC(6,2),
    endothelial_count_right NUMERIC(8,0),
    endothelial_count_left NUMERIC(8,0),
    diagnosis TEXT,
    treatment_plan TEXT,
    surgical_plan TEXT,
    follow_up DATE,
    examined_by UUID,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Low Vision
CREATE TABLE IF NOT EXISTS ophthal_low_vision (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    assessment_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    visual_acuity_right TEXT,
    visual_acuity_left TEXT,
    visual_field_right TEXT,
    visual_field_left TEXT,
    contrast_sensitivity TEXT,
    glare_disability TEXT,
    recommended_aids JSONB,
    training_provided BOOLEAN DEFAULT FALSE,
    training_sessions INT DEFAULT 0,
    functional_goals TEXT,
    outcomes TEXT,
    assessed_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'on_hold')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Oculoplasty
CREATE TABLE IF NOT EXISTS ophthal_oculoplasty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    procedure_date TIMESTAMPTZ,
    procedure_type TEXT NOT NULL,
    eye TEXT NOT NULL CHECK (eye IN ('right', 'left', 'both')),
    surgeon_id UUID,
    anesthesia_type TEXT,
    pre_op_diagnosis TEXT,
    post_op_diagnosis TEXT,
    complications TEXT,
    post_op_instructions TEXT,
    follow_up DATE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'post_op')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ophthal_eye_exams ON ophthal_eye_exams(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_visual_acuity ON ophthal_visual_acuity(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_iop ON ophthal_iop_monitoring(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_cataract ON ophthal_cataract_surgeries(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_retinal ON ophthal_retinal_imaging(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_optical ON ophthal_optical_dispensing(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_contact ON ophthal_contact_lens(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_glaucoma ON ophthal_glaucoma_monitoring(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_pediatric ON ophthal_pediatric_eye(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_cornea ON ophthal_cornea_clinic(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_low_vision ON ophthal_low_vision(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ophthal_oculoplasty ON ophthal_oculoplasty(tenant_id);

-- RLS
ALTER TABLE ophthal_eye_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_eye_exams FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_visual_acuity ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_visual_acuity FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_iop_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_iop_monitoring FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_cataract_surgeries ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_cataract_surgeries FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_retinal_imaging ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_retinal_imaging FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_optical_dispensing ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_optical_dispensing FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_contact_lens ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_contact_lens FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_glaucoma_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_glaucoma_monitoring FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_pediatric_eye ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_pediatric_eye FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_cornea_clinic ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_cornea_clinic FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_low_vision ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_low_vision FORCE ROW LEVEL SECURITY;
ALTER TABLE ophthal_oculoplasty ENABLE ROW LEVEL SECURITY;
ALTER TABLE ophthal_oculoplasty FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON ophthal_eye_exams USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_visual_acuity USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_iop_monitoring USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_cataract_surgeries USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_retinal_imaging USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_optical_dispensing USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_contact_lens USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_glaucoma_monitoring USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_pediatric_eye USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_cornea_clinic USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_low_vision USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ophthal_oculoplasty USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- updated_at triggers (Encore creates function; we just add triggers)
CREATE TRIGGER update_ophthal_eye_exams_updated_at BEFORE UPDATE ON ophthal_eye_exams FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_visual_acuity_updated_at BEFORE UPDATE ON ophthal_visual_acuity FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_iop_updated_at BEFORE UPDATE ON ophthal_iop_monitoring FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_cataract_updated_at BEFORE UPDATE ON ophthal_cataract_surgeries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_retinal_updated_at BEFORE UPDATE ON ophthal_retinal_imaging FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_optical_updated_at BEFORE UPDATE ON ophthal_optical_dispensing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_contact_updated_at BEFORE UPDATE ON ophthal_contact_lens FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_glaucoma_updated_at BEFORE UPDATE ON ophthal_glaucoma_monitoring FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_pediatric_updated_at BEFORE UPDATE ON ophthal_pediatric_eye FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_cornea_updated_at BEFORE UPDATE ON ophthal_cornea_clinic FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_low_vision_updated_at BEFORE UPDATE ON ophthal_low_vision FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ophthal_oculoplasty_updated_at BEFORE UPDATE ON ophthal_oculoplasty FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
