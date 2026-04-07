-- Migration: Auto-create patient record on patient signup
-- Purpose: Link patients table to auth.users, auto-create patient records for patient-role signups,
--          and backfill existing patient-role profiles.
-- Date: 2026-04-06

BEGIN;

-- Step 1: Add user_id column to patients table
-- ON DELETE SET NULL preserves medical records if auth user is deleted.
ALTER TABLE public.patients
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Partial unique index: one patient record per auth user, but allows NULL for admin-created patients.
CREATE UNIQUE INDEX IF NOT EXISTS idx_patients_user_id
  ON public.patients(user_id)
  WHERE user_id IS NOT NULL;

-- Step 2: Replace handle_new_user() trigger to also create patient record for patient-role signups
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_public_tenant_id UUID;
  v_trusted_tenant_id UUID;
  v_effective_tenant_id UUID;
  v_effective_role TEXT;
  v_is_public_signup_tenant BOOLEAN;
  v_full_name TEXT;
  v_first_name TEXT;
  v_last_name TEXT;
BEGIN
  v_public_tenant_id := NULLIF(NEW.raw_user_meta_data->>'tenant_id', '')::UUID;
  v_trusted_tenant_id := NULLIF(NEW.raw_app_meta_data->>'tenant_id', '')::UUID;
  v_effective_tenant_id := COALESCE(v_trusted_tenant_id, v_public_tenant_id);

  IF v_effective_tenant_id IS NULL THEN
    RAISE EXCEPTION 'signup tenant is required';
  END IF;

  IF v_trusted_tenant_id IS NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.tenants AS tenant
      WHERE tenant.id = v_public_tenant_id
        AND COALESCE(tenant.is_active, true) = true
        AND COALESCE(tenant.suspend, false) = false
        AND tenant.slug IS NOT NULL
    )
    INTO v_is_public_signup_tenant;

    IF NOT v_is_public_signup_tenant THEN
      RAISE EXCEPTION 'signup tenant is not available';
    END IF;
  END IF;

  v_effective_role := COALESCE(NULLIF(NEW.raw_app_meta_data->>'role', ''), 'patient');

  IF v_effective_role NOT IN ('patient', 'staff', 'provider', 'admin', 'facilities', 'fulfillment') THEN
    RAISE EXCEPTION 'profile role is invalid';
  END IF;

  INSERT INTO public.profiles (id, tenant_id, full_name, role)
  VALUES (
    NEW.id,
    v_effective_tenant_id,
    NEW.raw_user_meta_data->>'full_name',
    v_effective_role
  );

  -- Auto-create patient record for patient-role signups
  IF v_effective_role = 'patient' THEN
    v_full_name := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), 'Patient');
    v_first_name := SPLIT_PART(v_full_name, ' ', 1);
    v_last_name := COALESCE(
      NULLIF(TRIM(SUBSTRING(v_full_name FROM POSITION(' ' IN v_full_name) + 1)), ''),
      '.'
    );

    INSERT INTO public.patients (
      tenant_id, user_id, first_name, last_name, email, created_by
    ) VALUES (
      v_effective_tenant_id,
      NEW.id,
      v_first_name,
      v_last_name,
      NEW.email,
      NEW.id
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Step 3: Backfill existing patient-role profiles that lack a patient record
INSERT INTO public.patients (tenant_id, user_id, first_name, last_name, email, created_by)
SELECT
  p.tenant_id,
  p.id,
  SPLIT_PART(COALESCE(NULLIF(TRIM(p.full_name), ''), 'Patient'), ' ', 1),
  COALESCE(
    NULLIF(TRIM(SUBSTRING(
      COALESCE(NULLIF(TRIM(p.full_name), ''), 'Patient')
      FROM POSITION(' ' IN COALESCE(NULLIF(TRIM(p.full_name), ''), 'Patient')) + 1
    )), ''),
    '.'
  ),
  u.email,
  p.id
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
WHERE p.role = 'patient'
  AND NOT EXISTS (
    SELECT 1 FROM public.patients pt WHERE pt.user_id = p.id
  );

COMMIT;
