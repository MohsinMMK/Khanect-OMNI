DROP POLICY IF EXISTS tenant_isolation_voice_sessions ON voice_sessions;
DROP POLICY IF EXISTS tenant_isolation_agent_audit_logs ON agent_audit_logs;

ALTER TABLE IF EXISTS voice_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS agent_audit_logs DISABLE ROW LEVEL SECURITY;
