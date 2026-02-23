-- Migration: ABHA (Ayushman Bharat Health Account) Support
-- Purpose: Add ABHA number support for ABDM compliance
-- Date: 2026-02-23

-- Note: This migration assumes patients table exists (created in earlier migrations 001-006)
-- If running on a fresh database, ensure migrations 001-006 are applied first

DO $$
BEGIN
    -- Check if patients table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables 
               WHERE table_schema = 'public' AND table_name = 'patients') THEN
        
        -- Add ABHA number column to patients table
        ALTER TABLE patients
        ADD COLUMN IF NOT EXISTS abha_number TEXT,
        ADD COLUMN IF NOT EXISTS abha_verified_at TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS abha_verification_method TEXT;

        -- Create unique index for ABHA numbers (only for non-null values)
        CREATE UNIQUE INDEX IF NOT EXISTS idx_patients_abha_number 
        ON patients(abha_number) 
        WHERE abha_number IS NOT NULL;

        -- Create index for ABHA verification status lookups
        CREATE INDEX IF NOT EXISTS idx_patients_abha_verified 
        ON patients(abha_number, abha_verified_at) 
        WHERE abha_number IS NOT NULL;

        -- Add constraint for ABHA number format (14 digits) - only if not already exists
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.constraint_column_usage 
            WHERE constraint_name = 'chk_abha_number_format'
        ) THEN
            ALTER TABLE patients
            ADD CONSTRAINT chk_abha_number_format 
            CHECK (abha_number IS NULL OR abha_number ~ '^\d{14}$');
        END IF;

        -- Add comments for documentation
        COMMENT ON COLUMN patients.abha_number IS 'Ayushman Bharat Health Account number (14 digits) for ABDM integration';
        COMMENT ON COLUMN patients.abha_verified_at IS 'Timestamp when ABHA number was verified with ABDM gateway';
        COMMENT ON COLUMN patients.abha_verification_method IS 'Method used for ABHA verification (e.g., mobile_otp, aadhaar, driving_license)';

    ELSE
        RAISE NOTICE 'patients table does not exist. Skipping ABHA column additions.';
        RAISE NOTICE 'Please ensure migrations 001-006 (core schema) are applied first.';
    END IF;
END $$;

-- Create function to find patient by ABHA number (safe version)
CREATE OR REPLACE FUNCTION find_patient_by_abha(
    p_abha_number TEXT,
    p_tenant_id UUID
)
RETURNS TABLE (
    id UUID,
    tenant_id UUID,
    first_name TEXT,
    last_name TEXT,
    phone TEXT,
    abha_number TEXT,
    abha_verified_at TIMESTAMPTZ
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Validate ABHA number format
    IF p_abha_number !~ '^\d{14}$' THEN
        RAISE EXCEPTION 'Invalid ABHA number format. Expected 14 digits.';
    END IF;

    -- Check if patients table exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = 'patients'
    ) THEN
        RAISE EXCEPTION 'patients table does not exist. Core schema migration missing.';
    END IF;

    RETURN QUERY
    SELECT 
        p.id,
        p.tenant_id,
        p.first_name,
        p.last_name,
        p.phone,
        p.abha_number,
        p.abha_verified_at
    FROM patients p
    WHERE p.abha_number = p_abha_number
      AND p.tenant_id = p_tenant_id;
END;
$$;

-- Create function to verify ABHA number (safe version)
CREATE OR REPLACE FUNCTION verify_patient_abha(
    p_patient_id UUID,
    p_abha_number TEXT,
    p_verified_by UUID,
    p_verification_method TEXT DEFAULT 'mobile_otp'
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_tenant_id UUID;
BEGIN
    -- Check if patients table exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = 'patients'
    ) THEN
        RAISE EXCEPTION 'patients table does not exist. Core schema migration missing.';
    END IF;

    -- Validate ABHA number format
    IF p_abha_number !~ '^\d{14}$' THEN
        RAISE EXCEPTION 'Invalid ABHA number format. Expected 14 digits.';
    END IF;

    -- Check if ABHA is already linked to another patient
    IF EXISTS (
        SELECT 1 FROM patients 
        WHERE abha_number = p_abha_number 
          AND id != p_patient_id
    ) THEN
        RAISE EXCEPTION 'ABHA number already linked to another patient';
    END IF;

    -- Get tenant_id for audit (if create_audit_log exists)
    SELECT tenant_id INTO v_tenant_id
    FROM patients
    WHERE id = p_patient_id;

    -- Update patient with ABHA info
    UPDATE patients
    SET 
        abha_number = p_abha_number,
        abha_verified_at = NOW(),
        abha_verification_method = p_verification_method,
        updated_at = NOW()
    WHERE id = p_patient_id;

    -- Log to audit log (if function exists)
    IF EXISTS (
        SELECT 1 FROM information_schema.routines 
        WHERE routine_name = 'create_audit_log' AND routine_schema = 'public'
    ) THEN
        PERFORM create_audit_log(
            'patient.abha_verified',
            v_tenant_id,
            p_patient_id,
            'patient',
            p_patient_id::TEXT,
            'verify',
            jsonb_build_object(
                'abha_number', p_abha_number,
                'verification_method', p_verification_method
            ),
            p_verified_by
        );
    END IF;

    RETURN FOUND;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION find_patient_by_abha(TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION verify_patient_abha(UUID, TEXT, UUID, TEXT) TO authenticated;
