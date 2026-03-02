-- Profiles table and RLS helper functions
CREATE TABLE profiles (
    id             UUID PRIMARY KEY,
    tenant_id      UUID NOT NULL,
    full_name      TEXT,
    role           TEXT DEFAULT 'staff',
    is_super_admin BOOLEAN DEFAULT FALSE,
    created_at     TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_profiles_tenant ON profiles(tenant_id);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_tenant_isolation ON profiles
    USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Helper function: get current user's tenant ID
CREATE OR REPLACE FUNCTION get_my_tenant_id() RETURNS UUID AS $$
BEGIN
    RETURN (
        SELECT tenant_id
        FROM profiles
        WHERE id = current_setting('app.current_user')::UUID
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: check if current user is super admin
CREATE OR REPLACE FUNCTION is_super_admin() RETURNS BOOLEAN AS $$
BEGIN
    RETURN COALESCE(
        (SELECT is_super_admin FROM profiles WHERE id = current_setting('app.current_user')::UUID),
        FALSE
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
