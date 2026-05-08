-- Revert: Disable RLS policy on audit_logs

DROP POLICY IF EXISTS tenant_isolation_audit_logs ON audit_logs;

ALTER TABLE IF EXISTS audit_logs NO FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS audit_logs DISABLE ROW LEVEL SECURITY;
