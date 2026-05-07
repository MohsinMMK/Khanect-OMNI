CREATE TABLE IF NOT EXISTS mobile_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    hospital_id UUID NOT NULL,
    event_type TEXT NOT NULL,
    device_id TEXT,
    success BOOLEAN NOT NULL DEFAULT false,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_mobile_audit_logs_user_id ON mobile_audit_logs(user_id);
CREATE INDEX idx_mobile_audit_logs_created_at ON mobile_audit_logs(created_at);
