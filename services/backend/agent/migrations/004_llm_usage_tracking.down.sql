-- Migration: LLM Usage Tracking (Rollback)
-- Created: 2026-03-12

DROP MATERIALIZED VIEW IF EXISTS llm_usage_daily_summary;

DROP INDEX IF EXISTS idx_llm_usage_uncached;
DROP INDEX IF EXISTS idx_llm_usage_feature;
DROP INDEX IF EXISTS idx_llm_usage_correlation;
DROP INDEX IF EXISTS idx_llm_usage_session;
DROP INDEX IF EXISTS idx_llm_usage_tenant_provider;
DROP INDEX IF EXISTS idx_llm_usage_tenant_created;

DROP TABLE IF EXISTS llm_usage_records;
