-- Drop patient-scoped RLS policies for clinical record self-access

DROP POLICY IF EXISTS patient_vitals_select_own ON patient_vitals;
DROP POLICY IF EXISTS patient_lab_results_select_own ON patient_lab_results;
DROP POLICY IF EXISTS patient_diagnoses_select_own ON patient_diagnoses;
DROP POLICY IF EXISTS patient_imaging_studies_select_own ON patient_imaging_studies;
DROP POLICY IF EXISTS patient_clinical_notes_select_own ON patient_clinical_notes;
