-- v0.24 Ambulance & EMS

-- 01 Ambulance Fleet
CREATE TABLE IF NOT EXISTS ambulance_fleet (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    vehicle_number TEXT NOT NULL,
    vehicle_type TEXT CHECK (vehicle_type IN ('basic', 'advanced', 'neo_natal', 'mortuary')),
    registration_number TEXT,
    capacity INT,
    equipment_list JSONB,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'in_use', 'maintenance', 'retired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Ambulance GPS Tracking
CREATE TABLE IF NOT EXISTS ambulance_gps_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL,
    latitude NUMERIC(10, 6),
    longitude NUMERIC(10, 6),
    speed NUMERIC(5, 2),
    heading NUMERIC(5, 2),
    recorded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Ambulance Dispatch
CREATE TABLE IF NOT EXISTS ambulance_dispatch (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL,
    call_time TIMESTAMPTZ NOT NULL,
    dispatch_time TIMESTAMPTZ,
    arrival_time TIMESTAMPTZ,
    departure_time TIMESTAMPTZ,
    destination TEXT,
    patient_id UUID,
    priority TEXT CHECK (priority IN ('routine', 'urgent', 'emergency')),
    status TEXT NOT NULL DEFAULT 'dispatched' CHECK (status IN ('dispatched', 'en_route', 'on_scene', 'transporting', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Ambulance Patient Handoff
CREATE TABLE IF NOT EXISTS ambulance_patient_handoff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    dispatch_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    handoff_time TIMESTAMPTZ,
    receiving_facility TEXT,
    receiving_doctor UUID,
    condition_at_handoff TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Ambulance Maintenance
CREATE TABLE IF NOT EXISTS ambulance_maintenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL,
    maintenance_type TEXT CHECK (maintenance_type IN ('routine', 'repair', 'inspection', 'overhaul')),
    description TEXT,
    cost NUMERIC(10, 2),
    performed_by TEXT,
    next_due_date DATE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Ambulance Fuel Tracking
CREATE TABLE IF NOT EXISTS ambulance_fuel_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL,
    fuel_date DATE NOT NULL,
    fuel_type TEXT,
    liters NUMERIC(8, 2),
    cost_per_liter NUMERIC(6, 2),
    total_cost NUMERIC(10, 2),
    odometer_reading INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Ambulance Response Analytics
CREATE TABLE IF NOT EXISTS ambulance_response_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    period TEXT NOT NULL,
    avg_response_time INT,
    total_calls INT,
    completed_calls INT,
    cancelled_calls INT,
    patient_transported INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Ambulance Staff
CREATE TABLE IF NOT EXISTS ambulance_staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID NOT NULL,
    role TEXT CHECK (role IN ('driver', 'paramedic', 'emt', 'nurse')),
    certification_level TEXT,
    assigned_ambulance_id UUID,
    shift_start TIMESTAMPTZ,
    shift_end TIMESTAMPTZ,
    is_on_duty BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Ambulance Equipment
CREATE TABLE IF NOT EXISTS ambulance_equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL,
    equipment_name TEXT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    last_checked DATE,
    expiry_date DATE,
    status TEXT NOT NULL DEFAULT 'operational' CHECK (status IN ('operational', 'expired', 'missing', 'damaged')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Ambulance Routes
CREATE TABLE IF NOT EXISTS ambulance_routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL,
    route_name TEXT,
    start_location TEXT,
    end_location TEXT,
    waypoints JSONB,
    estimated_distance_km NUMERIC(8, 2),
    actual_distance_km NUMERIC(8, 2),
    recorded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Ambulance Incidents
CREATE TABLE IF NOT EXISTS ambulance_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL,
    incident_type TEXT,
    description TEXT,
    severity TEXT CHECK (severity IN ('minor', 'major', 'critical')),
    reported_by UUID,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Ambulance Schedules
CREATE TABLE IF NOT EXISTS ambulance_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL,
    schedule_date DATE NOT NULL,
    shift_type TEXT CHECK (shift_type IN ('day', 'night', 'on_call')),
    assigned_driver UUID,
    assigned_paramedic UUID,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ambulance_fleet ON ambulance_fleet(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_fleet_status ON ambulance_fleet(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_ambulance_gps_tracking ON ambulance_gps_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_gps_tracking_ambulance ON ambulance_gps_tracking(tenant_id, ambulance_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_dispatch ON ambulance_dispatch(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_dispatch_status ON ambulance_dispatch(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_ambulance_patient_handoff ON ambulance_patient_handoff(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_patient_handoff_dispatch ON ambulance_patient_handoff(tenant_id, dispatch_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_maintenance ON ambulance_maintenance(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_maintenance_ambulance ON ambulance_maintenance(tenant_id, ambulance_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_fuel_tracking ON ambulance_fuel_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_fuel_tracking_ambulance ON ambulance_fuel_tracking(tenant_id, ambulance_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_response_analytics ON ambulance_response_analytics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_staff ON ambulance_staff(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_staff_ambulance ON ambulance_staff(tenant_id, assigned_ambulance_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_equipment ON ambulance_equipment(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_equipment_ambulance ON ambulance_equipment(tenant_id, ambulance_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_routes ON ambulance_routes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_routes_ambulance ON ambulance_routes(tenant_id, ambulance_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_incidents ON ambulance_incidents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_incidents_ambulance ON ambulance_incidents(tenant_id, ambulance_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_schedules ON ambulance_schedules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_schedules_ambulance ON ambulance_schedules(tenant_id, ambulance_id);

-- Enable Row Level Security
ALTER TABLE ambulance_fleet ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_fleet FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_gps_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_gps_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_dispatch ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_dispatch FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_patient_handoff ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_patient_handoff FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_maintenance FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_fuel_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_fuel_tracking FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_response_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_response_analytics FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_staff FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_equipment FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_routes FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_incidents FORCE ROW LEVEL SECURITY;
ALTER TABLE ambulance_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_schedules FORCE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY tenant_isolation_policy ON ambulance_fleet USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_gps_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_dispatch USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_patient_handoff USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_maintenance USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_fuel_tracking USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_response_analytics USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_staff USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_equipment USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_routes USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_incidents USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON ambulance_schedules USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_ambulance_fleet_updated_at BEFORE UPDATE ON ambulance_fleet FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_dispatch_updated_at BEFORE UPDATE ON ambulance_dispatch FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_patient_handoff_updated_at BEFORE UPDATE ON ambulance_patient_handoff FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_maintenance_updated_at BEFORE UPDATE ON ambulance_maintenance FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_staff_updated_at BEFORE UPDATE ON ambulance_staff FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_equipment_updated_at BEFORE UPDATE ON ambulance_equipment FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_incidents_updated_at BEFORE UPDATE ON ambulance_incidents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_schedules_updated_at BEFORE UPDATE ON ambulance_schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
