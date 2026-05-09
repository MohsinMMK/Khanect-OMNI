-- Drop triggers
DROP TRIGGER IF EXISTS update_ortho_exams_updated_at ON orthopedics_exams;
DROP TRIGGER IF EXISTS update_ortho_fractures_updated_at ON orthopedics_fractures;
DROP TRIGGER IF EXISTS update_ortho_joint_replacement_updated_at ON orthopedics_joint_replacement;
DROP TRIGGER IF EXISTS update_ortho_arthroscopy_updated_at ON orthopedics_arthroscopy;
DROP TRIGGER IF EXISTS update_ortho_sports_injuries_updated_at ON orthopedics_sports_injuries;
DROP TRIGGER IF EXISTS update_ortho_physio_updated_at ON orthopedics_physio;
DROP TRIGGER IF EXISTS update_ortho_orthotics_updated_at ON orthopedics_orthotics;
DROP TRIGGER IF EXISTS update_ortho_spine_updated_at ON orthopedics_spine;
DROP TRIGGER IF EXISTS update_ortho_trauma_updated_at ON orthopedics_trauma;
DROP TRIGGER IF EXISTS update_ortho_pediatric_updated_at ON orthopedics_pediatric;
DROP TRIGGER IF EXISTS update_ortho_rehab_updated_at ON orthopedics_rehab;
DROP TRIGGER IF EXISTS update_ortho_imaging_updated_at ON orthopedics_imaging;

-- Drop policies
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_exams;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_fractures;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_joint_replacement;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_arthroscopy;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_sports_injuries;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_physio;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_orthotics;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_spine;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_trauma;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_pediatric;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_rehab;
DROP POLICY IF EXISTS tenant_isolation_policy ON orthopedics_imaging;

-- Drop tables
DROP TABLE IF EXISTS orthopedics_imaging;
DROP TABLE IF EXISTS orthopedics_rehab;
DROP TABLE IF EXISTS orthopedics_pediatric;
DROP TABLE IF EXISTS orthopedics_trauma;
DROP TABLE IF EXISTS orthopedics_spine;
DROP TABLE IF EXISTS orthopedics_orthotics;
DROP TABLE IF EXISTS orthopedics_physio;
DROP TABLE IF EXISTS orthopedics_sports_injuries;
DROP TABLE IF EXISTS orthopedics_arthroscopy;
DROP TABLE IF EXISTS orthopedics_joint_replacement;
DROP TABLE IF EXISTS orthopedics_fractures;
DROP TABLE IF EXISTS orthopedics_exams;
