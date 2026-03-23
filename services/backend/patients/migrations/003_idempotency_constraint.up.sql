-- Add unique constraint for idempotency keys per tenant
ALTER TABLE patients 
    ADD CONSTRAINT unique_patients_tenant_idempotency_key 
    UNIQUE (tenant_id, idempotency_key);

-- Add index for idempotency key lookups
CREATE INDEX idx_patients_idempotency_key 
    ON patients(tenant_id, idempotency_key) 
    WHERE idempotency_key IS NOT NULL;

COMMENT ON CONSTRAINT unique_patients_tenant_idempotency_key ON patients 
    IS 'Ensures idempotency keys are unique per tenant for patient creation';
