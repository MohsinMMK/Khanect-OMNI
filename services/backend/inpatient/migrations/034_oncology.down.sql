-- Drop triggers
DROP TRIGGER IF EXISTS update_oncology_cancer_registry_updated_at ON oncology_cancer_registry;
DROP TRIGGER IF EXISTS update_oncology_chemo_protocols_updated_at ON oncology_chemo_protocols;
DROP TRIGGER IF EXISTS update_oncology_day_care_chemo_updated_at ON oncology_day_care_chemo;
DROP TRIGGER IF EXISTS update_oncology_radiation_therapy_updated_at ON oncology_radiation_therapy;
DROP TRIGGER IF EXISTS update_oncology_tumor_board_updated_at ON oncology_tumor_board;
DROP TRIGGER IF EXISTS update_oncology_biopsy_tracking_updated_at ON oncology_biopsy_tracking;
DROP TRIGGER IF EXISTS update_oncology_palliative_care_updated_at ON oncology_palliative_care;
DROP TRIGGER IF EXISTS update_oncology_immunotherapy_updated_at ON oncology_immunotherapy;
DROP TRIGGER IF EXISTS update_oncology_hormone_therapy_updated_at ON oncology_hormone_therapy;
DROP TRIGGER IF EXISTS update_oncology_stem_cell_transplant_updated_at ON oncology_stem_cell_transplant;
DROP TRIGGER IF EXISTS update_oncology_supportive_care_updated_at ON oncology_supportive_care;
DROP TRIGGER IF EXISTS update_oncology_pharmacy_updated_at ON oncology_pharmacy;

-- Drop policies
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_cancer_registry;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_chemo_protocols;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_day_care_chemo;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_radiation_therapy;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_tumor_board;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_biopsy_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_palliative_care;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_immunotherapy;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_hormone_therapy;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_stem_cell_transplant;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_supportive_care;
DROP POLICY IF EXISTS tenant_isolation_policy ON oncology_pharmacy;

-- Drop tables
DROP TABLE IF EXISTS oncology_pharmacy;
DROP TABLE IF EXISTS oncology_supportive_care;
DROP TABLE IF EXISTS oncology_stem_cell_transplant;
DROP TABLE IF EXISTS oncology_hormone_therapy;
DROP TABLE IF EXISTS oncology_immunotherapy;
DROP TABLE IF EXISTS oncology_palliative_care;
DROP TABLE IF EXISTS oncology_biopsy_tracking;
DROP TABLE IF EXISTS oncology_tumor_board;
DROP TABLE IF EXISTS oncology_radiation_therapy;
DROP TABLE IF EXISTS oncology_day_care_chemo;
DROP TABLE IF EXISTS oncology_chemo_protocols;
DROP TABLE IF EXISTS oncology_cancer_registry;
