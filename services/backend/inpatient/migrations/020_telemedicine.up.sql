-- v0.21 Telemedicine & Remote Care

-- 01 Tele Consultations
CREATE TABLE IF NOT EXISTS tele_consultations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    doctor_id UUID NOT NULL,
    appointment_id UUID,
    consultation_type TEXT NOT NULL CHECK (consultation_type IN ('video', 'audio', 'chat')),
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled', 'no_show')),
    scheduled_at TIMESTAMPTZ NOT NULL,
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    duration_minutes INT,
    notes TEXT,
    recording_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Tele Prescriptions
CREATE TABLE IF NOT EXISTS tele_prescriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    consultation_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    doctor_id UUID NOT NULL,
    medications JSONB NOT NULL DEFAULT '[]',
    diagnosis TEXT,
    instructions TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'dispensed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Tele Monitoring
CREATE TABLE IF NOT EXISTS tele_monitoring (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    device_id TEXT,
    metric_type TEXT NOT NULL CHECK (metric_type IN ('heart_rate', 'bp', 'spo2', 'temperature', 'glucose', 'weight', 'ecg')),
    metric_value NUMERIC(10,2) NOT NULL,
    unit TEXT NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    alert_threshold_min NUMERIC(10,2),
    alert_threshold_max NUMERIC(10,2),
    is_alert BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Tele SOAP Notes
CREATE TABLE IF NOT EXISTS tele_soap_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    consultation_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    doctor_id UUID NOT NULL,
    subjective TEXT,
    objective TEXT,
    assessment TEXT,
    plan TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Virtual Wards
CREATE TABLE IF NOT EXISTS virtual_wards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    ward_name TEXT NOT NULL,
    admission_date DATE NOT NULL,
    discharge_date DATE,
    care_team JSONB NOT NULL DEFAULT '[]',
    monitoring_plan TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discharged', 'transferred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Tele ICU Sessions
CREATE TABLE IF NOT EXISTS tele_icu_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    bed_id UUID,
    specialist_id UUID NOT NULL,
    session_type TEXT NOT NULL CHECK (session_type IN ('routine', 'emergency', 'rounds')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'ended', 'escalated')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ended_at TIMESTAMPTZ,
    vitals_snapshot JSONB,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Caregiver Connect
CREATE TABLE IF NOT EXISTS caregiver_connect (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    caregiver_name TEXT NOT NULL,
    caregiver_phone TEXT,
    caregiver_email TEXT,
    relationship TEXT,
    access_level TEXT NOT NULL DEFAULT 'view' CHECK (access_level IN ('view', 'update', 'full')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Remote Vitals
CREATE TABLE IF NOT EXISTS remote_vitals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    vital_type TEXT NOT NULL CHECK (vital_type IN ('heart_rate', 'bp_systolic', 'bp_diastolic', 'spo2', 'temperature', 'respiratory_rate', 'weight', 'height', 'bmi')),
    vital_value NUMERIC(10,2) NOT NULL,
    unit TEXT NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    device_id TEXT,
    is_synced BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Digital Referrals
CREATE TABLE IF NOT EXISTS digital_referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    from_doctor_id UUID NOT NULL,
    to_doctor_id UUID,
    to_facility_id UUID,
    referral_type TEXT NOT NULL CHECK (referral_type IN ('internal', 'external', 'emergency')),
    reason TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'routine' CHECK (priority IN ('routine', 'urgent', 'emergency')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Tele Schedules
CREATE TABLE IF NOT EXISTS tele_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    doctor_id UUID NOT NULL,
    day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    slot_duration_minutes INT NOT NULL DEFAULT 15,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Tele Recordings
CREATE TABLE IF NOT EXISTS tele_recordings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    consultation_id UUID NOT NULL,
    recording_url TEXT NOT NULL,
    duration_seconds INT,
    file_size_bytes BIGINT,
    format TEXT NOT NULL DEFAULT 'mp4' CHECK (format IN ('mp4', 'webm', 'wav', 'mp3')),
    storage_provider TEXT DEFAULT 's3',
    retention_until DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Tele Billing
CREATE TABLE IF NOT EXISTS tele_billing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    consultation_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    billing_code TEXT NOT NULL,
    description TEXT,
    amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    total_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
    payment_method TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tele_consultations ON tele_consultations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tele_prescriptions ON tele_prescriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tele_monitoring ON tele_monitoring(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tele_soap_notes ON tele_soap_notes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_virtual_wards ON virtual_wards(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tele_icu_sessions ON tele_icu_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_caregiver_connect ON caregiver_connect(tenant_id);
CREATE INDEX IF NOT EXISTS idx_remote_vitals ON remote_vitals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_digital_referrals ON digital_referrals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tele_schedules ON tele_schedules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tele_recordings ON tele_recordings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tele_billing ON tele_billing(tenant_id);

-- Enable Row Level Security
ALTER TABLE tele_consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tele_prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tele_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE tele_soap_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE virtual_wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE tele_icu_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE caregiver_connect ENABLE ROW LEVEL SECURITY;
ALTER TABLE remote_vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE digital_referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tele_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE tele_recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE tele_billing ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON tele_consultations USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON tele_prescriptions USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON tele_monitoring USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON tele_soap_notes USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON virtual_wards USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON tele_icu_sessions USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON caregiver_connect USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON remote_vitals USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON digital_referrals USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON tele_schedules USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON tele_recordings USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON tele_billing USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tele_consultations_updated_at BEFORE UPDATE ON tele_consultations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tele_prescriptions_updated_at BEFORE UPDATE ON tele_prescriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tele_soap_notes_updated_at BEFORE UPDATE ON tele_soap_notes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_virtual_wards_updated_at BEFORE UPDATE ON virtual_wards FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tele_icu_sessions_updated_at BEFORE UPDATE ON tele_icu_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_caregiver_connect_updated_at BEFORE UPDATE ON caregiver_connect FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_digital_referrals_updated_at BEFORE UPDATE ON digital_referrals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tele_schedules_updated_at BEFORE UPDATE ON tele_schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tele_billing_updated_at BEFORE UPDATE ON tele_billing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
