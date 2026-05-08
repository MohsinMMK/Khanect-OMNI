-- Migration: Enable RLS on audit_logs
-- Description: Tenant isolation for audit trail

ALTER TABLE IF EXISTS audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS audit_logs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_audit_logs ON audit_logs;

CREATE POLICY tenant_isolation_audit_logs ON audit_logs
  FOR ALL TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);
