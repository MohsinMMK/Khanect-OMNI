-- Revert ICU schema changes
DROP INDEX IF EXISTS idx_patient_vitals_bed;
DROP INDEX IF EXISTS idx_patient_vitals_admission;

ALTER TABLE IF EXISTS patient_vitals
  DROP COLUMN IF EXISTS admission_id,
  DROP COLUMN IF EXISTS bed_id,
  DROP COLUMN IF EXISTS source,
  DROP COLUMN IF EXISTS cvp,
  DROP COLUMN IF EXISTS etco2,
  DROP COLUMN IF EXISTS fio2,
  DROP COLUMN IF EXISTS peep,
  DROP COLUMN IF EXISTS gcs_total,
  DROP COLUMN IF EXISTS gcs_eye,
  DROP COLUMN IF EXISTS gcs_verbal,
  DROP COLUMN IF EXISTS gcs_motor;

DROP INDEX IF EXISTS idx_wards_type;
ALTER TABLE IF EXISTS wards DROP COLUMN IF EXISTS ward_type;
