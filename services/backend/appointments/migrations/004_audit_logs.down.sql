-- Down migration: Appointments Audit Logs

DROP INDEX IF EXISTS idx_audit_logs_user;
DROP INDEX IF EXISTS idx_audit_logs_action;
DROP INDEX IF EXISTS idx_audit_logs_resource;
DROP INDEX IF EXISTS idx_audit_logs_tenant_created;

DROP TABLE IF EXISTS audit_logs;
