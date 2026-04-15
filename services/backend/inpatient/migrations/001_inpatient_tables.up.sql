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

CREATE TABLE admissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    ward_id UUID NOT NULL,
    bed_id UUID NOT NULL,
    admission_diagnosis TEXT NOT NULL,
    expected_stay_days INTEGER NOT NULL,
    admitted_at TIMESTAMPTZ DEFAULT NOW(),
    admitted_by UUID,
    discharged_at TIMESTAMPTZ,
    discharge_summary_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admissions_tenant ON admissions(tenant_id);
CREATE INDEX idx_admissions_patient ON admissions(tenant_id, patient_id);
CREATE INDEX idx_admissions_bed ON admissions(tenant_id, bed_id);
CREATE INDEX idx_admissions_active ON admissions(tenant_id, discharged_at) WHERE discharged_at IS NULL;

CREATE TABLE discharge_summaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    admission_id UUID NOT NULL REFERENCES admissions(id),
    discharge_diagnosis TEXT NOT NULL,
    discharge_notes TEXT,
    follow_up_instructions TEXT,
    discharged_at TIMESTAMPTZ DEFAULT NOW(),
    discharged_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_discharge_summaries_tenant ON discharge_summaries(tenant_id);
CREATE INDEX idx_discharge_summaries_admission ON discharge_summaries(admission_id);
