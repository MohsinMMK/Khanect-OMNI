-- OT Management schema
-- Operating theatre schedules, bookings, staff assignments, equipment

CREATE TABLE IF NOT EXISTS ot_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    room_name TEXT NOT NULL,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    notes TEXT,
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ot_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    schedule_id UUID NOT NULL REFERENCES ot_schedules(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL,
    procedure_name TEXT NOT NULL,
    surgeon_id UUID,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
    notes TEXT,
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ot_staff_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    schedule_id UUID NOT NULL REFERENCES ot_schedules(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('surgeon', 'anesthetist', 'nurse', 'technician')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (schedule_id, staff_id, role)
);

CREATE TABLE IF NOT EXISTS ot_equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    name TEXT NOT NULL,
    equipment_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'in_use', 'maintenance', 'out_of_order')),
    maintenance_due DATE,
    last_maintenance_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ot_equipment_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    schedule_id UUID NOT NULL REFERENCES ot_schedules(id) ON DELETE CASCADE,
    equipment_id UUID NOT NULL REFERENCES ot_equipment(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (schedule_id, equipment_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ot_schedules_tenant_date ON ot_schedules(tenant_id, schedule_date);
CREATE INDEX IF NOT EXISTS idx_ot_bookings_tenant_schedule ON ot_bookings(tenant_id, schedule_id);
CREATE INDEX IF NOT EXISTS idx_ot_staff_assignments_schedule ON ot_staff_assignments(schedule_id);
CREATE INDEX IF NOT EXISTS idx_ot_equipment_tenant ON ot_equipment(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ot_equipment_bookings_schedule ON ot_equipment_bookings(schedule_id);
