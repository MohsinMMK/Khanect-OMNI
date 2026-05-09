-- Drop triggers
DROP TRIGGER IF EXISTS update_cardio_ecg_updated_at ON cardiology_ecg_management;
DROP TRIGGER IF EXISTS update_cardio_echo_updated_at ON cardiology_echocardiography;
DROP TRIGGER IF EXISTS update_cardio_stress_updated_at ON cardiology_stress_tests;
DROP TRIGGER IF EXISTS update_cardio_cath_updated_at ON cardiology_cath_lab_scheduling;
DROP TRIGGER IF EXISTS update_cardio_angio_updated_at ON cardiology_angiography;
DROP TRIGGER IF EXISTS update_cardio_pacemaker_updated_at ON cardiology_pacemaker_registry;
DROP TRIGGER IF EXISTS update_cardio_rehab_updated_at ON cardiology_cardiac_rehab;
DROP TRIGGER IF EXISTS update_cardio_hf_updated_at ON cardiology_heart_failure_clinic;
DROP TRIGGER IF EXISTS update_cardio_interv_updated_at ON cardiology_interventional;
DROP TRIGGER IF EXISTS update_cardio_lipid_updated_at ON cardiology_lipid_clinic;
DROP TRIGGER IF EXISTS update_cardio_htn_updated_at ON cardiology_hypertension_clinic;
DROP TRIGGER IF EXISTS update_cardio_surgery_updated_at ON cardiology_cardiac_surgery;

-- Drop policies
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_ecg_management;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_echocardiography;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_stress_tests;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_cath_lab_scheduling;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_angiography;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_pacemaker_registry;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_cardiac_rehab;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_heart_failure_clinic;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_interventional;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_lipid_clinic;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_hypertension_clinic;
DROP POLICY IF EXISTS tenant_isolation_policy ON cardiology_cardiac_surgery;

-- Drop tables
DROP TABLE IF EXISTS cardiology_cardiac_surgery;
DROP TABLE IF EXISTS cardiology_hypertension_clinic;
DROP TABLE IF EXISTS cardiology_lipid_clinic;
DROP TABLE IF EXISTS cardiology_interventional;
DROP TABLE IF EXISTS cardiology_heart_failure_clinic;
DROP TABLE IF EXISTS cardiology_cardiac_rehab;
DROP TABLE IF EXISTS cardiology_pacemaker_registry;
DROP TABLE IF EXISTS cardiology_angiography;
DROP TABLE IF EXISTS cardiology_cath_lab_scheduling;
DROP TABLE IF EXISTS cardiology_stress_tests;
DROP TABLE IF EXISTS cardiology_echocardiography;
DROP TABLE IF EXISTS cardiology_ecg_management;
