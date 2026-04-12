-- Patient medications table for provider clinical workspace.
-- Follows the same tenant-scoped + RLS pattern as other patient clinical tables.

CREATE TABLE IF NOT EXISTS patient_medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  prescribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL,
  generic_name TEXT,
  dosage TEXT,
  frequency TEXT,
  route TEXT,
  duration_days INTEGER,
  status TEXT NOT NULL DEFAULT 'active',
  instructions TEXT,
  prescribed_by UUID,
  prescriber_name TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patient_medications_tenant_patient_prescribed
  ON patient_medications(tenant_id, patient_id, prescribed_at DESC);

ALTER TABLE patient_medications ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_medications' AND policyname = 'patient_medications_tenant_isolation') THEN
    CREATE POLICY patient_medications_tenant_isolation ON patient_medications
      USING (tenant_id = current_setting('app.current_tenant')::UUID);
  END IF;
END $$;
