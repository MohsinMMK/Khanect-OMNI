-- v0.10 Super-Phase B: Clinical Workflows (Phases 04-12)

-- 04 Clinical Decision Support
CREATE TABLE IF NOT EXISTS drug_alert_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    drug_name TEXT NOT NULL,
    alert_type TEXT NOT NULL CHECK (alert_type IN ('interaction', 'allergy', 'contraindication', 'dosage')),
    condition_json JSONB NOT NULL,
    severity TEXT NOT NULL DEFAULT 'warning' CHECK (severity IN ('info', 'warning', 'critical')),
    message TEXT NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinical_protocols (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    name TEXT NOT NULL,
    specialty TEXT,
    steps JSONB NOT NULL,
    version INT NOT NULL DEFAULT 1,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Care Plans
CREATE TABLE IF NOT EXISTS care_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'completed', 'cancelled')),
    start_date DATE,
    end_date DATE,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS care_plan_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    care_plan_id UUID NOT NULL REFERENCES care_plans(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    target_date DATE,
    completed_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'achieved', 'missed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Nursing Documentation
CREATE TABLE IF NOT EXISTS nursing_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    admission_id UUID,
    note_type TEXT NOT NULL CHECK (note_type IN ('assessment', 'intervention', 'evaluation', 'handover')),
    body TEXT NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    recorded_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS medication_admin_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    medication_id UUID NOT NULL,
    scheduled_at TIMESTAMPTZ NOT NULL,
    administered_at TIMESTAMPTZ,
    administered_by UUID,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'administered', 'missed', 'refused', 'held')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS intake_output_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    record_type TEXT NOT NULL CHECK (record_type IN ('intake', 'output')),
    category TEXT NOT NULL,
    amount_ml INT NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    recorded_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Pathology Workflow
CREATE TABLE IF NOT EXISTS lab_samples (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    order_id UUID,
    sample_type TEXT NOT NULL,
    barcode TEXT UNIQUE,
    collected_at TIMESTAMPTZ,
    collected_by UUID,
    status TEXT NOT NULL DEFAULT 'collected' CHECK (status IN ('ordered', 'collected', 'in_transit', 'received', 'processing', 'completed', 'rejected')),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lab_qc_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    sample_id UUID NOT NULL REFERENCES lab_samples(id) ON DELETE CASCADE,
    qc_parameter TEXT NOT NULL,
    observed_value NUMERIC,
    expected_range TEXT,
    passed BOOLEAN NOT NULL DEFAULT false,
    tested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    tested_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Radiology Workflow
CREATE TABLE IF NOT EXISTS radiology_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    study_type TEXT NOT NULL,
    body_part TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'routine' CHECK (priority IN ('routine', 'urgent', 'stat')),
    indication TEXT,
    status TEXT NOT NULL DEFAULT 'ordered' CHECK (status IN ('ordered', 'scheduled', 'in_progress', 'completed', 'cancelled')),
    scheduled_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS imaging_studies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    order_id UUID NOT NULL REFERENCES radiology_orders(id) ON DELETE CASCADE,
    accession_number TEXT UNIQUE,
    modality TEXT NOT NULL,
    study_description TEXT,
    performed_at TIMESTAMPTZ,
    performed_by UUID,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'reported')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Blood Bank
CREATE TABLE IF NOT EXISTS blood_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    component_type TEXT NOT NULL CHECK (component_type IN ('whole_blood', 'prbc', 'ffp', 'platelets', 'cryoprecipitate')),
    units_available INT NOT NULL DEFAULT 0,
    expiry_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'expired', 'discarded')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cross_match_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    blood_group TEXT NOT NULL,
    component_type TEXT NOT NULL,
    units_required INT NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'compatible', 'incompatible', 'issued')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transfusion_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    cross_match_id UUID NOT NULL REFERENCES cross_match_requests(id) ON DELETE CASCADE,
    unit_id UUID,
    started_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    vital_signs JSONB,
    reaction_observed BOOLEAN NOT NULL DEFAULT false,
    reaction_details TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Dietary Management
CREATE TABLE IF NOT EXISTS diet_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    diet_type TEXT NOT NULL,
    texture TEXT,
    allergies TEXT[],
    restrictions TEXT[],
    calories_per_day INT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_hold', 'discontinued')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Physiotherapy
CREATE TABLE IF NOT EXISTS physio_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    session_type TEXT NOT NULL,
    goals TEXT[],
    exercises JSONB,
    duration_minutes INT,
    pain_score_before INT CHECK (pain_score_before BETWEEN 0 AND 10),
    pain_score_after INT CHECK (pain_score_after BETWEEN 0 AND 10),
    notes TEXT,
    session_date DATE NOT NULL,
    therapist_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Clinical Alerts v2
CREATE TABLE IF NOT EXISTS alert_escalation_chains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    alert_type TEXT NOT NULL,
    level INT NOT NULL DEFAULT 1,
    notify_role TEXT NOT NULL,
    notify_after_minutes INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alert_snooze_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    alert_type TEXT NOT NULL,
    max_snooze_count INT NOT NULL DEFAULT 1,
    snooze_duration_minutes INT NOT NULL DEFAULT 15,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_drug_alert_rules_tenant ON drug_alert_rules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_care_plans_patient ON care_plans(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_care_plan_milestones_plan ON care_plan_milestones(care_plan_id);
CREATE INDEX IF NOT EXISTS idx_nursing_notes_patient ON nursing_notes(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_mar_patient ON medication_admin_records(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_intake_output_patient ON intake_output_records(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_lab_samples_patient ON lab_samples(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_radiology_orders_patient ON radiology_orders(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_blood_inventory_group ON blood_inventory(tenant_id, blood_group, component_type);
CREATE INDEX IF NOT EXISTS idx_cross_match_patient ON cross_match_requests(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_transfusion_patient ON transfusion_logs(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_diet_orders_patient ON diet_orders(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_physio_sessions_patient ON physio_sessions(tenant_id, patient_id);
