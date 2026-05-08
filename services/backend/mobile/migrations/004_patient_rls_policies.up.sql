-- Patient-scoped RLS policies for clinical record self-access
-- Additive to existing tenant isolation. FOR SELECT only.
-- Condition uses app.current_patient set by backend middleware when PatientID present.

DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_vitals' AND policyname = 'patient_vitals_select_own') THEN
    CREATE POLICY patient_vitals_select_own ON patient_vitals
      FOR SELECT
      USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;

  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_lab_results' AND policyname = 'patient_lab_results_select_own') THEN
    CREATE POLICY patient_lab_results_select_own ON patient_lab_results
      FOR SELECT
      USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;

  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_diagnoses' AND policyname = 'patient_diagnoses_select_own') THEN
    CREATE POLICY patient_diagnoses_select_own ON patient_diagnoses
      FOR SELECT
      USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;

  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_imaging_studies' AND policyname = 'patient_imaging_studies_select_own') THEN
    CREATE POLICY patient_imaging_studies_select_own ON patient_imaging_studies
      FOR SELECT
      USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;

  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = 'patient_clinical_notes' AND policyname = 'patient_clinical_notes_select_own') THEN
    CREATE POLICY patient_clinical_notes_select_own ON patient_clinical_notes
      FOR SELECT
      USING (patient_id = current_setting('app.current_patient')::UUID);
  END IF;
END $$;
