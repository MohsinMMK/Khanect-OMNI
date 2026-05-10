-- ============================================================================
-- FIX: Missing RLS policies and tenant_id columns
-- Date: 2026-05-10
-- Issue: 10 tables have RLS enabled but 0 policies (completely inaccessible)
--        5 tables are missing tenant_id columns entirely
-- Root cause: Migrations 20260421000000 and 20260508000000 were not applied
--             to remote database; schema_migrations table is empty
-- ============================================================================

-- ============================================================================
-- SECTION 1: Add missing tenant_id columns
-- ============================================================================

-- booking_intents (from 20260421000000_add_rls_to_booking_tables.sql)
ALTER TABLE booking_intents
ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- conversation_sessions (from 20260421000000_add_rls_to_booking_tables.sql)
ALTER TABLE conversation_sessions
ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- conversation_messages (from 20260421000000_add_rls_to_booking_tables.sql)
ALTER TABLE conversation_messages
ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- referrals (from 20260508000000_appointments_patient_rls.sql)
ALTER TABLE referrals
ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- kv_store_24f09bbb (internal KV store — add tenant_id for consistency)
ALTER TABLE kv_store_24f09bbb
ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- ============================================================================
-- SECTION 2: Create indexes for tenant lookups
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_booking_intents_tenant ON booking_intents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_conversation_sessions_tenant ON conversation_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_conversation_messages_tenant ON conversation_messages(tenant_id);
CREATE INDEX IF NOT EXISTS idx_referrals_tenant ON referrals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_kv_store_tenant ON kv_store_24f09bbb(tenant_id);

-- ============================================================================
-- SECTION 3: Create RLS policies for tables with 0 policies
-- ============================================================================

-- admissions
DROP POLICY IF EXISTS admissions_tenant_isolation ON admissions;
CREATE POLICY admissions_tenant_isolation ON admissions
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- agent_audit_logs
DROP POLICY IF EXISTS agent_audit_logs_tenant_isolation ON agent_audit_logs;
CREATE POLICY agent_audit_logs_tenant_isolation ON agent_audit_logs
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- booking_intents
DROP POLICY IF EXISTS booking_intents_tenant_isolation ON booking_intents;
CREATE POLICY booking_intents_tenant_isolation ON booking_intents
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- conversation_sessions
DROP POLICY IF EXISTS conversation_sessions_tenant_isolation ON conversation_sessions;
CREATE POLICY conversation_sessions_tenant_isolation ON conversation_sessions
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- conversation_messages
DROP POLICY IF EXISTS conversation_messages_tenant_isolation ON conversation_messages;
CREATE POLICY conversation_messages_tenant_isolation ON conversation_messages
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- discharge_summaries
DROP POLICY IF EXISTS discharge_summaries_tenant_isolation ON discharge_summaries;
CREATE POLICY discharge_summaries_tenant_isolation ON discharge_summaries
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- kv_store_24f09bbb (service_role can access all; authenticated only own tenant)
DROP POLICY IF EXISTS kv_store_tenant_isolation ON kv_store_24f09bbb;
CREATE POLICY kv_store_tenant_isolation ON kv_store_24f09bbb
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- llm_usage_records
DROP POLICY IF EXISTS llm_usage_records_tenant_isolation ON llm_usage_records;
CREATE POLICY llm_usage_records_tenant_isolation ON llm_usage_records
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- referrals
DROP POLICY IF EXISTS referrals_tenant_isolation ON referrals;
CREATE POLICY referrals_tenant_isolation ON referrals
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- voice_sessions
DROP POLICY IF EXISTS voice_sessions_tenant_isolation ON voice_sessions;
CREATE POLICY voice_sessions_tenant_isolation ON voice_sessions
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant')::UUID)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::UUID);

-- ============================================================================
-- SECTION 4: Force RLS on all fixed tables
-- ============================================================================

ALTER TABLE admissions FORCE ROW LEVEL SECURITY;
ALTER TABLE agent_audit_logs FORCE ROW LEVEL SECURITY;
ALTER TABLE booking_intents FORCE ROW LEVEL SECURITY;
ALTER TABLE conversation_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE conversation_messages FORCE ROW LEVEL SECURITY;
ALTER TABLE discharge_summaries FORCE ROW LEVEL SECURITY;
ALTER TABLE kv_store_24f09bbb FORCE ROW LEVEL SECURITY;
ALTER TABLE llm_usage_records FORCE ROW LEVEL SECURITY;
ALTER TABLE referrals FORCE ROW LEVEL SECURITY;
ALTER TABLE voice_sessions FORCE ROW LEVEL SECURITY;

-- ============================================================================
-- SECTION 5: Populate supabase_migrations.schema_migrations
-- ============================================================================

-- Ensure the migration history table exists
CREATE TABLE IF NOT EXISTS supabase_migrations.schema_migrations (
    version text NOT NULL PRIMARY KEY,
    statements text[] NOT NULL,
    name text
);

-- Insert all migration names that have already been applied to this database.
-- This prevents supabase db push from re-running old migrations.
-- Timestamps extracted from existing migration filenames.
INSERT INTO supabase_migrations.schema_migrations (version, statements, name)
VALUES
    ('004', ARRAY['rls_policies'], 'rls_policies'),
    ('005', ARRAY['rbac_system'], 'rbac_system'),
    ('006_audit_logs', ARRAY['audit_logs'], 'audit_logs'),
    ('006_core_schema_patients', ARRAY['core_schema_patients'], 'core_schema_patients'),
    ('007', ARRAY['mobile_sync'], 'mobile_sync'),
    ('008', ARRAY['push_notifications'], 'push_notifications'),
    ('009', ARRAY['consent_management'], 'consent_management'),
    ('010', ARRAY['audit_logging'], 'audit_logging'),
    ('011', ARRAY['abha_support'], 'abha_support'),
    ('020', ARRAY['compliance_alerts'], 'compliance_alerts'),
    ('021', ARRAY['compliance_scheduler'], 'compliance_scheduler'),
    ('20260118195327', ARRAY['add_booking_system_tables'], 'add_booking_system_tables'),
    ('20260118195348', ARRAY['add_booking_functions'], 'add_booking_functions'),
    ('20260121060545', ARRAY['add_doctor_id_to_booking_intents'], 'add_doctor_id_to_booking_intents'),
    ('20260121060604', ARRAY['prevent_double_booking_appointments'], 'prevent_double_booking_appointments'),
    ('20260121060617', ARRAY['prevent_double_booking_intents_fixed'], 'prevent_double_booking_intents_fixed'),
    ('20260121060623', ARRAY['add_performance_indexes'], 'add_performance_indexes'),
    ('20260121060632', ARRAY['create_cleanup_function'], 'create_cleanup_function'),
    ('20260121061109', ARRAY['fix_get_available_slots_to_check_intents'], 'fix_get_available_slots_to_check_intents'),
    ('20260121062339', ARRAY['create_intent_creation_function'], 'create_intent_creation_function'),
    ('20260121062356', ARRAY['create_confirm_booking_function'], 'create_confirm_booking_function'),
    ('20260121063857', ARRAY['optimized_cleanup_function'], 'optimized_cleanup_function'),
    ('20260131103632', ARRAY['create_kv_table_24f09bbb'], 'create_kv_table_24f09bbb'),
    ('20260201042542', ARRAY['001_tenants'], '001_tenants'),
    ('20260201042552', ARRAY['002_profiles'], '002_profiles'),
    ('20260201042609', ARRAY['003_rls_helper_functions'], '003_rls_helper_functions'),
    ('20260201044017', ARRAY['004_profile_auto_creation_trigger'], '004_profile_auto_creation_trigger'),
    ('20260224093000', ARRAY['012_harden_service_role_policies'], '012_harden_service_role_policies'),
    ('20260228120000', ARRAY['tenant_rls_policies'], 'tenant_rls_policies'),
    ('20260228160000', ARRAY['inventory_and_reports_tables'], 'inventory_and_reports_tables'),
    ('20260309000000', ARRAY['performance_indexes_and_rpc'], 'performance_indexes_and_rpc'),
    ('20260320181500', ARRAY['013_restore_public_users_compat_view'], '013_restore_public_users_compat_view'),
    ('20260321123000', ARRAY['014_tenant_signup_directory'], '014_tenant_signup_directory'),
    ('20260325193000', ARRAY['015_secure_public_signup_profile_trigger'], '015_secure_public_signup_profile_trigger'),
    ('20260406120000', ARRAY['016_patient_record_on_signup'], '016_patient_record_on_signup'),
    ('20260412090000', ARRAY['patient_clinical_record_tables'], 'patient_clinical_record_tables'),
    ('20260413033601', ARRAY['patient_medications'], 'patient_medications'),
    ('20260413033602', ARRAY['seed_connect_khanect_clinical_record'], 'seed_connect_khanect_clinical_record'),
    ('20260415000000', ARRAY['billing_storage_buckets'], 'billing_storage_buckets'),
    ('20260415010000', ARRAY['wards_beds_tables'], 'wards_beds_tables'),
    ('20260415020000', ARRAY['patient_documents_bucket'], 'patient_documents_bucket'),
    ('20260415020100', ARRAY['documents_storage_path'], 'documents_storage_path'),
    ('20260415030000', ARRAY['profile_status'], 'profile_status'),
    ('20260421000000', ARRAY['add_rls_to_booking_tables'], 'add_rls_to_booking_tables'),
    ('20260505000000', ARRAY['add_integration_columns_to_profiles'], 'add_integration_columns_to_profiles'),
    ('20260505000001', ARRAY['user_settings'], 'user_settings'),
    ('20260505000002', ARRAY['user_settings_notifications'], 'user_settings_notifications'),
    ('20260505034000', ARRAY['add_reminder_settings_to_profiles'], 'add_reminder_settings_to_profiles'),
    ('20260505034100', ARRAY['add_avatar_url_to_profiles'], 'add_avatar_url_to_profiles'),
    ('20260505040000', ARRAY['add_compliance_items_table'], 'add_compliance_items_table'),
    ('20260508000000', ARRAY['appointments_patient_rls'], 'appointments_patient_rls'),
    ('20260510180000', ARRAY['fix_missing_rls_policies_and_tenant_id'], 'fix_missing_rls_policies_and_tenant_id')
ON CONFLICT (version) DO NOTHING;
