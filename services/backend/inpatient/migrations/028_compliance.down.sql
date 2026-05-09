-- Drop triggers first
DROP TRIGGER IF EXISTS update_compliance_dpdp_updated_at ON compliance_dpdp;
DROP TRIGGER IF EXISTS update_compliance_retention_updated_at ON compliance_data_retention;
DROP TRIGGER IF EXISTS update_compliance_nabh_updated_at ON compliance_nabh_docs;
DROP TRIGGER IF EXISTS update_compliance_jci_updated_at ON compliance_jci_docs;
DROP TRIGGER IF EXISTS update_compliance_iso_updated_at ON compliance_iso_docs;
DROP TRIGGER IF EXISTS update_compliance_breach_updated_at ON compliance_breach_response;
DROP TRIGGER IF EXISTS update_compliance_risk_updated_at ON compliance_risk_register;
DROP TRIGGER IF EXISTS update_compliance_policies_updated_at ON compliance_policies;
DROP TRIGGER IF EXISTS update_compliance_training_updated_at ON compliance_training;
DROP TRIGGER IF EXISTS update_compliance_audit_updated_at ON compliance_audit_schedule;
DROP TRIGGER IF EXISTS update_compliance_corrective_updated_at ON compliance_corrective_actions;

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_dpdp;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_data_retention;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_consent_audit;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_nabh_docs;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_jci_docs;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_iso_docs;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_breach_response;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_risk_register;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_policies;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_training;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_audit_schedule;
DROP POLICY IF EXISTS tenant_isolation_policy ON compliance_corrective_actions;

-- Drop tables
DROP TABLE IF EXISTS compliance_corrective_actions;
DROP TABLE IF EXISTS compliance_audit_schedule;
DROP TABLE IF EXISTS compliance_training;
DROP TABLE IF EXISTS compliance_policies;
DROP TABLE IF EXISTS compliance_risk_register;
DROP TABLE IF EXISTS compliance_breach_response;
DROP TABLE IF EXISTS compliance_iso_docs;
DROP TABLE IF EXISTS compliance_jci_docs;
DROP TABLE IF EXISTS compliance_nabh_docs;
DROP TABLE IF EXISTS compliance_consent_audit;
DROP TABLE IF EXISTS compliance_data_retention;
DROP TABLE IF EXISTS compliance_dpdp;