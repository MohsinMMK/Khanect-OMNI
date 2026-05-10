-- v0.41 Pharmacy Automation Deep

CREATE TABLE IF NOT EXISTS pharmacy_automated_dispensing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    machine_id TEXT NOT NULL,
    machine_location TEXT NOT NULL,
    capacity_slots INT NOT NULL DEFAULT 0,
    occupied_slots INT NOT NULL DEFAULT 0,
    dispensing_speed_per_hour INT,
    last_maintenance_at TIMESTAMPTZ,
    next_maintenance_at TIMESTAMPTZ,
    firmware_version TEXT,
    connectivity_status TEXT DEFAULT 'online' CHECK (connectivity_status IN ('online', 'offline', 'error')),
    error_log JSONB,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'decommissioned')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_robot_integration (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    robot_id TEXT NOT NULL,
    robot_type TEXT NOT NULL,
    manufacturer TEXT,
    model TEXT,
    serial_number TEXT,
    installation_date DATE,
    workspace_dimensions JSONB,
    max_payload_kg NUMERIC(6,2),
    accuracy_mm NUMERIC(6,2),
    speed_m_per_sec NUMERIC(6,2),
    api_endpoint TEXT,
    last_calibration_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'offline')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_compounding (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    prescription_id UUID NOT NULL,
    compound_name TEXT NOT NULL,
    formula_code TEXT NOT NULL,
    ingredients JSONB NOT NULL,
    batch_size INT NOT NULL,
    prepared_by UUID,
    verified_by UUID,
    preparation_date TIMESTAMPTZ NOT NULL,
    expiry_date DATE NOT NULL,
    storage_conditions TEXT,
    quality_checks JSONB,
    label_text TEXT,
    status TEXT NOT NULL DEFAULT 'preparing' CHECK (status IN ('preparing', 'verified', 'released', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_iv_admixture (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    order_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    admixture_type TEXT NOT NULL,
    base_solution TEXT NOT NULL,
    additives JSONB,
    total_volume_ml INT NOT NULL,
    infusion_rate_ml_hr INT,
    preparation_time_minutes INT,
    prepared_by UUID,
    verified_by UUID,
    prepared_at TIMESTAMPTZ,
    expiry_datetime TIMESTAMPTZ,
    beyond_use_date TIMESTAMPTZ,
    hood_id TEXT,
    sterile_test_result TEXT,
    status TEXT NOT NULL DEFAULT 'ordered' CHECK (status IN ('ordered', 'preparing', 'verified', 'dispensed', 'administered', 'discarded')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_antimicrobial_stewardship (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    antibiotic_name TEXT NOT NULL,
    indication TEXT NOT NULL,
    prescribed_by UUID,
    approved_by UUID,
    start_date DATE NOT NULL,
    planned_duration_days INT NOT NULL,
    actual_duration_days INT,
    route TEXT NOT NULL,
    dose_mg NUMERIC(10,2),
    frequency TEXT,
    culture_ordered BOOLEAN DEFAULT FALSE,
    culture_results TEXT,
    sensitivity_report JSONB,
    de_escalation_recommended BOOLEAN DEFAULT FALSE,
    de_escalation_date DATE,
    outcome TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'modified', 'discontinued')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_narcotics_control (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    drug_name TEXT NOT NULL,
    drug_schedule TEXT NOT NULL CHECK (drug_schedule IN ('schedule_ii', 'schedule_iii', 'schedule_iv', 'schedule_v')),
    stock_quantity NUMERIC(10,2) NOT NULL,
    unit TEXT NOT NULL,
    vault_location TEXT NOT NULL,
    access_log JSONB,
    dual_control_required BOOLEAN DEFAULT TRUE,
    witness_id UUID,
    last_inventory_at TIMESTAMPTZ,
    discrepancy_count INT DEFAULT 0,
    dea_registration TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'quarantined', 'destroyed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_24_7_operations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    shift_date DATE NOT NULL,
    shift_type TEXT NOT NULL CHECK (shift_type IN ('day', 'evening', 'night', 'weekend')),
    pharmacist_id UUID,
    technician_ids JSONB,
    orders_received INT DEFAULT 0,
    orders_filled INT DEFAULT 0,
    orders_verified INT DEFAULT 0,
    stat_orders INT DEFAULT 0,
    interventions INT DEFAULT 0,
    dispensing_errors INT DEFAULT 0,
    robot_downtime_minutes INT DEFAULT 0,
    emergency_restocks INT DEFAULT 0,
    shift_notes TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed', 'audit_pending')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_inventory_robots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    robot_id UUID NOT NULL,
    sku TEXT NOT NULL,
    drug_name TEXT NOT NULL,
    batch_number TEXT,
    expiry_date DATE,
    shelf_location TEXT,
    current_quantity INT NOT NULL DEFAULT 0,
    reorder_level INT DEFAULT 0,
    reorder_quantity INT DEFAULT 0,
    last_counted_at TIMESTAMPTZ,
    count_variance INT DEFAULT 0,
    temperature_monitored BOOLEAN DEFAULT FALSE,
    temperature_log JSONB,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'quarantined', 'recalled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_prescription_verification (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    prescription_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    prescribed_by UUID,
    verified_by UUID,
    verification_method TEXT DEFAULT 'manual' CHECK (verification_method IN ('manual', 'barcode', 'ai_assisted', 'double_check')),
    drug_match_confirmed BOOLEAN DEFAULT FALSE,
    dose_check_passed BOOLEAN DEFAULT FALSE,
    allergy_check_passed BOOLEAN DEFAULT FALSE,
    interaction_check_passed BOOLEAN DEFAULT FALSE,
    contraindication_flags JSONB,
    override_reason TEXT,
    override_approved_by UUID,
    verification_timestamp TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'flagged', 'overridden', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_drug_interaction_ai (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    prescription_id UUID NOT NULL,
    drug_a TEXT NOT NULL,
    drug_b TEXT NOT NULL,
    interaction_type TEXT NOT NULL CHECK (interaction_type IN ('major', 'moderate', 'minor', 'unknown')),
    interaction_description TEXT,
    clinical_evidence TEXT,
    recommendation TEXT,
    ai_confidence_score NUMERIC(4,2),
    reviewed_by UUID,
    review_action TEXT,
    review_timestamp TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'false_positive', 'overridden')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_batch_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    batch_id TEXT NOT NULL,
    drug_name TEXT NOT NULL,
    manufacturer TEXT,
    manufacturing_date DATE,
    expiry_date DATE NOT NULL,
    quantity_received INT NOT NULL,
    quantity_dispensed INT DEFAULT 0,
    quantity_remaining INT DEFAULT 0,
    supplier_id UUID,
    grn_number TEXT,
    received_at TIMESTAMPTZ,
    received_by UUID,
    storage_location TEXT,
    recall_status TEXT DEFAULT 'none' CHECK (recall_status IN ('none', 'class_i', 'class_ii', 'class_iii')),
    recall_action_taken TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'recalled', 'destroyed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_cold_chain_monitoring (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    device_id TEXT NOT NULL,
    device_location TEXT NOT NULL,
    sensor_type TEXT NOT NULL CHECK (sensor_type IN ('refrigerator', 'freezer', 'room_temp', 'transport')),
    min_temp_c NUMERIC(5,2) NOT NULL,
    max_temp_c NUMERIC(5,2) NOT NULL,
    current_temp_c NUMERIC(5,2),
    humidity_percent NUMERIC(5,2),
    last_reading_at TIMESTAMPTZ,
    alert_threshold_breach_count INT DEFAULT 0,
    alert_log JSONB,
    calibration_date DATE,
    next_calibration_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'alert', 'maintenance', 'offline')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pharmacy_auto_dispensing_tenant ON pharmacy_automated_dispensing(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_robot_tenant ON pharmacy_robot_integration(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_compounding_tenant ON pharmacy_compounding(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_iv_tenant ON pharmacy_iv_admixture(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_antimicrobial_tenant ON pharmacy_antimicrobial_stewardship(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_narcotics_tenant ON pharmacy_narcotics_control(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_24_7_tenant ON pharmacy_24_7_operations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_inv_robots_tenant ON pharmacy_inventory_robots(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_verify_tenant ON pharmacy_prescription_verification(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_interaction_tenant ON pharmacy_drug_interaction_ai(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_batch_tenant ON pharmacy_batch_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_cold_chain_tenant ON pharmacy_cold_chain_monitoring(tenant_id);

-- RLS
ALTER TABLE pharmacy_automated_dispensing ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_automated_dispensing FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_robot_integration ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_robot_integration FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_compounding ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_compounding FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_iv_admixture ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_iv_admixture FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_antimicrobial_stewardship ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_antimicrobial_stewardship FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_narcotics_control ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_narcotics_control FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_24_7_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_24_7_operations FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_inventory_robots ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_inventory_robots FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_prescription_verification ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_prescription_verification FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_drug_interaction_ai ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_drug_interaction_ai FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_batch_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_batch_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_cold_chain_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_cold_chain_monitoring FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON pharmacy_automated_dispensing USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_robot_integration USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_compounding USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_iv_admixture USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_antimicrobial_stewardship USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_narcotics_control USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_24_7_operations USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_inventory_robots USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_prescription_verification USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_drug_interaction_ai USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_batch_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON pharmacy_cold_chain_monitoring USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Triggers
CREATE OR REPLACE FUNCTION update_updated_at_column() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pharmacy_auto_dispensing_updated_at BEFORE UPDATE ON pharmacy_automated_dispensing FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_robot_updated_at BEFORE UPDATE ON pharmacy_robot_integration FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_compounding_updated_at BEFORE UPDATE ON pharmacy_compounding FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_iv_updated_at BEFORE UPDATE ON pharmacy_iv_admixture FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_antimicrobial_updated_at BEFORE UPDATE ON pharmacy_antimicrobial_stewardship FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_narcotics_updated_at BEFORE UPDATE ON pharmacy_narcotics_control FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_24_7_updated_at BEFORE UPDATE ON pharmacy_24_7_operations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_inv_robots_updated_at BEFORE UPDATE ON pharmacy_inventory_robots FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_verify_updated_at BEFORE UPDATE ON pharmacy_prescription_verification FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_interaction_updated_at BEFORE UPDATE ON pharmacy_drug_interaction_ai FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_batch_updated_at BEFORE UPDATE ON pharmacy_batch_tracking FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pharmacy_cold_chain_updated_at BEFORE UPDATE ON pharmacy_cold_chain_monitoring FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
