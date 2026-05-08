CREATE TABLE IF NOT EXISTS shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID NOT NULL,
    department_id UUID,
    shift_type VARCHAR(20) NOT NULL CHECK (shift_type IN ('day', 'night', 'on_call')),
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled')),
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shift_attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shift_id UUID NOT NULL UNIQUE REFERENCES shifts(id) ON DELETE CASCADE,
    staff_id UUID NOT NULL,
    clock_in_at TIMESTAMPTZ,
    clock_out_at TIMESTAMPTZ,
    source VARCHAR(20) DEFAULT 'mobile'
);

CREATE INDEX IF NOT EXISTS idx_shifts_staff_date ON shifts(tenant_id, staff_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_shifts_staff_status ON shifts(tenant_id, staff_id, status);

ALTER TABLE shifts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS shifts_tenant_isolation ON shifts;
CREATE POLICY shifts_tenant_isolation ON shifts
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

ALTER TABLE shift_attendance ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS shift_attendance_tenant_isolation ON shift_attendance;
CREATE POLICY shift_attendance_tenant_isolation ON shift_attendance
    USING (EXISTS (SELECT 1 FROM shifts WHERE shifts.id = shift_attendance.shift_id AND shifts.tenant_id = current_setting('app.current_tenant')::UUID));
