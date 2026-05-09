-- Drop triggers first
DROP TRIGGER IF EXISTS update_research_studies_updated_at ON research_studies;
DROP TRIGGER IF EXISTS update_research_participants_updated_at ON research_participants;
DROP TRIGGER IF EXISTS update_research_consent_updated_at ON research_informed_consent;
DROP TRIGGER IF EXISTS update_research_adverse_updated_at ON research_adverse_events;
DROP TRIGGER IF EXISTS update_research_randomization_updated_at ON research_randomization;
DROP TRIGGER IF EXISTS update_research_regulatory_updated_at ON research_regulatory_submissions;
DROP TRIGGER IF EXISTS update_research_data_collection_updated_at ON research_data_collection;
DROP TRIGGER IF EXISTS update_research_protocols_updated_at ON research_protocols;
DROP TRIGGER IF EXISTS update_research_ethics_updated_at ON research_ethics_approval;
DROP TRIGGER IF EXISTS update_research_publications_updated_at ON research_publications;
DROP TRIGGER IF EXISTS update_research_grants_updated_at ON research_grants;

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON research_studies;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_participants;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_informed_consent;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_adverse_events;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_randomization;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_regulatory_submissions;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_data_collection;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_protocols;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_ethics_approval;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_publications;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_grants;
DROP POLICY IF EXISTS tenant_isolation_policy ON research_analytics;

-- Drop tables
DROP TABLE IF EXISTS research_analytics;
DROP TABLE IF EXISTS research_grants;
DROP TABLE IF EXISTS research_publications;
DROP TABLE IF EXISTS research_ethics_approval;
DROP TABLE IF EXISTS research_protocols;
DROP TABLE IF EXISTS research_data_collection;
DROP TABLE IF EXISTS research_regulatory_submissions;
DROP TABLE IF EXISTS research_randomization;
DROP TABLE IF EXISTS research_adverse_events;
DROP TABLE IF EXISTS research_informed_consent;
DROP TABLE IF EXISTS research_participants;
DROP TABLE IF EXISTS research_studies;
