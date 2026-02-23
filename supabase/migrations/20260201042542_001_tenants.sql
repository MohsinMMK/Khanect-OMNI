CREATE TABLE public.tenants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    brand_color TEXT DEFAULT '#F5B8DB',
    logo_url TEXT,
    features_enabled JSONB DEFAULT '{}',
    subscription_status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_tenants_slug ON public.tenants(slug);;
