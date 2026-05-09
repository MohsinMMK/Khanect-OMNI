-- Drop triggers first
DROP TRIGGER IF EXISTS update_ambulance_fleet_updated_at ON ambulance_fleet;
DROP TRIGGER IF EXISTS update_ambulance_dispatch_updated_at ON ambulance_dispatch;
DROP TRIGGER IF EXISTS update_ambulance_patient_handoff_updated_at ON ambulance_patient_handoff;
DROP TRIGGER IF EXISTS update_ambulance_maintenance_updated_at ON ambulance_maintenance;
DROP TRIGGER IF EXISTS update_ambulance_staff_updated_at ON ambulance_staff;
DROP TRIGGER IF EXISTS update_ambulance_equipment_updated_at ON ambulance_equipment;
DROP TRIGGER IF EXISTS update_ambulance_incidents_updated_at ON ambulance_incidents;
DROP TRIGGER IF EXISTS update_ambulance_schedules_updated_at ON ambulance_schedules;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_fleet;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_gps_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_dispatch;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_patient_handoff;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_maintenance;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_fuel_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_response_analytics;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_staff;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_equipment;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_routes;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_incidents;
DROP POLICY IF EXISTS tenant_isolation_policy ON ambulance_schedules;

-- Drop tables
DROP TABLE IF EXISTS ambulance_schedules;
DROP TABLE IF EXISTS ambulance_incidents;
DROP TABLE IF EXISTS ambulance_routes;
DROP TABLE IF EXISTS ambulance_equipment;
DROP TABLE IF EXISTS ambulance_staff;
DROP TABLE IF EXISTS ambulance_response_analytics;
DROP TABLE IF EXISTS ambulance_fuel_tracking;
DROP TABLE IF EXISTS ambulance_maintenance;
DROP TABLE IF EXISTS ambulance_patient_handoff;
DROP TABLE IF EXISTS ambulance_dispatch;
DROP TABLE IF EXISTS ambulance_gps_tracking;
DROP TABLE IF EXISTS ambulance_fleet;
