-- Patient clinical record modules for provider patient detail.
-- All tables are tenant and patient scoped for DPDP-aligned isolation.

CREATE TABLE IF NOT EXISTS patient_vitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  temperature_c NUMERIC(4, 1),
  pulse_bpm INTEGER,
  systolic_bp INTEGER,
  diastolic_bp INTEGER,
  oxygen_saturation_pct NUMERIC(5, 2),
  respiratory_rate_bpm INTEGER,
  notes TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS patient_lab_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  resulted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  test_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'final',
  result_value TEXT,
  reference_range TEXT,
  unit TEXT,
  interpretation TEXT,
  notes TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS patient_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  code TEXT,
  system TEXT,
  label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS patient_imaging_studies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  modality TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available',
  report_summary TEXT,
  document_id UUID,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS patient_clinical_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  author_id UUID,
  author_name TEXT,
  note_type TEXT NOT NULL DEFAULT 'progress',
  title TEXT NOT NULL DEFAULT 'Clinical note',
  body TEXT NOT NULL,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patient_vitals_tenant_patient_recorded
  ON patient_vitals(tenant_id, patient_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_patient_lab_results_tenant_patient_resulted
  ON patient_lab_results(tenant_id, patient_id, resulted_at DESC);
CREATE INDEX IF NOT EXISTS idx_patient_diagnoses_tenant_patient_recorded
  ON patient_diagnoses(tenant_id, patient_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_patient_imaging_tenant_patient_performed
  ON patient_imaging_studies(tenant_id, patient_id, performed_at DESC);
CREATE INDEX IF NOT EXISTS idx_patient_clinical_notes_tenant_patient_recorded
  ON patient_clinical_notes(tenant_id, patient_id, recorded_at DESC);

ALTER TABLE patient_vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_lab_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_diagnoses ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_imaging_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_clinical_notes ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_vitals' AND policyname = 'patient_vitals_tenant_isolation') THEN
    CREATE POLICY patient_vitals_tenant_isolation ON patient_vitals
      USING (tenant_id = current_setting('app.current_tenant')::UUID);
  END IF;
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_lab_results' AND policyname = 'patient_lab_results_tenant_isolation') THEN
    CREATE POLICY patient_lab_results_tenant_isolation ON patient_lab_results
      USING (tenant_id = current_setting('app.current_tenant')::UUID);
  END IF;
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_diagnoses' AND policyname = 'patient_diagnoses_tenant_isolation') THEN
    CREATE POLICY patient_diagnoses_tenant_isolation ON patient_diagnoses
      USING (tenant_id = current_setting('app.current_tenant')::UUID);
  END IF;
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_imaging_studies' AND policyname = 'patient_imaging_studies_tenant_isolation') THEN
    CREATE POLICY patient_imaging_studies_tenant_isolation ON patient_imaging_studies
      USING (tenant_id = current_setting('app.current_tenant')::UUID);
  END IF;
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_clinical_notes' AND policyname = 'patient_clinical_notes_tenant_isolation') THEN
    CREATE POLICY patient_clinical_notes_tenant_isolation ON patient_clinical_notes
      USING (tenant_id = current_setting('app.current_tenant')::UUID);
  END IF;
END $$;
