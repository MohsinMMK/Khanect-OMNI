-- Patients table
CREATE TABLE patients (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id         UUID NOT NULL,
    first_name        TEXT NOT NULL,
    last_name         TEXT NOT NULL,
    date_of_birth     DATE,
    gender            TEXT CHECK (gender IN ('male', 'female', 'other', 'unknown')),
    phone             TEXT,
    email             TEXT,
    address           JSONB,
    emergency_contact JSONB,
    blood_group       TEXT,
    allergies         JSONB,
    medical_history   TEXT,
    abha_number       TEXT,
    is_active         BOOLEAN DEFAULT true,
    idempotency_key   VARCHAR(100),
    created_at        TIMESTAMPTZ DEFAULT NOW(),
    updated_at        TIMESTAMPTZ DEFAULT NOW(),
    created_by        UUID,
    updated_by        UUID
);

CREATE INDEX idx_patients_tenant_id ON patients(tenant_id);
CREATE INDEX idx_patients_phone ON patients(phone) WHERE phone IS NOT NULL;
CREATE INDEX idx_patients_name ON patients(last_name, first_name);
CREATE INDEX idx_patients_active ON patients(tenant_id, is_active) WHERE is_active = true;

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

CREATE POLICY patients_tenant_isolation ON patients
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
