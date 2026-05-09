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
