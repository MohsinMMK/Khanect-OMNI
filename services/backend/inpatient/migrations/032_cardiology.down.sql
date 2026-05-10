-- Drop triggers
DROP TRIGGER IF EXISTS update_cardio_ecg_updated_at ON cardiology_ecg;
DROP TRIGGER IF EXISTS update_cardio_echo_updated_at ON cardiology_echo;
DROP TRIGGER IF EXISTS update_cardio_stress_updated_at ON cardiology_stress_tests;
DROP TRIGGER IF EXISTS update_cardio_cath_lab_updated_at ON cardiology_cath_lab;
DROP TRIGGER IF EXISTS update_cardio_angio_updated_at ON cardiology_angiography;
DROP TRIGGER IF EXISTS update_cardio_pacemaker_updated_at ON cardiology_pacemaker;
DROP TRIGGER IF EXISTS update_cardio_rehab_updated_at ON cardiology_rehab;
DROP TRIGGER IF EXISTS update_cardio_catheter_updated_at ON cardiology_catheterization;
DROP TRIGGER IF EXISTS update_cardio_holter_updated_at ON cardiology_holter;
DROP TRIGGER IF EXISTS update_cardio_surgery_updated_at ON cardiology_surgery;
DROP TRIGGER IF EXISTS update_cardio_hf_updated_at ON cardiology_heart_failure;
DROP TRIGGER IF EXISTS update_cardio_arrhythmia_updated_at ON cardiology_arrhythmia;

-- Drop policies
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_ecg;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_echo;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_stress_tests;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_cath_lab;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_angiography;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_pacemaker;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_rehab;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_catheterization;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_holter;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_surgery;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_heart_failure;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_arrhythmia;

-- Drop tables
DROP TABLE IF EXISTS cardiology_arrhythmia;
DROP TABLE IF EXISTS cardiology_heart_failure;
DROP TABLE IF EXISTS cardiology_surgery;
DROP TABLE IF EXISTS cardiology_holter;
DROP TABLE IF EXISTS cardiology_catheterization;
DROP TABLE IF EXISTS cardiology_rehab;
DROP TABLE IF EXISTS cardiology_pacemaker;
DROP TABLE IF EXISTS cardiology_angiography;
DROP TABLE IF EXISTS cardiology_cath_lab;
DROP TABLE IF EXISTS cardiology_stress_tests;
DROP TABLE IF EXISTS cardiology_echo;
DROP TABLE IF EXISTS cardiology_ecg;
