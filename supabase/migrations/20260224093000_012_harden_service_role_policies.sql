-- Migration: Harden service-role-only write policies for compliance tables
-- Description: Tightens permissive INSERT/UPDATE/DELETE policies in push, consent, and audit logs
-- Created: 2026-02-24

-- Push notification queue should only be mutated by service role workers.
DROP POLICY IF EXISTS push_queue_insert_service ON push_notification_queue;
CREATE POLICY push_queue_insert_service ON push_notification_queue
    FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

DROP POLICY IF EXISTS push_queue_update_service ON push_notification_queue;
CREATE POLICY push_queue_update_service ON push_notification_queue
    FOR UPDATE
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

DROP POLICY IF EXISTS push_queue_delete_service ON push_notification_queue;
CREATE POLICY push_queue_delete_service ON push_notification_queue
    FOR DELETE
    USING (auth.role() = 'service_role');

-- Consent and data access audit records should be immutable and server-owned.
DROP POLICY IF EXISTS consent_audit_insert ON consent_audit_log;
CREATE POLICY consent_audit_insert ON consent_audit_log
    FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

DROP POLICY IF EXISTS data_access_insert ON data_access_log;
CREATE POLICY data_access_insert ON data_access_log
    FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

-- Global audit log writes must come from controlled backend contexts only.
DROP POLICY IF EXISTS audit_log_insert ON audit_log;
CREATE POLICY audit_log_insert ON audit_log
    FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

