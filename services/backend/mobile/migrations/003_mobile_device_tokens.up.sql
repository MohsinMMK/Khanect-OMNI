CREATE TABLE IF NOT EXISTS mobile_device_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    hospital_id UUID NOT NULL,
    token_hash TEXT UNIQUE NOT NULL,
    device_id TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    revoked_at TIMESTAMPTZ
);

CREATE INDEX idx_mobile_device_tokens_user_id ON mobile_device_tokens(user_id);
CREATE INDEX idx_mobile_device_tokens_token_hash ON mobile_device_tokens(token_hash);
