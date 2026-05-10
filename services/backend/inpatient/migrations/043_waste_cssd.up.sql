-- v0.44 Waste Management & CSSD

-- 01 Bio-waste Tracking
CREATE TABLE IF NOT EXISTS waste_bio_waste (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    waste_category TEXT NOT NULL,
    waste_type TEXT NOT NULL,
    quantity_kg NUMERIC(10,2),
    generating_department TEXT,
    room_number TEXT,
    collection_time TIMESTAMPTZ,
    collected_by TEXT,
    segregation_correct BOOLEAN,
    color_code TEXT,
    disposal_method TEXT,
    manifest_number TEXT,
    disposal_vendor TEXT,
    disposal_date TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'collected' CHECK (status IN ('collected', 'in_transit', 'disposed', 'verified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 CSSD Workflow
CREATE TABLE IF NOT EXISTS waste_cssd_workflow (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    instrument_set TEXT NOT NULL,
    batch_number TEXT NOT NULL,
    received_from TEXT,
    received_by UUID,
    received_time TIMESTAMPTZ,
    cleaning_start TIMESTAMPTZ,
    cleaning_end TIMESTAMPTZ,
    sterilization_start TIMESTAMPTZ,
    sterilization_end TIMESTAMPTZ,
    sterilization_method TEXT,
    cycle_number TEXT,
    biological_indicator_passed BOOLEAN,
    chemical_indicator_passed BOOLEAN,
    dispatched_to TEXT,
    dispatch_time TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'cleaning', 'sterilizing', 'quality_check', 'ready', 'dispatched')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Sterilization Tracking
CREATE TABLE IF NOT EXISTS waste_sterilization (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    autoclave_id TEXT NOT NULL,
    cycle_number TEXT NOT NULL,
    sterilization_method TEXT NOT NULL,
    temperature_c NUMERIC(6,2),
    pressure_kpa NUMERIC(8,2),
    duration_minutes INT,
    load_description TEXT,
    operator_id UUID,
    start_time TIMESTAMPTZ,
    end_time TIMESTAMPTZ,
    biological_indicator_result TEXT,
    chemical_indicator_result TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'running', 'completed', 'failed', 'recalled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Instrument Traceability
CREATE TABLE IF NOT EXISTS waste_instrument_trace (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    instrument_name TEXT NOT NULL,
    instrument_code TEXT,
    serial_number TEXT,
    cssd_batch_id UUID,
    sterilization_cycle_id UUID,
    last_used_patient_id UUID,
    last_used_procedure TEXT,
    last_used_time TIMESTAMPTZ,
    current_location TEXT,
    next_maintenance TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'in_use', 'cssd', 'sterilizing', 'maintenance', 'discarded')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Autoclave Monitoring
CREATE TABLE IF NOT EXISTS waste_autoclave_monitoring (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    autoclave_name TEXT NOT NULL,
    autoclave_model TEXT,
    location TEXT,
    last_calibration TIMESTAMPTZ,
    next_calibration TIMESTAMPTZ,
    total_cycles INT DEFAULT 0,
    failed_cycles INT DEFAULT 0,
    maintenance_due TIMESTAMPTZ,
    technician_id UUID,
    alert_threshold INT,
    status TEXT NOT NULL DEFAULT 'operational' CHECK (status IN ('operational', 'maintenance_due', 'under_repair', 'out_of_service')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Sterility Indicators
CREATE TABLE IF NOT EXISTS waste_sterility_indicators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    indicator_type TEXT NOT NULL,
    batch_number TEXT NOT NULL,
    sterilization_cycle_id UUID,
    test_result TEXT,
    test_time TIMESTAMPTZ,
    tested_by UUID,
    expiry_date TIMESTAMPTZ,
    supplier TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'passed', 'failed', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Waste Segregation Audit
CREATE TABLE IF NOT EXISTS waste_segregation_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    audit_date TIMESTAMPTZ,
    auditor TEXT,
    department TEXT,
    color_code TEXT,
    waste_category TEXT,
    segregation_correct BOOLEAN,
    labeling_correct BOOLEAN,
    container_condition TEXT,
    issues_found TEXT[],
    corrective_actions TEXT[],
    score NUMERIC(5,2),
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'follow_up')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 CSSD Quality Control
CREATE TABLE IF NOT EXISTS waste_cssd_quality (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    batch_id UUID,
    test_type TEXT NOT NULL,
    test_date TIMESTAMPTZ,
    tested_by UUID,
    result TEXT,
    parameters JSONB,
    acceptable_limits TEXT,
    deviation_notes TEXT,
    supervisor_review BOOLEAN,
    supervisor_id UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'passed', 'failed', 'retest')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Waste Disposal Vendor
CREATE TABLE IF NOT EXISTS waste_disposal_vendor (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    vendor_name TEXT NOT NULL,
    contact_person TEXT,
    phone TEXT,
    email TEXT,
    license_number TEXT,
    license_expiry TIMESTAMPTZ,
    service_areas TEXT[],
    waste_categories TEXT[],
    contract_start TIMESTAMPTZ,
    contract_end TIMESTAMPTZ,
    rating NUMERIC(3,2),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'expired', 'blacklisted')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Incinerator Log
CREATE TABLE IF NOT EXISTS waste_incinerator_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    incinerator_id TEXT NOT NULL,
    burn_date TIMESTAMPTZ,
    operator_id UUID,
    waste_category TEXT,
    quantity_kg NUMERIC(10,2),
    burn_temperature_c NUMERIC(6,2),
    burn_duration_minutes INT,
    ash_weight_kg NUMERIC(10,2),
    emission_readings JSONB,
    manifest_numbers TEXT[],
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'burning', 'completed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 CSSD Staff Training
CREATE TABLE IF NOT EXISTS waste_cssd_training (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID,
    staff_name TEXT NOT NULL,
    training_type TEXT NOT NULL,
    training_date TIMESTAMPTZ,
    trainer TEXT,
    competency_assessed BOOLEAN,
    assessment_score NUMERIC(5,2),
    next_training_due TIMESTAMPTZ,
    certificate_number TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'overdue', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Waste Reports
CREATE TABLE IF NOT EXISTS waste_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    report_name TEXT NOT NULL,
    report_period TEXT,
    report_type TEXT,
    total_waste_kg NUMERIC(12,2),
    waste_by_category JSONB,
    disposal_cost NUMERIC(12,2),
    compliance_score NUMERIC(5,2),
    findings TEXT[],
    recommendations TEXT[],
    generated_by UUID,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_waste_bio ON waste_bio_waste(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_cssd_workflow ON waste_cssd_workflow(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_sterilization ON waste_sterilization(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_instrument ON waste_instrument_trace(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_autoclave ON waste_autoclave_monitoring(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_sterility ON waste_sterility_indicators(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_audit ON waste_segregation_audit(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_cssd_quality ON waste_cssd_quality(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_vendor ON waste_disposal_vendor(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_incinerator ON waste_incinerator_log(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_training ON waste_cssd_training(tenant_id);
CREATE INDEX IF NOT EXISTS idx_waste_reports ON waste_reports(tenant_id);

-- RLS
ALTER TABLE waste_bio_waste ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_cssd_workflow ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_sterilization ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_instrument_trace ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_autoclave_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_sterility_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_segregation_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_cssd_quality ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_disposal_vendor ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_incinerator_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_cssd_training ENABLE ROW LEVEL SECURITY;
ALTER TABLE waste_reports ENABLE ROW LEVEL SECURITY;

ALTER TABLE waste_bio_waste FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_cssd_workflow FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_sterilization FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_instrument_trace FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_autoclave_monitoring FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_sterility_indicators FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_segregation_audit FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_cssd_quality FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_disposal_vendor FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_incinerator_log FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_cssd_training FORCE ROW LEVEL SECURITY;
ALTER TABLE waste_reports FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_waste_bio_waste ON waste_bio_waste USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_cssd_workflow ON waste_cssd_workflow USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_sterilization ON waste_sterilization USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_instrument_trace ON waste_instrument_trace USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_autoclave_monitoring ON waste_autoclave_monitoring USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_sterility_indicators ON waste_sterility_indicators USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_segregation_audit ON waste_segregation_audit USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_cssd_quality ON waste_cssd_quality USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_disposal_vendor ON waste_disposal_vendor USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_incinerator_log ON waste_incinerator_log USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_cssd_training ON waste_cssd_training USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_waste_reports ON waste_reports USING (tenant_id = current_setting('app.current_tenant')::UUID);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
        CREATE OR REPLACE FUNCTION update_updated_at_column()
        RETURNS TRIGGER AS $func$
        BEGIN
            NEW.updated_at = NOW();
            RETURN NEW;
        END;
        $func$ LANGUAGE plpgsql;
    END IF;
END $$;

CREATE TRIGGER update_waste_bio_waste_updated_at BEFORE UPDATE ON waste_bio_waste FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_cssd_workflow_updated_at BEFORE UPDATE ON waste_cssd_workflow FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_sterilization_updated_at BEFORE UPDATE ON waste_sterilization FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_instrument_trace_updated_at BEFORE UPDATE ON waste_instrument_trace FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_autoclave_monitoring_updated_at BEFORE UPDATE ON waste_autoclave_monitoring FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_sterility_indicators_updated_at BEFORE UPDATE ON waste_sterility_indicators FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_segregation_audit_updated_at BEFORE UPDATE ON waste_segregation_audit FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_cssd_quality_updated_at BEFORE UPDATE ON waste_cssd_quality FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_disposal_vendor_updated_at BEFORE UPDATE ON waste_disposal_vendor FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_incinerator_log_updated_at BEFORE UPDATE ON waste_incinerator_log FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_cssd_training_updated_at BEFORE UPDATE ON waste_cssd_training FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_waste_reports_updated_at BEFORE UPDATE ON waste_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
