-- Drop triggers first
DROP TRIGGER IF EXISTS update_dental_charting_updated_at ON dental_charting;
DROP TRIGGER IF EXISTS update_dental_treatment_plans_updated_at ON dental_treatment_plans;
DROP TRIGGER IF EXISTS update_dental_orthodontic_updated_at ON dental_orthodontic_tracking;
DROP TRIGGER IF EXISTS update_dental_oral_surgery_updated_at ON dental_oral_surgery;
DROP TRIGGER IF EXISTS update_dental_endodontics_updated_at ON dental_endodontics;
DROP TRIGGER IF EXISTS update_dental_prosthodontics_updated_at ON dental_prosthodontics;
DROP TRIGGER IF EXISTS update_dental_imaging_updated_at ON dental_imaging;
DROP TRIGGER IF EXISTS update_dental_periodontics_updated_at ON dental_periodontics;
DROP TRIGGER IF EXISTS update_dental_pediatric_updated_at ON dental_pediatric;
DROP TRIGGER IF EXISTS update_dental_implants_updated_at ON dental_implants;
DROP TRIGGER IF EXISTS update_dental_pathology_updated_at ON dental_oral_pathology;
DROP TRIGGER IF EXISTS update_dental_lab_orders_updated_at ON dental_lab_orders;

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_charting;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_treatment_plans;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_orthodontic_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_oral_surgery;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_endodontics;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_prosthodontics;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_imaging;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_periodontics;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_pediatric;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_implants;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_oral_pathology;
DROP POLICY IF EXISTS tenant_isolation_policy ON dental_lab_orders;

-- Drop tables
DROP TABLE IF EXISTS dental_lab_orders;
DROP TABLE IF EXISTS dental_oral_pathology;
DROP TABLE IF EXISTS dental_implants;
DROP TABLE IF EXISTS dental_pediatric;
DROP TABLE IF EXISTS dental_periodontics;
DROP TABLE IF EXISTS dental_imaging;
DROP TABLE IF EXISTS dental_prosthodontics;
DROP TABLE IF EXISTS dental_endodontics;
DROP TABLE IF EXISTS dental_oral_surgery;
DROP TABLE IF EXISTS dental_orthodontic_tracking;
DROP TABLE IF EXISTS dental_treatment_plans;
DROP TABLE IF EXISTS dental_charting;