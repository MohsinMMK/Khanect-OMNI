-- Tenant table for multi-tenant isolation
CREATE TABLE tenants (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                TEXT NOT NULL,
    slug                TEXT UNIQUE NOT NULL,
    brand_color         TEXT DEFAULT '#F5B8DB',
    logo_url            TEXT,
    features_enabled    JSONB DEFAULT '{}',
    subscription_status TEXT DEFAULT 'active',
    created_at          TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_tenants_slug ON tenants(slug);

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON tenants
    USING (id = current_setting('app.current_tenant')::UUID);
