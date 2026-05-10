-- Drop triggers
DROP TRIGGER IF EXISTS update_waste_reports_updated_at ON waste_reports;
DROP TRIGGER IF EXISTS update_waste_cssd_training_updated_at ON waste_cssd_training;
DROP TRIGGER IF EXISTS update_waste_incinerator_log_updated_at ON waste_incinerator_log;
DROP TRIGGER IF EXISTS update_waste_disposal_vendor_updated_at ON waste_disposal_vendor;
DROP TRIGGER IF EXISTS update_waste_cssd_quality_updated_at ON waste_cssd_quality;
DROP TRIGGER IF EXISTS update_waste_segregation_audit_updated_at ON waste_segregation_audit;
DROP TRIGGER IF EXISTS update_waste_sterility_indicators_updated_at ON waste_sterility_indicators;
DROP TRIGGER IF EXISTS update_waste_autoclave_monitoring_updated_at ON waste_autoclave_monitoring;
DROP TRIGGER IF EXISTS update_waste_instrument_trace_updated_at ON waste_instrument_trace;
DROP TRIGGER IF EXISTS update_waste_sterilization_updated_at ON waste_sterilization;
DROP TRIGGER IF EXISTS update_waste_cssd_workflow_updated_at ON waste_cssd_workflow;
DROP TRIGGER IF EXISTS update_waste_bio_waste_updated_at ON waste_bio_waste;

-- Drop policies
DROP POLICY IF EXISTS tenant_isolation_waste_reports ON waste_reports;
DROP POLICY IF EXISTS tenant_isolation_waste_cssd_training ON waste_cssd_training;
DROP POLICY IF EXISTS tenant_isolation_waste_incinerator_log ON waste_incinerator_log;
DROP POLICY IF EXISTS tenant_isolation_waste_disposal_vendor ON waste_disposal_vendor;
DROP POLICY IF EXISTS tenant_isolation_waste_cssd_quality ON waste_cssd_quality;
DROP POLICY IF EXISTS tenant_isolation_waste_segregation_audit ON waste_segregation_audit;
DROP POLICY IF EXISTS tenant_isolation_waste_sterility_indicators ON waste_sterility_indicators;
DROP POLICY IF EXISTS tenant_isolation_waste_autoclave_monitoring ON waste_autoclave_monitoring;
DROP POLICY IF EXISTS tenant_isolation_waste_instrument_trace ON waste_instrument_trace;
DROP POLICY IF EXISTS tenant_isolation_waste_sterilization ON waste_sterilization;
DROP POLICY IF EXISTS tenant_isolation_waste_cssd_workflow ON waste_cssd_workflow;
DROP POLICY IF EXISTS tenant_isolation_waste_bio_waste ON waste_bio_waste;

-- Drop tables
DROP TABLE IF EXISTS waste_reports;
DROP TABLE IF EXISTS waste_cssd_training;
DROP TABLE IF EXISTS waste_incinerator_log;
DROP TABLE IF EXISTS waste_disposal_vendor;
DROP TABLE IF EXISTS waste_cssd_quality;
DROP TABLE IF EXISTS waste_segregation_audit;
DROP TABLE IF EXISTS waste_sterility_indicators;
DROP TABLE IF EXISTS waste_autoclave_monitoring;
DROP TABLE IF EXISTS waste_instrument_trace;
DROP TABLE IF EXISTS waste_sterilization;
DROP TABLE IF EXISTS waste_cssd_workflow;
DROP TABLE IF EXISTS waste_bio_waste;
