-- v0.24 Ambulance & EMS

-- 01 Ambulance Fleet
CREATE TABLE IF NOT EXISTS ambulance_fleet (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    vehicle_number TEXT NOT NULL,
    vehicle_type TEXT NOT NULL DEFAULT 'basic_life_support' CHECK (vehicle_type IN ('basic_life_support', 'advanced_life_support', 'patient_transport', 'neonatal', 'mortuary')),
    make TEXT,
    model TEXT,
    year INT,
    registration_number TEXT NOT NULL,
    insurance_expiry DATE,
    fitness_certificate_expiry DATE,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'on_duty', 'maintenance', 'out_of_service')),
    current_location TEXT,
    fuel_capacity NUMERIC(8,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Ambulance GPS Tracking
CREATE TABLE IF NOT EXISTS ambulance_gps_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL REFERENCES ambulance_fleet(id),
    latitude NUMERIC(10,8) NOT NULL,
    longitude NUMERIC(11,8) NOT NULL,
    speed NUMERIC(5,2),
    heading NUMERIC(5,2),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Ambulance Dispatch
CREATE TABLE IF NOT EXISTS ambulance_dispatch (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    dispatch_code TEXT NOT NULL,
    ambulance_id UUID REFERENCES ambulance_fleet(id),
    patient_id UUID,
    pickup_address TEXT NOT NULL,
    pickup_latitude NUMERIC(10,8),
    pickup_longitude NUMERIC(11,8),
    destination_address TEXT,
    destination_latitude NUMERIC(10,8),
    destination_longitude NUMERIC(11,8),
    priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'dispatched' CHECK (status IN ('dispatched', 'en_route', 'on_scene', 'transporting', 'at_destination', 'completed', 'cancelled')),
    dispatched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    arrived_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    dispatcher_id UUID NOT NULL,
    crew_members UUID[],
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Ambulance Patient Handoff
CREATE TABLE IF NOT EXISTS ambulance_patient_handoff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    dispatch_id UUID NOT NULL REFERENCES ambulance_dispatch(id),
    patient_id UUID,
    handoff_from UUID NOT NULL,
    handoff_to UUID NOT NULL,
    vital_signs JSONB,
    treatment_given TEXT,
    medications_administered TEXT,
    handoff_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    receiving_facility TEXT,
    receiving_department TEXT,
    signature_from TEXT,
    signature_to TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Ambulance Maintenance
CREATE TABLE IF NOT EXISTS ambulance_maintenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL REFERENCES ambulance_fleet(id),
    maintenance_type TEXT NOT NULL DEFAULT 'routine' CHECK (maintenance_type IN ('routine', 'repair', 'inspection', 'tyre_change', 'battery_replacement', 'overhaul')),
    description TEXT,
    scheduled_date DATE NOT NULL,
    completed_date DATE,
    cost NUMERIC(12,2) NOT NULL DEFAULT 0,
    service_provider TEXT,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    next_due_date DATE,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Ambulance Fuel Tracking
CREATE TABLE IF NOT EXISTS ambulance_fuel_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL REFERENCES ambulance_fleet(id),
    fuel_date DATE NOT NULL DEFAULT CURRENT_DATE,
    fuel_type TEXT NOT NULL DEFAULT 'diesel' CHECK (fuel_type IN ('diesel', 'petrol', 'cng', 'electric')),
    quantity_liters NUMERIC(8,2) NOT NULL DEFAULT 0,
    cost_per_liter NUMERIC(6,2) NOT NULL DEFAULT 0,
    total_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
    odometer_reading NUMERIC(10,2),
    fuel_station TEXT,
    payment_method TEXT DEFAULT 'cash' CHECK (payment_method IN ('cash', 'card', 'fuel_card', 'corporate')),
    recorded_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Ambulance Response Analytics
CREATE TABLE IF NOT EXISTS ambulance_response_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    dispatch_id UUID REFERENCES ambulance_dispatch(id),
    response_time_seconds INT,
    scene_time_seconds INT,
    transport_time_seconds INT,
    total_time_seconds INT,
    distance_km NUMERIC(8,2),
    priority TEXT NOT NULL DEFAULT 'normal',
    outcome TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Ambulance Staff
CREATE TABLE IF NOT EXISTS ambulance_staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID NOT NULL,
    role TEXT NOT NULL DEFAULT 'emt' CHECK (role IN ('driver', 'emt', 'paramedic', 'nurse', 'doctor', 'dispatcher')),
    certification_number TEXT,
    certification_expiry DATE,
    shift_preference TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'suspended', 'terminated')),
    assigned_ambulance_id UUID REFERENCES ambulance_fleet(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Ambulance Equipment
CREATE TABLE IF NOT EXISTS ambulance_equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL REFERENCES ambulance_fleet(id),
    equipment_name TEXT NOT NULL,
    equipment_type TEXT NOT NULL,
    serial_number TEXT,
    quantity INT NOT NULL DEFAULT 1,
    condition TEXT NOT NULL DEFAULT 'good' CHECK (condition IN ('excellent', 'good', 'fair', 'poor', 'non_functional')),
    expiry_date DATE,
    last_checked_date DATE,
    next_check_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'missing', 'replaced')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Ambulance Routes
CREATE TABLE IF NOT EXISTS ambulance_routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    route_name TEXT NOT NULL,
    start_location TEXT NOT NULL,
    end_location TEXT NOT NULL,
    waypoints TEXT[],
    estimated_distance_km NUMERIC(8,2),
    estimated_duration_minutes INT,
    route_type TEXT NOT NULL DEFAULT 'regular' CHECK (route_type IN ('regular', 'emergency', 'transfer', 'standby')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Ambulance Incidents
CREATE TABLE IF NOT EXISTS ambulance_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    incident_number TEXT NOT NULL,
    ambulance_id UUID REFERENCES ambulance_fleet(id),
    dispatch_id UUID REFERENCES ambulance_dispatch(id),
    incident_type TEXT NOT NULL DEFAULT 'accident' CHECK (incident_type IN ('accident', 'breakdown', 'patient_issue', 'staff_injury', 'equipment_failure', 'traffic_violation', 'other')),
    description TEXT,
    severity TEXT NOT NULL DEFAULT 'minor' CHECK (severity IN ('minor', 'moderate', 'major', 'critical')),
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reported_by UUID,
    status TEXT NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'under_investigation', 'resolved', 'closed')),
    resolution_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Ambulance Schedules
CREATE TABLE IF NOT EXISTS ambulance_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ambulance_id UUID NOT NULL REFERENCES ambulance_fleet(id),
    schedule_date DATE NOT NULL,
    shift_start TIMESTAMPTZ NOT NULL,
    shift_end TIMESTAMPTZ NOT NULL,
    crew_members UUID[],
    route_id UUID REFERENCES ambulance_routes(id),
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ambulance_fleet_tenant ON ambulance_fleet(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_gps_tenant ON ambulance_gps_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_dispatch_tenant ON ambulance_dispatch(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_handoff_tenant ON ambulance_patient_handoff(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_maintenance_tenant ON ambulance_maintenance(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_fuel_tenant ON ambulance_fuel_tracking(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_response_tenant ON ambulance_response_analytics(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_staff_tenant ON ambulance_staff(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_equipment_tenant ON ambulance_equipment(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_routes_tenant ON ambulance_routes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_incidents_tenant ON ambulance_incidents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ambulance_schedules_tenant ON ambulance_schedules(tenant_id);

-- Enable Row Level Security
ALTER TABLE ambulance_fleet ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_gps_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_dispatch ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_patient_handoff ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_fuel_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_response_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambulance_schedules ENABLE ROW LEVEL SECURITY;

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
CREATE TRIGGER update_ambulance_maintenance_updated_at BEFORE UPDATE ON ambulance_maintenance FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_staff_updated_at BEFORE UPDATE ON ambulance_staff FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_equipment_updated_at BEFORE UPDATE ON ambulance_equipment FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_routes_updated_at BEFORE UPDATE ON ambulance_routes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_incidents_updated_at BEFORE UPDATE ON ambulance_incidents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ambulance_schedules_updated_at BEFORE UPDATE ON ambulance_schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
