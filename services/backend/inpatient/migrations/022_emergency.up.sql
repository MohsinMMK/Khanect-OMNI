-- v0.23 Emergency & Trauma

-- 01 ER Triage
CREATE TABLE IF NOT EXISTS er_triage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    triage_level INT NOT NULL CHECK (triage_level BETWEEN 1 AND 5),
    chief_complaint TEXT,
    vitals JSONB,
    assigned_doctor_id UUID,
    triage_time TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'in_treatment', 'admitted', 'discharged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 ER Trauma Workflows
CREATE TABLE IF NOT EXISTS er_trauma_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    trauma_type TEXT,
    mechanism TEXT,
    injury_severity_score INT,
    primary_survey JSONB,
    secondary_survey JSONB,
    interventions TEXT[],
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'stable', 'transferred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 ER Mass Casualty
CREATE TABLE IF NOT EXISTS er_mass_casualty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    incident_name TEXT NOT NULL,
    incident_type TEXT,
    location TEXT,
    casualties_expected INT,
    casualties_arrived INT,
    triage_distribution JSONB,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 ER Bed Allocation
CREATE TABLE IF NOT EXISTS er_bed_allocation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    bed_number TEXT NOT NULL,
    bed_type TEXT CHECK (bed_type IN ('general', 'icu', 'trauma', 'isolation')),
    patient_id UUID,
    assigned_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'reserved', 'maintenance')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 ER Blood Emergency
CREATE TABLE IF NOT EXISTS er_blood_emergency (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    blood_group TEXT,
    units_required INT,
    units_available INT,
    urgency TEXT CHECK (urgency IN ('routine', 'urgent', 'critical')),
    request_time TIMESTAMPTZ,
    fulfilled_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'fulfilled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 ER Medico Legal
CREATE TABLE IF NOT EXISTS er_medico_legal (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    case_number TEXT,
    incident_date TIMESTAMPTZ,
    police_station TEXT,
    fir_number TEXT,
    examining_doctor UUID,
    findings TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'court')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 ER Ambulance Handoff
CREATE TABLE IF NOT EXISTS er_ambulance_handoff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    ambulance_id TEXT,
    paramedic_name TEXT,
    handoff_time TIMESTAMPTZ,
    chief_complaint TEXT,
    initial_vitals JSONB,
    receiving_doctor UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 ER Patient Tracking
CREATE TABLE IF NOT EXISTS er_patient_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    current_location TEXT,
    stage TEXT CHECK (stage IN ('triage', 'treatment', 'imaging', 'lab', 'admission', 'discharge')),
    entered_at TIMESTAMPTZ,
    expected_duration INT,
    actual_duration INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 ER Staff Roster
CREATE TABLE IF NOT EXISTS er_staff_roster (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID NOT NULL,
    role TEXT CHECK (role IN ('doctor', 'nurse', 'paramedic', 'technician')),
    shift_start TIMESTAMPTZ,
    shift_end TIMESTAMPTZ,
    is_on_duty BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 ER Equipment
CREATE TABLE IF NOT EXISTS er_equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    equipment_name TEXT NOT NULL,
    equipment_type TEXT,
    serial_number TEXT,
    location TEXT,
    last_maintenance DATE,
    next_maintenance DATE,
    status TEXT NOT NULL DEFAULT 'operational' CHECK (status IN ('operational', 'in_use', 'maintenance', 'faulty')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 ER Protocols
CREATE TABLE IF NOT EXISTS er_protocols (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    protocol_name TEXT NOT NULL,
    protocol_type TEXT,
    steps TEXT[],
    applicable_conditions TEXT[],
    last_reviewed DATE,
    next_review DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'under_review', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 ER Statistics
CREATE TABLE IF NOT EXISTS er_statistics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    stat_period TEXT NOT NULL,
    total_visits INT,
    avg_wait_time INT,
    admission_rate NUMERIC(5,2),
    mortality_rate NUMERIC(5,2),
    peak_hour INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_er_triage ON er_triage(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_triage_status ON er_triage(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_er_trauma_workflows ON er_trauma_workflows(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_trauma_workflows_status ON er_trauma_workflows(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_er_mass_casualty ON er_mass_casualty(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_mass_casualty_status ON er_mass_casualty(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_er_bed_allocation ON er_bed_allocation(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_bed_allocation_status ON er_bed_allocation(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_er_blood_emergency ON er_blood_emergency(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_blood_emergency_status ON er_blood_emergency(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_er_medico_legal ON er_medico_legal(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_medico_legal_status ON er_medico_legal(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_er_ambulance_handoff ON er_ambulance_handoff(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_ambulance_handoff_status ON er_ambulance_handoff(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_er_patient_tracking ON er_patient_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_staff_roster ON er_staff_roster(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_equipment ON er_equipment(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_equipment_status ON er_equipment(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_er_protocols ON er_protocols(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_protocols_status ON er_protocols(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_er_statistics ON er_statistics(tenant_id);

-- Enable Row Level Security
ALTER TABLE er_triage ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_triage FORCE ROW LEVEL SECURITY;
ALTER TABLE er_trauma_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_trauma_workflows FORCE ROW LEVEL SECURITY;
ALTER TABLE er_mass_casualty ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_mass_casualty FORCE ROW LEVEL SECURITY;
ALTER TABLE er_bed_allocation ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_bed_allocation FORCE ROW LEVEL SECURITY;
ALTER TABLE er_blood_emergency ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_blood_emergency FORCE ROW LEVEL SECURITY;
ALTER TABLE er_medico_legal ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_medico_legal FORCE ROW LEVEL SECURITY;
ALTER TABLE er_ambulance_handoff ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_ambulance_handoff FORCE ROW LEVEL SECURITY;
ALTER TABLE er_patient_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_patient_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE er_staff_roster ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_staff_roster FORCE ROW LEVEL SECURITY;
ALTER TABLE er_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_equipment FORCE ROW LEVEL SECURITY;
ALTER TABLE er_protocols ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_protocols FORCE ROW LEVEL SECURITY;
ALTER TABLE er_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_statistics FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON er_triage USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_trauma_workflows USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_mass_casualty USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_bed_allocation USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_blood_emergency USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_medico_legal USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_ambulance_handoff USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_patient_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_staff_roster USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_equipment USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_protocols USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON er_statistics USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_er_triage_updated_at BEFORE UPDATE ON er_triage FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_trauma_workflows_updated_at BEFORE UPDATE ON er_trauma_workflows FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_mass_casualty_updated_at BEFORE UPDATE ON er_mass_casualty FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_bed_allocation_updated_at BEFORE UPDATE ON er_bed_allocation FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_blood_emergency_updated_at BEFORE UPDATE ON er_blood_emergency FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_medico_legal_updated_at BEFORE UPDATE ON er_medico_legal FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_ambulance_handoff_updated_at BEFORE UPDATE ON er_ambulance_handoff FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_patient_tracking_updated_at BEFORE UPDATE ON er_patient_tracking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_staff_roster_updated_at BEFORE UPDATE ON er_staff_roster FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_equipment_updated_at BEFORE UPDATE ON er_equipment FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_er_protocols_updated_at BEFORE UPDATE ON er_protocols FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
