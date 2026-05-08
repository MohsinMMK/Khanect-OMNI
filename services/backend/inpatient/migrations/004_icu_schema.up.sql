-- Add ward_type to wards
ALTER TABLE IF EXISTS wards ADD COLUMN IF NOT EXISTS ward_type VARCHAR(20) DEFAULT 'general';
CREATE INDEX IF NOT EXISTS idx_wards_type ON wards(ward_type);

-- Add ICU fields to patient_vitals
ALTER TABLE IF EXISTS patient_vitals
  ADD COLUMN IF NOT EXISTS admission_id UUID,
  ADD COLUMN IF NOT EXISTS bed_id UUID,
  ADD COLUMN IF NOT EXISTS source VARCHAR(20) DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS cvp FLOAT,
  ADD COLUMN IF NOT EXISTS etco2 FLOAT,
  ADD COLUMN IF NOT EXISTS fio2 FLOAT,
  ADD COLUMN IF NOT EXISTS peep FLOAT,
  ADD COLUMN IF NOT EXISTS gcs_total INT,
  ADD COLUMN IF NOT EXISTS gcs_eye INT,
  ADD COLUMN IF NOT EXISTS gcs_verbal INT,
  ADD COLUMN IF NOT EXISTS gcs_motor INT;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'patient_vitals') THEN
    CREATE INDEX IF NOT EXISTS idx_patient_vitals_admission ON patient_vitals(admission_id);
    CREATE INDEX IF NOT EXISTS idx_patient_vitals_bed ON patient_vitals(bed_id);
  END IF;
EXCEPTION WHEN undefined_table THEN
  NULL;
END $$;
