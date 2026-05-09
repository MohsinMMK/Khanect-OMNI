-- Drop triggers first
DROP TRIGGER IF EXISTS update_tele_consultations_updated_at ON tele_consultations;
DROP TRIGGER IF EXISTS update_tele_prescriptions_updated_at ON tele_prescriptions;
DROP TRIGGER IF EXISTS update_tele_soap_notes_updated_at ON tele_soap_notes;
DROP TRIGGER IF EXISTS update_virtual_wards_updated_at ON virtual_wards;
DROP TRIGGER IF EXISTS update_tele_icu_sessions_updated_at ON tele_icu_sessions;
DROP TRIGGER IF EXISTS update_caregiver_connect_updated_at ON caregiver_connect;
DROP TRIGGER IF EXISTS update_digital_referrals_updated_at ON digital_referrals;
DROP TRIGGER IF EXISTS update_tele_schedules_updated_at ON tele_schedules;
DROP TRIGGER IF EXISTS update_tele_billing_updated_at ON tele_billing;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON tele_consultations;
DROP POLICY IF EXISTS tenant_isolation_policy ON tele_prescriptions;
DROP POLICY IF EXISTS tenant_isolation_policy ON tele_monitoring;
DROP POLICY IF EXISTS tenant_isolation_policy ON tele_soap_notes;
DROP POLICY IF EXISTS tenant_isolation_policy ON virtual_wards;
DROP POLICY IF EXISTS tenant_isolation_policy ON tele_icu_sessions;
DROP POLICY IF EXISTS tenant_isolation_policy ON caregiver_connect;
DROP POLICY IF EXISTS tenant_isolation_policy ON remote_vitals;
DROP POLICY IF EXISTS tenant_isolation_policy ON digital_referrals;
DROP POLICY IF EXISTS tenant_isolation_policy ON tele_schedules;
DROP POLICY IF EXISTS tenant_isolation_policy ON tele_recordings;
DROP POLICY IF EXISTS tenant_isolation_policy ON tele_billing;

-- Drop tables
DROP TABLE IF EXISTS tele_billing;
DROP TABLE IF EXISTS tele_recordings;
DROP TABLE IF EXISTS tele_schedules;
DROP TABLE IF EXISTS digital_referrals;
DROP TABLE IF EXISTS remote_vitals;
DROP TABLE IF EXISTS caregiver_connect;
DROP TABLE IF EXISTS tele_icu_sessions;
DROP TABLE IF EXISTS virtual_wards;
DROP TABLE IF EXISTS tele_soap_notes;
DROP TABLE IF EXISTS tele_monitoring;
DROP TABLE IF EXISTS tele_prescriptions;
DROP TABLE IF EXISTS tele_consultations;
