-- Appointments table
CREATE TABLE appointments (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id        UUID NOT NULL,
    patient_id       UUID NOT NULL,
    provider_id      UUID NOT NULL,
    scheduled_at     TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    ends_at          TIMESTAMPTZ NOT NULL,
    status           VARCHAR(20) NOT NULL DEFAULT 'scheduled',
    reason           TEXT,
    notes            TEXT,
    is_recurring     BOOLEAN DEFAULT FALSE,
    series_id        UUID,
    department_id    VARCHAR(100),
    checked_in_at    TIMESTAMPTZ,
    created_at       TIMESTAMPTZ DEFAULT NOW(),
    updated_at       TIMESTAMPTZ DEFAULT NOW(),
    created_by       UUID,
    updated_by       UUID
);

CREATE INDEX idx_appointments_tenant ON appointments(tenant_id);
CREATE INDEX idx_appointments_patient ON appointments(tenant_id, patient_id);
CREATE INDEX idx_appointments_provider ON appointments(tenant_id, provider_id);
CREATE INDEX idx_appointments_scheduled ON appointments(tenant_id, scheduled_at);
CREATE INDEX idx_appointments_status ON appointments(tenant_id, status);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY appointments_tenant_isolation ON appointments
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
