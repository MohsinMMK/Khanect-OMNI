-- v0.43 Housekeeping & Facilities

-- 01 Housekeeping Roster
CREATE TABLE IF NOT EXISTS facilities_housekeeping_roster (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID,
    staff_name TEXT NOT NULL,
    designation TEXT NOT NULL,
    shift TEXT NOT NULL,
    assigned_floor TEXT,
    assigned_wards TEXT[],
    contact_number TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Room Cleaning
CREATE TABLE IF NOT EXISTS facilities_room_cleaning (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    room_number TEXT NOT NULL,
    ward TEXT,
    cleaning_type TEXT NOT NULL,
    cleaned_by UUID,
    cleaning_start TIMESTAMPTZ,
    cleaning_end TIMESTAMPTZ,
    checklist_items JSONB,
    supervisor_id UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'verified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Infection Control Cleaning
CREATE TABLE IF NOT EXISTS facilities_infection_control (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    room_number TEXT NOT NULL,
    isolation_type TEXT NOT NULL,
    cleaning_agent TEXT,
    cleaned_by UUID,
    cleaning_date TIMESTAMPTZ,
    swab_result TEXT,
    swab_date TIMESTAMPTZ,
    supervisor_id UUID,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'verified', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Linen Management
CREATE TABLE IF NOT EXISTS facilities_linen_management (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    linen_type TEXT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    ward TEXT,
    room_number TEXT,
    change_date TIMESTAMPTZ,
    changed_by UUID,
    collected_by UUID,
    laundry_status TEXT NOT NULL DEFAULT 'clean' CHECK (laundry_status IN ('clean', 'used', 'in_laundry', 'damaged')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 HVAC Monitoring
CREATE TABLE IF NOT EXISTS facilities_hvac_monitoring (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    zone_name TEXT NOT NULL,
    temperature NUMERIC(5,2),
    humidity NUMERIC(5,2),
    air_quality_index INT,
    filter_status TEXT,
    last_serviced TIMESTAMPTZ,
    next_service_due TIMESTAMPTZ,
    technician_id UUID,
    alert_threshold NUMERIC(5,2),
    status TEXT NOT NULL DEFAULT 'normal' CHECK (status IN ('normal', 'warning', 'critical', 'maintenance')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Fire Safety
CREATE TABLE IF NOT EXISTS facilities_fire_safety (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    equipment_type TEXT NOT NULL,
    location TEXT NOT NULL,
    installation_date TIMESTAMPTZ,
    last_inspection TIMESTAMPTZ,
    next_inspection TIMESTAMPTZ,
    inspected_by UUID,
    expiry_date TIMESTAMPTZ,
    maintenance_history JSONB,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'under_maintenance', 'decommissioned')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Visitor Management
CREATE TABLE IF NOT EXISTS facilities_visitor_management (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    visitor_name TEXT NOT NULL,
    visitor_phone TEXT,
    visitor_id_type TEXT,
    visitor_id_number TEXT,
    patient_id UUID,
    visit_purpose TEXT,
    check_in TIMESTAMPTZ,
    check_out TIMESTAMPTZ,
    accompanied_by UUID,
    ward TEXT,
    room_number TEXT,
    status TEXT NOT NULL DEFAULT 'checked_in' CHECK (status IN ('checked_in', 'checked_out', 'denied', 'overstayed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Pest Control
CREATE TABLE IF NOT EXISTS facilities_pest_control (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    area TEXT NOT NULL,
    pest_type TEXT,
    treatment_date TIMESTAMPTZ,
    treated_by UUID,
    chemicals_used TEXT[],
    follow_up_date TIMESTAMPTZ,
    effectiveness_rating INT,
    supervisor_id UUID,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'follow_up_needed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Landscaping
CREATE TABLE IF NOT EXISTS facilities_landscaping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    area_name TEXT NOT NULL,
    task_type TEXT NOT NULL,
    scheduled_date TIMESTAMPTZ,
    completed_date TIMESTAMPTZ,
    assigned_staff UUID,
    materials_used TEXT[],
    supervisor_id UUID,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Equipment Maintenance
CREATE TABLE IF NOT EXISTS facilities_equipment_maintenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    equipment_name TEXT NOT NULL,
    equipment_type TEXT NOT NULL,
    serial_number TEXT,
    location TEXT,
    purchase_date TIMESTAMPTZ,
    warranty_expiry TIMESTAMPTZ,
    last_maintenance TIMESTAMPTZ,
    next_maintenance TIMESTAMPTZ,
    maintenance_type TEXT,
    maintained_by UUID,
    cost NUMERIC(12,2),
    status TEXT NOT NULL DEFAULT 'operational' CHECK (status IN ('operational', 'under_maintenance', 'out_of_order', 'decommissioned')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Safety Inspections
CREATE TABLE IF NOT EXISTS facilities_safety_inspections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    inspection_type TEXT NOT NULL,
    area TEXT NOT NULL,
    inspection_date TIMESTAMPTZ,
    inspected_by UUID,
    findings TEXT[],
    recommendations TEXT[],
    corrective_actions JSONB,
    score NUMERIC(5,2),
    next_inspection TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'follow_up_required')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Staff Schedules
CREATE TABLE IF NOT EXISTS facilities_staff_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID NOT NULL,
    staff_name TEXT NOT NULL,
    shift_date DATE NOT NULL,
    shift_start TIMESTAMPTZ,
    shift_end TIMESTAMPTZ,
    role TEXT NOT NULL,
    assigned_area TEXT,
    supervisor_id UUID,
    attendance_status TEXT NOT NULL DEFAULT 'scheduled' CHECK (attendance_status IN ('scheduled', 'present', 'absent', 'late', 'on_leave')),
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_facilities_roster ON facilities_housekeeping_roster(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_cleaning ON facilities_room_cleaning(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_infection ON facilities_infection_control(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_linen ON facilities_linen_management(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_hvac ON facilities_hvac_monitoring(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_fire ON facilities_fire_safety(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_visitor ON facilities_visitor_management(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_pest ON facilities_pest_control(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_landscaping ON facilities_landscaping(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_equipment ON facilities_equipment_maintenance(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_safety ON facilities_safety_inspections(tenant_id);
CREATE INDEX IF NOT EXISTS idx_facilities_schedules ON facilities_staff_schedules(tenant_id);

-- RLS
ALTER TABLE facilities_housekeeping_roster ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_room_cleaning ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_infection_control ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_linen_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_hvac_monitoring ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_fire_safety ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_visitor_management ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_pest_control ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_landscaping ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_equipment_maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_safety_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_staff_schedules ENABLE ROW LEVEL SECURITY;

ALTER TABLE facilities_housekeeping_roster FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_room_cleaning FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_infection_control FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_linen_management FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_hvac_monitoring FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_fire_safety FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_visitor_management FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_pest_control FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_landscaping FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_equipment_maintenance FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_safety_inspections FORCE ROW LEVEL SECURITY;
ALTER TABLE facilities_staff_schedules FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_facilities_housekeeping_roster ON facilities_housekeeping_roster USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_room_cleaning ON facilities_room_cleaning USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_infection_control ON facilities_infection_control USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_linen_management ON facilities_linen_management USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_hvac_monitoring ON facilities_hvac_monitoring USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_fire_safety ON facilities_fire_safety USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_visitor_management ON facilities_visitor_management USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_pest_control ON facilities_pest_control USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_landscaping ON facilities_landscaping USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_equipment_maintenance ON facilities_equipment_maintenance USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_safety_inspections ON facilities_safety_inspections USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_facilities_staff_schedules ON facilities_staff_schedules USING (tenant_id = current_setting('app.current_tenant')::UUID);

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

CREATE TRIGGER update_facilities_housekeeping_roster_updated_at BEFORE UPDATE ON facilities_housekeeping_roster FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_room_cleaning_updated_at BEFORE UPDATE ON facilities_room_cleaning FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_infection_control_updated_at BEFORE UPDATE ON facilities_infection_control FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_linen_management_updated_at BEFORE UPDATE ON facilities_linen_management FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_hvac_monitoring_updated_at BEFORE UPDATE ON facilities_hvac_monitoring FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_fire_safety_updated_at BEFORE UPDATE ON facilities_fire_safety FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_visitor_management_updated_at BEFORE UPDATE ON facilities_visitor_management FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_pest_control_updated_at BEFORE UPDATE ON facilities_pest_control FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_landscaping_updated_at BEFORE UPDATE ON facilities_landscaping FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_equipment_maintenance_updated_at BEFORE UPDATE ON facilities_equipment_maintenance FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_safety_inspections_updated_at BEFORE UPDATE ON facilities_safety_inspections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facilities_staff_schedules_updated_at BEFORE UPDATE ON facilities_staff_schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
