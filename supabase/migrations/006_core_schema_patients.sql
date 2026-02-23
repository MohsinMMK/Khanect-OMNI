-- Migration: Core Schema - Patients Table
-- Purpose: Create patients table if it doesn't exist (normally part of migrations 001-006)
-- Date: 2026-02-23
-- Note: This is a safety migration for fresh databases where 001-006 are missing

-- Create patients table if it doesn't exist
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    
    -- Personal Information
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('male', 'female', 'other', 'unknown')),
    
    -- Contact Information
    phone TEXT,
    email TEXT,
    address_line1 TEXT,
    address_line2 TEXT,
    city TEXT,
    state TEXT,
    postal_code TEXT,
    country TEXT DEFAULT 'India',
    
    -- Medical Information
    blood_type TEXT,
    allergies TEXT[],
    medical_history TEXT,
    
    -- Emergency Contact
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    
    -- ABHA (Ayushman Bharat Health Account) - Added in migration 011
    -- abha_number TEXT,
    -- abha_verified_at TIMESTAMPTZ,
    -- abha_verification_method TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    
    -- Soft delete
    deleted_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_patients_tenant_id ON patients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone) WHERE phone IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_patients_active ON patients(tenant_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_patients_created_at ON patients(created_at DESC);

-- Enable RLS
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- RLS Policies (basic - should be refined based on actual roles)
CREATE POLICY IF NOT EXISTS patients_select_own ON patients
    FOR SELECT USING (
        -- Users can see their own patient record (if linked to auth)
        auth.uid() IN (SELECT id FROM users WHERE patient_id = patients.id)
        OR
        -- Staff can see patients in their tenant
        auth.uid() IN (
            SELECT u.id FROM users u 
            JOIN roles r ON u.role_id = r.id 
            WHERE u.tenant_id = patients.tenant_id
            AND r.permissions @> ARRAY['patient:read']::text[]
        )
    );

CREATE POLICY IF NOT EXISTS patients_insert_tenant ON patients
    FOR INSERT WITH CHECK (
        auth.uid() IN (
            SELECT u.id FROM users u 
            JOIN roles r ON u.role_id = r.id 
            WHERE u.tenant_id = patients.tenant_id
            AND r.permissions @> ARRAY['patient:write']::text[]
        )
    );

CREATE POLICY IF NOT EXISTS patients_update_tenant ON patients
    FOR UPDATE USING (
        auth.uid() IN (
            SELECT u.id FROM users u 
            JOIN roles r ON u.role_id = r.id 
            WHERE u.tenant_id = patients.tenant_id
            AND r.permissions @> ARRAY['patient:write']::text[]
        )
    );

-- Updated timestamp trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER IF NOT EXISTS update_patients_updated_at
    BEFORE UPDATE ON patients
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comment
COMMENT ON TABLE patients IS 'Patient records with multi-tenant isolation';
