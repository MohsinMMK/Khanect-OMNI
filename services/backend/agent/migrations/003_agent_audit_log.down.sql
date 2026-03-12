-- Migration: Agent Audit Log (Rollback)
-- Created: 2026-03-12

DROP INDEX IF EXISTS idx_agent_audit_logs_escalations;
DROP INDEX IF EXISTS idx_agent_audit_logs_user;
DROP INDEX IF EXISTS idx_agent_audit_logs_action_type;
DROP INDEX IF EXISTS idx_agent_audit_logs_correlation;
DROP INDEX IF EXISTS idx_agent_audit_logs_session;
DROP INDEX IF EXISTS idx_agent_audit_logs_tenant_created;

DROP TABLE IF EXISTS agent_audit_logs;
