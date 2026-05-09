-- Drop triggers
DROP TRIGGER IF EXISTS update_er_triage_updated_at ON er_triage;
DROP TRIGGER IF EXISTS update_er_trauma_workflows_updated_at ON er_trauma_workflows;
DROP TRIGGER IF EXISTS update_er_mass_casualty_updated_at ON er_mass_casualty;
DROP TRIGGER IF EXISTS update_er_bed_allocation_updated_at ON er_bed_allocation;
DROP TRIGGER IF EXISTS update_er_blood_emergency_updated_at ON er_blood_emergency;
DROP TRIGGER IF EXISTS update_er_medico_legal_updated_at ON er_medico_legal;
DROP TRIGGER IF EXISTS update_er_ambulance_handoff_updated_at ON er_ambulance_handoff;
DROP TRIGGER IF EXISTS update_er_patient_tracking_updated_at ON er_patient_tracking;
DROP TRIGGER IF EXISTS update_er_staff_roster_updated_at ON er_staff_roster;
DROP TRIGGER IF EXISTS update_er_equipment_updated_at ON er_equipment;
DROP TRIGGER IF EXISTS update_er_protocols_updated_at ON er_protocols;
DROP TRIGGER IF EXISTS update_er_statistics_updated_at ON er_statistics;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON er_triage;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_trauma_workflows;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_mass_casualty;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_bed_allocation;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_blood_emergency;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_medico_legal;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_ambulance_handoff;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_patient_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_staff_roster;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_equipment;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_protocols;
DROP POLICY IF EXISTS tenant_isolation_policy ON er_statistics;

-- Drop tables
DROP TABLE IF EXISTS er_statistics;
DROP TABLE IF EXISTS er_protocols;
DROP TABLE IF EXISTS er_equipment;
DROP TABLE IF EXISTS er_staff_roster;
DROP TABLE IF EXISTS er_patient_tracking;
DROP TABLE IF EXISTS er_ambulance_handoff;
DROP TABLE IF EXISTS er_medico_legal;
DROP TABLE IF EXISTS er_blood_emergency;
DROP TABLE IF EXISTS er_bed_allocation;
DROP TABLE IF EXISTS er_mass_casualty;
DROP TABLE IF EXISTS er_trauma_workflows;
DROP TABLE IF EXISTS er_triage;
