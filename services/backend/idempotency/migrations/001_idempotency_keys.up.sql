-- Idempotency keys table for deduplication of API requests
CREATE TABLE idempotency_keys (
    id              BIGSERIAL PRIMARY KEY,
    key             VARCHAR(200) NOT NULL,
    tenant_id       UUID NOT NULL,
    user_id         UUID,
    operation       VARCHAR(100) NOT NULL,      -- e.g., "patient:create", "inventory:create"
    resource_type   VARCHAR(50) NOT NULL,       -- e.g., "patient", "inventory_item"
    resource_id     UUID,                       -- ID of created resource (set when completed)
    status          VARCHAR(20) NOT NULL DEFAULT 'pending', -- "pending", "completed", "failed"
    request_hash    VARCHAR(64),                -- Hash of request body for verification
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at      TIMESTAMPTZ NOT NULL,       -- Keys expire after 24 hours
    
    -- Constraints
    CONSTRAINT unique_key_per_tenant UNIQUE (tenant_id, key),
    CONSTRAINT valid_status CHECK (status IN ('pending', 'completed', 'failed'))
);

-- Indexes for efficient lookups
CREATE INDEX idx_idempotency_keys_key ON idempotency_keys(key);
CREATE INDEX idx_idempotency_keys_tenant ON idempotency_keys(tenant_id);
CREATE INDEX idx_idempotency_keys_expires ON idempotency_keys(expires_at);
CREATE INDEX idx_idempotency_keys_status ON idempotency_keys(tenant_id, status);
CREATE INDEX idx_idempotency_keys_resource ON idempotency_keys(resource_type, resource_id) 
    WHERE resource_id IS NOT NULL;

-- Partial index for active (non-expired) keys
CREATE INDEX idx_idempotency_keys_active ON idempotency_keys(key, tenant_id) 
    WHERE expires_at > NOW();

-- Enable row level security
ALTER TABLE idempotency_keys ENABLE ROW LEVEL SECURITY;

-- Tenant isolation policy
CREATE POLICY idempotency_keys_tenant_isolation ON idempotency_keys
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Comments
COMMENT ON TABLE idempotency_keys IS 'Stores idempotency keys for API request deduplication';
COMMENT ON COLUMN idempotency_keys.key IS 'Unique idempotency key provided by client';
COMMENT ON COLUMN idempotency_keys.operation IS 'Operation type for scoping and debugging';
COMMENT ON COLUMN idempotency_keys.resource_id IS 'ID of the resource created by this request';
COMMENT ON COLUMN idempotency_keys.status IS 'Current status: pending, completed, or failed';
COMMENT ON COLUMN idempotency_keys.expires_at IS 'Key expiration time (typically 24 hours after creation)';
