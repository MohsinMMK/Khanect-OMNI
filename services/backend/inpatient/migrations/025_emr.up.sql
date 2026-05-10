-- v0.26 Medical Records Deep (EMR)

-- 01 Problem Lists
CREATE TABLE IF NOT EXISTS emr_problem_lists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    problem_description TEXT NOT NULL,
    icd_code TEXT,
    onset_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'chronic', 'inactive')),
    severity TEXT CHECK (severity IN ('mild', 'moderate', 'severe')),
    recorded_by UUID,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Allergy Alerts
CREATE TABLE IF NOT EXISTS emr_allergy_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    allergen TEXT NOT NULL,
    allergen_type TEXT CHECK (allergen_type IN ('medication', 'food', 'environmental', 'latex', 'other')),
    reaction_description TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'life_threatening')),
    onset_date DATE,
    verified_by UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'unverified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Medication History
CREATE TABLE IF NOT EXISTS emr_medication_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    medication_name TEXT NOT NULL,
    generic_name TEXT,
    dosage TEXT,
    route TEXT CHECK (route IN ('oral', 'iv', 'im', 'sc', 'topical', 'inhalation', 'rectal', 'other')),
    frequency TEXT,
    prescribed_by UUID,
    prescribed_date DATE,
    start_date DATE,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discontinued', 'completed', 'on_hold')),
    indication TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Immunization Records
CREATE TABLE IF NOT EXISTS emr_immunization_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    vaccine_name TEXT NOT NULL,
    vaccine_code TEXT,
    dose_number INT,
    administration_date DATE NOT NULL,
    administering_provider UUID,
    lot_number TEXT,
    expiration_date DATE,
    site TEXT,
    route TEXT,
    reaction TEXT,
    next_due_date DATE,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'contraindicated', 'refused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Clinical Notes Templates
CREATE TABLE IF NOT EXISTS emr_clinical_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    encounter_id UUID,
    note_type TEXT NOT NULL CHECK (note_type IN ('progress_note', 'consultation', 'procedure_note', 'discharge_summary', 'operative_note', 'nursing_note', 'other')),
    chief_complaint TEXT,
    history_of_present_illness TEXT,
    assessment TEXT,
    plan TEXT,
    subjective TEXT,
    objective TEXT,
    author_id UUID NOT NULL,
    cosigner_id UUID,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'signed', 'amended')),
    signed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Digital Signatures
CREATE TABLE IF NOT EXISTS emr_digital_signatures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    document_id UUID NOT NULL,
    document_type TEXT NOT NULL,
    signer_id UUID NOT NULL,
    signature_hash TEXT NOT NULL,
    signed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    validity_status TEXT NOT NULL DEFAULT 'valid' CHECK (validity_status IN ('valid', 'revoked', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Encounter Summaries
CREATE TABLE IF NOT EXISTS emr_encounter_summaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    encounter_id UUID NOT NULL,
    encounter_type TEXT NOT NULL CHECK (encounter_type IN ('outpatient', 'inpatient', 'emergency', 'telemedicine', 'home_care')),
    encounter_date TIMESTAMPTZ NOT NULL,
    provider_id UUID,
    department TEXT,
    chief_complaint TEXT,
    diagnosis TEXT,
    procedures TEXT,
    medications TEXT,
    follow_up_instructions TEXT,
    discharge_disposition TEXT,
    summary_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Care Transitions
CREATE TABLE IF NOT EXISTS emr_care_transitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    from_location TEXT NOT NULL,
    to_location TEXT NOT NULL,
    transition_type TEXT NOT NULL CHECK (transition_type IN ('admission', 'transfer', 'discharge', 'referral', 'escalation')),
    transition_date TIMESTAMPTZ NOT NULL,
    handoff_provider_id UUID,
    receiving_provider_id UUID,
    handoff_notes TEXT,
    critical_items TEXT,
    medications_reconciled BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Document Versioning
CREATE TABLE IF NOT EXISTS emr_document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    document_id UUID NOT NULL,
    document_type TEXT NOT NULL,
    version_number INT NOT NULL,
    content TEXT,
    content_hash TEXT,
    changes_summary TEXT,
    changed_by UUID,
    change_reason TEXT,
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Audit Trails
CREATE TABLE IF NOT EXISTS emr_audit_trails (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    record_id UUID NOT NULL,
    record_type TEXT NOT NULL,
    action TEXT NOT NULL CHECK (action IN ('create', 'read', 'update', 'delete', 'export', 'print')),
    performed_by UUID,
    performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT,
    old_values JSONB,
    new_values JSONB,
    access_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Data Exports
CREATE TABLE IF NOT EXISTS emr_data_exports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    export_type TEXT NOT NULL CHECK (export_type IN ('full_record', 'summary', 'specific_sections', 'continuity_of_care')),
    export_format TEXT NOT NULL CHECK (export_format IN ('pdf', 'json', 'xml', 'hl7_fhir')),
    sections TEXT[],
    requested_by UUID,
    request_reason TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    file_url TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Patient Portals
CREATE TABLE IF NOT EXISTS emr_patient_portals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    portal_access_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    access_level TEXT NOT NULL DEFAULT 'standard' CHECK (access_level IN ('standard', 'limited', 'full', 'restricted')),
    last_login TIMESTAMPTZ,
    preferred_language TEXT DEFAULT 'en',
    communication_preferences JSONB,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    emergency_contact_relationship TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deactivated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_emr_problems_patient ON emr_problem_lists(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_emr_allergies_patient ON emr_allergy_alerts(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_emr_medications_patient ON emr_medication_history(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_emr_immunizations_patient ON emr_immunization_records(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_emr_notes_patient ON emr_clinical_notes(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_emr_signatures_document ON emr_digital_signatures(tenant_id, document_id);
CREATE INDEX IF NOT EXISTS idx_emr_encounters_patient ON emr_encounter_summaries(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_emr_transitions_patient ON emr_care_transitions(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_emr_versions_document ON emr_document_versions(tenant_id, document_id);
CREATE INDEX IF NOT EXISTS idx_emr_audit_record ON emr_audit_trails(tenant_id, record_id);
CREATE INDEX IF NOT EXISTS idx_emr_exports_patient ON emr_data_exports(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_emr_portals_patient ON emr_patient_portals(tenant_id, patient_id);

-- Enable Row Level Security
ALTER TABLE emr_problem_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_problem_lists FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_allergy_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_allergy_alerts FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_medication_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_medication_history FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_immunization_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_immunization_records FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_clinical_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_clinical_notes FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_digital_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_digital_signatures FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_encounter_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_encounter_summaries FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_care_transitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_care_transitions FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_document_versions FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_audit_trails ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_audit_trails FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_data_exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_data_exports FORCE ROW LEVEL SECURITY;
ALTER TABLE emr_patient_portals ENABLE ROW LEVEL SECURITY;
ALTER TABLE emr_patient_portals FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON emr_problem_lists USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_allergy_alerts USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_medication_history USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_immunization_records USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_clinical_notes USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_digital_signatures USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_encounter_summaries USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_care_transitions USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_document_versions USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_audit_trails USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_data_exports USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON emr_patient_portals USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_emr_problem_lists_updated_at BEFORE UPDATE ON emr_problem_lists FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_emr_allergy_alerts_updated_at BEFORE UPDATE ON emr_allergy_alerts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_emr_medication_history_updated_at BEFORE UPDATE ON emr_medication_history FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_emr_immunization_records_updated_at BEFORE UPDATE ON emr_immunization_records FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_emr_clinical_notes_updated_at BEFORE UPDATE ON emr_clinical_notes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_emr_encounter_summaries_updated_at BEFORE UPDATE ON emr_encounter_summaries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_emr_care_transitions_updated_at BEFORE UPDATE ON emr_care_transitions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_emr_data_exports_updated_at BEFORE UPDATE ON emr_data_exports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_emr_patient_portals_updated_at BEFORE UPDATE ON emr_patient_portals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
