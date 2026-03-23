-- Remove unique constraint and index for idempotency keys
DROP INDEX IF EXISTS idx_patients_idempotency_key;
ALTER TABLE patients DROP CONSTRAINT IF EXISTS unique_patients_tenant_idempotency_key;
