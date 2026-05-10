-- Drop triggers
DROP TRIGGER IF EXISTS update_mortuary_reports_updated_at ON mortuary_reports;
DROP TRIGGER IF EXISTS update_mortuary_audit_updated_at ON mortuary_audit;
DROP TRIGGER IF EXISTS update_mortuary_staff_updated_at ON mortuary_staff;
DROP TRIGGER IF EXISTS update_mortuary_inventory_updated_at ON mortuary_inventory;
DROP TRIGGER IF EXISTS update_mortuary_body_release_updated_at ON mortuary_body_release;
DROP TRIGGER IF EXISTS update_mortuary_coroner_updated_at ON mortuary_coroner;
DROP TRIGGER IF EXISTS update_mortuary_death_certificate_updated_at ON mortuary_death_certificate;
DROP TRIGGER IF EXISTS update_mortuary_organ_donation_updated_at ON mortuary_organ_donation;
DROP TRIGGER IF EXISTS update_mortuary_forensic_updated_at ON mortuary_forensic;
DROP TRIGGER IF EXISTS update_mortuary_post_mortem_updated_at ON mortuary_post_mortem;
DROP TRIGGER IF EXISTS update_mortuary_identification_updated_at ON mortuary_identification;
DROP TRIGGER IF EXISTS update_mortuary_registration_updated_at ON mortuary_registration;

-- Drop policies
DROP POLICY IF EXISTS tenant_isolation_mortuary_reports ON mortuary_reports;
DROP POLICY IF EXISTS tenant_isolation_mortuary_audit ON mortuary_audit;
DROP POLICY IF EXISTS tenant_isolation_mortuary_staff ON mortuary_staff;
DROP POLICY IF EXISTS tenant_isolation_mortuary_inventory ON mortuary_inventory;
DROP POLICY IF EXISTS tenant_isolation_mortuary_body_release ON mortuary_body_release;
DROP POLICY IF EXISTS tenant_isolation_mortuary_coroner ON mortuary_coroner;
DROP POLICY IF EXISTS tenant_isolation_mortuary_death_certificate ON mortuary_death_certificate;
DROP POLICY IF EXISTS tenant_isolation_mortuary_organ_donation ON mortuary_organ_donation;
DROP POLICY IF EXISTS tenant_isolation_mortuary_forensic ON mortuary_forensic;
DROP POLICY IF EXISTS tenant_isolation_mortuary_post_mortem ON mortuary_post_mortem;
DROP POLICY IF EXISTS tenant_isolation_mortuary_identification ON mortuary_identification;
DROP POLICY IF EXISTS tenant_isolation_mortuary_registration ON mortuary_registration;

-- Drop tables
DROP TABLE IF EXISTS mortuary_reports;
DROP TABLE IF EXISTS mortuary_audit;
DROP TABLE IF EXISTS mortuary_staff;
DROP TABLE IF EXISTS mortuary_inventory;
DROP TABLE IF EXISTS mortuary_body_release;
DROP TABLE IF EXISTS mortuary_coroner;
DROP TABLE IF EXISTS mortuary_death_certificate;
DROP TABLE IF EXISTS mortuary_organ_donation;
DROP TABLE IF EXISTS mortuary_forensic;
DROP TABLE IF EXISTS mortuary_post_mortem;
DROP TABLE IF EXISTS mortuary_identification;
DROP TABLE IF EXISTS mortuary_registration;
