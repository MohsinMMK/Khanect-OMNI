-- Add tenant_id column
ALTER TABLE IF EXISTS referrals ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- Backfill tenant_id from from_hospital_id (assumes hospital_id maps to tenant)
UPDATE referrals SET tenant_id = from_hospital_id WHERE tenant_id IS NULL;

-- Make tenant_id NOT NULL after backfill
ALTER TABLE IF EXISTS referrals ALTER COLUMN tenant_id SET NOT NULL;

-- Enable RLS
ALTER TABLE IF EXISTS referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS referrals FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_referrals ON referrals;
CREATE POLICY tenant_isolation_referrals ON referrals
  FOR ALL TO encore_backend
  USING (tenant_id = current_setting('app.current_tenant')::UUID);
