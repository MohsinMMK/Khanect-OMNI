-- Enable Row Level Security on mobile_device_tokens
ALTER TABLE IF EXISTS mobile_device_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS mobile_device_tokens FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_mobile_device_tokens ON mobile_device_tokens;
CREATE POLICY tenant_isolation_mobile_device_tokens ON mobile_device_tokens
    FOR ALL TO encore_backend
    USING (hospital_id = current_setting('app.current_tenant')::UUID);
