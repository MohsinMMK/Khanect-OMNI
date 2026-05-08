ALTER TABLE IF EXISTS voice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS agent_audit_logs ENABLE ROW LEVEL SECURITY;

ALTER TABLE IF EXISTS voice_sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS agent_audit_logs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_voice_sessions ON voice_sessions;
DROP POLICY IF EXISTS tenant_isolation_agent_audit_logs ON agent_audit_logs;

CREATE POLICY tenant_isolation_voice_sessions ON voice_sessions
  FOR ALL TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);

CREATE POLICY tenant_isolation_agent_audit_logs ON agent_audit_logs
  FOR ALL TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);
