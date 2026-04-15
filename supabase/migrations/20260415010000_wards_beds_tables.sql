-- Wards table
CREATE TABLE wards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    name TEXT NOT NULL,
    floor TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_wards_tenant ON wards(tenant_id);
CREATE INDEX idx_wards_tenant_name ON wards(tenant_id, name);

-- Beds table
CREATE TABLE beds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ward_id UUID NOT NULL REFERENCES wards(id) ON DELETE CASCADE,
    bed_number TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance', 'cleaning')),
    patient_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, ward_id, bed_number)
);

CREATE INDEX idx_beds_tenant ON beds(tenant_id);
CREATE INDEX idx_beds_ward ON beds(tenant_id, ward_id);
CREATE INDEX idx_beds_status ON beds(tenant_id, status);
CREATE INDEX idx_beds_patient ON beds(tenant_id, patient_id) WHERE patient_id IS NOT NULL;

-- Tenant isolation (RLS)
ALTER TABLE wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE beds ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_wards ON wards;
CREATE POLICY tenant_isolation_wards ON wards
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

DROP POLICY IF EXISTS tenant_isolation_beds ON beds;
CREATE POLICY tenant_isolation_beds ON beds
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);
