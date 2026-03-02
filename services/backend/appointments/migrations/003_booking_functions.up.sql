-- Performance index for provider time-slot conflict detection
CREATE INDEX IF NOT EXISTS idx_appointments_provider_time
    ON appointments(tenant_id, provider_id, scheduled_at, ends_at)
    WHERE status != 'cancelled';
