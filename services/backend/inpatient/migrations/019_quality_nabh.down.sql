-- Drop triggers
DROP TRIGGER IF EXISTS update_quality_indicators_updated_at ON quality_indicators;
DROP TRIGGER IF EXISTS update_incident_reports_updated_at ON incident_reports;
DROP TRIGGER IF EXISTS update_rca_capa_updated_at ON rca_capa;
DROP TRIGGER IF EXISTS update_infection_control_updated_at ON infection_control;
DROP TRIGGER IF EXISTS update_medication_safety_updated_at ON medication_safety;
DROP TRIGGER IF EXISTS update_patient_safety_goals_updated_at ON patient_safety_goals;
DROP TRIGGER IF EXISTS update_clinical_audits_updated_at ON clinical_audits;
DROP TRIGGER IF EXISTS update_nabh_checklists_updated_at ON nabh_checklists;
DROP TRIGGER IF EXISTS update_accreditation_docs_updated_at ON accreditation_docs;
DROP TRIGGER IF EXISTS update_quality_dashboards_updated_at ON quality_dashboards;
DROP TRIGGER IF EXISTS update_peer_reviews_updated_at ON peer_reviews;
DROP TRIGGER IF EXISTS update_benchmarking_updated_at ON benchmarking;

-- Drop function (only if no other triggers use it)
-- DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON quality_indicators;
DROP POLICY IF EXISTS tenant_isolation_policy ON incident_reports;
DROP POLICY IF EXISTS tenant_isolation_policy ON rca_capa;
DROP POLICY IF EXISTS tenant_isolation_policy ON infection_control;
DROP POLICY IF EXISTS tenant_isolation_policy ON medication_safety;
DROP POLICY IF EXISTS tenant_isolation_policy ON patient_safety_goals;
DROP POLICY IF EXISTS tenant_isolation_policy ON clinical_audits;
DROP POLICY IF EXISTS tenant_isolation_policy ON nabh_checklists;
DROP POLICY IF EXISTS tenant_isolation_policy ON accreditation_docs;
DROP POLICY IF EXISTS tenant_isolation_policy ON quality_dashboards;
DROP POLICY IF EXISTS tenant_isolation_policy ON peer_reviews;
DROP POLICY IF EXISTS tenant_isolation_policy ON benchmarking;

-- Drop tables
DROP TABLE IF EXISTS benchmarking;
DROP TABLE IF EXISTS peer_reviews;
DROP TABLE IF EXISTS quality_dashboards;
DROP TABLE IF EXISTS accreditation_docs;
DROP TABLE IF EXISTS nabh_checklists;
DROP TABLE IF EXISTS clinical_audits;
DROP TABLE IF EXISTS patient_safety_goals;
DROP TABLE IF EXISTS medication_safety;
DROP TABLE IF EXISTS infection_control;
DROP TABLE IF EXISTS rca_capa;
DROP TABLE IF EXISTS incident_reports;
DROP TABLE IF EXISTS quality_indicators;
