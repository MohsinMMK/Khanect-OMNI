DROP POLICY IF EXISTS tenant_isolation_mobile_device_tokens ON mobile_device_tokens;
ALTER TABLE IF EXISTS mobile_device_tokens NO FORCE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS mobile_device_tokens DISABLE ROW LEVEL SECURITY;
