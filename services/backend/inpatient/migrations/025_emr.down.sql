-- Drop triggers first
DROP TRIGGER IF EXISTS update_emr_problem_lists_updated_at ON emr_problem_lists;
DROP TRIGGER IF EXISTS update_emr_allergy_alerts_updated_at ON emr_allergy_alerts;
DROP TRIGGER IF EXISTS update_emr_medication_history_updated_at ON emr_medication_history;
DROP TRIGGER IF EXISTS update_emr_immunization_records_updated_at ON emr_immunization_records;
DROP TRIGGER IF EXISTS update_emr_clinical_notes_updated_at ON emr_clinical_notes;
DROP TRIGGER IF EXISTS update_emr_encounter_summaries_updated_at ON emr_encounter_summaries;
DROP TRIGGER IF EXISTS update_emr_care_transitions_updated_at ON emr_care_transitions;
DROP TRIGGER IF EXISTS update_emr_data_exports_updated_at ON emr_data_exports;
DROP TRIGGER IF EXISTS update_emr_patient_portals_updated_at ON emr_patient_portals;

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_problem_lists;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_allergy_alerts;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_medication_history;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_immunization_records;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_clinical_notes;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_digital_signatures;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_encounter_summaries;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_care_transitions;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_document_versions;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_audit_trails;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_data_exports;
DROP POLICY IF EXISTS tenant_isolation_policy ON emr_patient_portals;

-- Drop tables
DROP TABLE IF EXISTS emr_patient_portals;
DROP TABLE IF EXISTS emr_data_exports;
DROP TABLE IF EXISTS emr_audit_trails;
DROP TABLE IF EXISTS emr_document_versions;
DROP TABLE IF EXISTS emr_care_transitions;
DROP TABLE IF EXISTS emr_encounter_summaries;
DROP TABLE IF EXISTS emr_digital_signatures;
DROP TABLE IF EXISTS emr_clinical_notes;
DROP TABLE IF EXISTS emr_immunization_records;
DROP TABLE IF EXISTS emr_medication_history;
DROP TABLE IF EXISTS emr_allergy_alerts;
DROP TABLE IF EXISTS emr_problem_lists;