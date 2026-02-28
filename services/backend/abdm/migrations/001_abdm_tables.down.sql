-- Rollback migration for ABDM tables
-- Phase 17: ABDM Adapter Core Implementation

-- Drop triggers
DROP TRIGGER IF EXISTS update_consent_artifacts_updated_at ON abdm_consent_artifacts;
DROP TRIGGER IF EXISTS update_abha_records_updated_at ON abdm_abha_records;

-- Drop tables (will cascade drop policies and indexes)
DROP TABLE IF EXISTS abdm_callback_logs;
DROP TABLE IF EXISTS abdm_consent_artifacts;
DROP TABLE IF EXISTS abdm_abha_records;

-- Drop trigger function
DROP FUNCTION IF EXISTS update_updated_at_column();
