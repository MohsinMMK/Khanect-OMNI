-- Drop triggers
DROP TRIGGER IF EXISTS update_medtour_patients_updated_at ON medical_tourism_patients;
DROP TRIGGER IF EXISTS update_medtour_packages_updated_at ON medical_tourism_packages;
DROP TRIGGER IF EXISTS update_medtour_visa_updated_at ON medical_tourism_visa;
DROP TRIGGER IF EXISTS update_medtour_interpreters_updated_at ON medical_tourism_interpreters;
DROP TRIGGER IF EXISTS update_medtour_transfers_updated_at ON medical_tourism_transfers;
DROP TRIGGER IF EXISTS update_medtour_accommodation_updated_at ON medical_tourism_accommodation;
DROP TRIGGER IF EXISTS update_medtour_billing_updated_at ON medical_tourism_billing;
DROP TRIGGER IF EXISTS update_medtour_insurance_updated_at ON medical_tourism_insurance;
DROP TRIGGER IF EXISTS update_medtour_feedback_updated_at ON medical_tourism_feedback;
DROP TRIGGER IF EXISTS update_medtour_agents_updated_at ON medical_tourism_agents;
DROP TRIGGER IF EXISTS update_medtour_caregivers_updated_at ON medical_tourism_caregivers;
DROP TRIGGER IF EXISTS update_medtour_reports_updated_at ON medical_tourism_reports;

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_patients;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_packages;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_visa;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_interpreters;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_transfers;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_accommodation;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_billing;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_insurance;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_feedback;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_agents;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_caregivers;
DROP POLICY IF EXISTS tenant_isolation_policy ON medical_tourism_reports;

-- Drop tables
DROP TABLE IF EXISTS medical_tourism_reports;
DROP TABLE IF EXISTS medical_tourism_caregivers;
DROP TABLE IF EXISTS medical_tourism_agents;
DROP TABLE IF EXISTS medical_tourism_feedback;
DROP TABLE IF EXISTS medical_tourism_insurance;
DROP TABLE IF EXISTS medical_tourism_billing;
DROP TABLE IF EXISTS medical_tourism_accommodation;
DROP TABLE IF EXISTS medical_tourism_transfers;
DROP TABLE IF EXISTS medical_tourism_interpreters;
DROP TABLE IF EXISTS medical_tourism_visa;
DROP TABLE IF EXISTS medical_tourism_packages;
DROP TABLE IF EXISTS medical_tourism_patients;
