-- Drop triggers first
DROP TRIGGER IF EXISTS update_home_care_bookings_updated_at ON home_care_bookings;
DROP TRIGGER IF EXISTS update_home_nurse_visits_updated_at ON home_nurse_visits;
DROP TRIGGER IF EXISTS update_home_medicine_delivery_updated_at ON home_medicine_delivery;
DROP TRIGGER IF EXISTS update_home_device_rentals_updated_at ON home_device_rentals;
DROP TRIGGER IF EXISTS update_home_recovery_tracking_updated_at ON home_recovery_tracking;
DROP TRIGGER IF EXISTS update_home_readmission_alerts_updated_at ON home_readmission_alerts;
DROP TRIGGER IF EXISTS update_home_caregivers_updated_at ON home_caregivers;
DROP TRIGGER IF EXISTS update_home_care_plans_updated_at ON home_care_plans;
DROP TRIGGER IF EXISTS update_home_medication_adherence_updated_at ON home_medication_adherence;
DROP TRIGGER IF EXISTS update_home_incidents_updated_at ON home_incidents;
DROP TRIGGER IF EXISTS update_home_feedback_updated_at ON home_feedback;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON home_care_bookings;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_nurse_visits;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_medicine_delivery;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_device_rentals;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_recovery_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_readmission_alerts;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_caregivers;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_care_plans;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_vitals;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_medication_adherence;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_incidents;
DROP POLICY IF EXISTS tenant_isolation_policy ON home_feedback;

-- Drop tables
DROP TABLE IF EXISTS home_feedback;
DROP TABLE IF EXISTS home_incidents;
DROP TABLE IF EXISTS home_medication_adherence;
DROP TABLE IF EXISTS home_vitals;
DROP TABLE IF EXISTS home_care_plans;
DROP TABLE IF EXISTS home_caregivers;
DROP TABLE IF EXISTS home_readmission_alerts;
DROP TABLE IF EXISTS home_recovery_tracking;
DROP TABLE IF EXISTS home_device_rentals;
DROP TABLE IF EXISTS home_medicine_delivery;
DROP TABLE IF EXISTS home_nurse_visits;
DROP TABLE IF EXISTS home_care_bookings;
