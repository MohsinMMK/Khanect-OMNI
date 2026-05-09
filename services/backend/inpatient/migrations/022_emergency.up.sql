-- v0.23 Emergency & Trauma

-- 01 ER Triage
CREATE TABLE IF NOT EXISTS er_triage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    triage_level INT NOT NULL CHECK (triage_level BETWEEN 1 AND 5),
    chief_complaint TEXT NOT NULL,
    vitals JSONB,
    nurse_id UUID,
    status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'in_progress', 'admitted', 'discharged', 'transferred')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Trauma Workflows
CREATE TABLE IF NOT EXISTS er_trauma_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    trauma_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('minor', 'moderate', 'severe', 'critical')),
    team_leader_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'deceased')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Mass Casualty
CREATE TABLE IF NOT EXISTS er_mass_casualty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    incident_name TEXT NOT NULL,
    incident_type TEXT NOT NULL,
    location TEXT,
    total_patients INT NOT NULL DEFAULT 0,
    critical_count INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'standby')),
    declared_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Bed Allocation
CREATE TABLE IF NOT EXISTS er_bed_allocation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    bed_number TEXT NOT NULL,
    ward_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'reserved', 'maintenance')),
    current_patient_id UUID,
    allocated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Blood Emergency
CREATE TABLE IF NOT EXISTS er_blood_emergency (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    blood_group TEXT NOT NULL,
    units_required INT NOT NULL DEFAULT 1,
    units_available INT NOT NULL DEFAULT 0,
    urgency TEXT NOT NULL DEFAULT 'routine' CHECK (urgency IN ('routine', 'urgent', 'critical')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'fulfilled', 'cancelled')),
    requested_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Medico-Legal
CREATE TABLE IF NOT EXISTS er_medico_legal (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    case_number TEXT NOT NULL,
    incident_type TEXT NOT NULL,
    police_station TEXT,
    fir_number TEXT,
    examining_doctor_id UUID,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'court')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Ambulance Handoff
CREATE TABLE IF NOT EXISTS er_ambulance_handoff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    ambulance_id TEXT NOT NULL,
    paramedic_name TEXT,
    handoff_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    vital_signs JSONB,
    treatment_given TEXT,
    receiving_nurse_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Patient Tracking
CREATE TABLE IF NOT EXISTS er_patient_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    current_location TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'triage', 'waiting', 'treatment', 'observation', 'discharged', 'admitted')),
    entered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    exited_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Staff Roster
CREATE TABLE IF NOT EXISTS er_staff_roster (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID NOT NULL,
    role TEXT NOT NULL,
    shift_start TIMESTAMPTZ NOT NULL,
    shift_end TIMESTAMPTZ NOT NULL,
    is_on_call BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'off_duty', 'leave')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Equipment
CREATE TABLE IF NOT EXISTS er_equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    equipment_name TEXT NOT NULL,
    equipment_type TEXT NOT NULL,
    serial_number TEXT,
    location TEXT,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'in_use', 'maintenance', 'out_of_order')),
    last_maintenance DATE,
    next_maintenance DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Protocols
CREATE TABLE IF NOT EXISTS er_protocols (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    protocol_name TEXT NOT NULL,
    protocol_type TEXT NOT NULL,
    description TEXT,
    steps JSONB,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Statistics
CREATE TABLE IF NOT EXISTS er_statistics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    period TEXT NOT NULL,
    total_visits INT NOT NULL DEFAULT 0,
    avg_wait_time_minutes INT,
    admission_rate NUMERIC(5,2),
    mortality_rate NUMERIC(5,2),
    ambulance_arrivals INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_er_triage_tenant ON er_triage(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_triage_patient ON er_triage(patient_id);
CREATE INDEX IF NOT EXISTS idx_er_triage_status ON er_triage(status);
CREATE INDEX IF NOT EXISTS idx_er_trauma_tenant ON er_trauma_workflows(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_trauma_patient ON er_trauma_workflows(patient_id);
CREATE INDEX IF NOT EXISTS idx_er_mass_casualty_tenant ON er_mass_casualty(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_mass_casualty_status ON er_mass_casualty(status);
CREATE INDEX IF NOT EXISTS idx_er_bed_tenant ON er_bed_allocation(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_bed_status ON er_bed_allocation(status);
CREATE INDEX IF NOT EXISTS idx_er_blood_tenant ON er_blood_emergency(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_blood_status ON er_blood_emergency(status);
CREATE INDEX IF NOT EXISTS idx_er_medico_legal_tenant ON er_medico_legal(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_medico_legal_case ON er_medico_legal(case_number);
CREATE INDEX IF NOT EXISTS idx_er_handoff_tenant ON er_ambulance_handoff(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_tracking_tenant ON er_patient_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_tracking_patient ON er_patient_tracking(patient_id);
CREATE INDEX IF NOT EXISTS idx_er_roster_tenant ON er_staff_roster(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_equipment_tenant ON er_equipment(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_protocols_tenant ON er_protocols(tenant_id);
CREATE INDEX IF NOT EXISTS idx_er_statistics_tenant ON er_statistics(tenant_id);

-- Enable Row Level Security
ALTER TABLE er_triage ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_trauma_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_mass_casualty ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_bed_allocation ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_blood_emergency ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_medico_legal ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_ambulance_handoff ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_patient_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_staff_roster ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_protocols ENABLE ROW LEVEL SECURITY;
ALTER TABLE er_statistics ENABLE ROW LEVEL SECURITY;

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
CREATE TRIGGER update_er_statistics_updated_at BEFORE UPDATE ON er_statistics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
