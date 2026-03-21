BEGIN;

-- Self-hosted Supabase already creates public.tenants for internal services.
-- Extend that table with the app-facing tenant fields the web auth flow expects.
ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS plan_type TEXT DEFAULT 'trial',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT false;

ALTER TABLE public.tenants
  ALTER COLUMN inserted_at SET DEFAULT timezone('utc', now()),
  ALTER COLUMN updated_at SET DEFAULT timezone('utc', now());

UPDATE public.tenants
SET slug = COALESCE(
  NULLIF(
    trim(
      BOTH '-'
      FROM lower(
        regexp_replace(
          coalesce(nullif(external_id, ''), nullif(name, ''), id::text),
          '[^a-zA-Z0-9]+',
          '-',
          'g'
        )
      )
    ),
    ''
  ),
  left(id::text, 8)
)
WHERE slug IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_tenants_slug ON public.tenants(slug) WHERE slug IS NOT NULL;

-- Bootstrap the signup directory when the tenant catalog is empty.
INSERT INTO public.tenants (
  id,
  name,
  external_id,
  slug,
  is_active,
  is_verified,
  inserted_at,
  updated_at
)
SELECT
  gen_random_uuid(),
  'Khanect Omni Health',
  'khanect-omni-health',
  'khanect-omni-health',
  true,
  true,
  timezone('utc', now()),
  timezone('utc', now())
WHERE NOT EXISTS (
  SELECT 1 FROM public.tenants
);

CREATE OR REPLACE FUNCTION public.list_signup_tenants()
RETURNS TABLE (
  id UUID,
  name TEXT,
  slug TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    tenant.id,
    tenant.name,
    tenant.slug
  FROM public.tenants AS tenant
  WHERE COALESCE(tenant.is_active, true) = true
    AND COALESCE(tenant.suspend, false) = false
    AND tenant.slug IS NOT NULL
  ORDER BY tenant.name NULLS LAST, tenant.id;
$$;

REVOKE ALL ON FUNCTION public.list_signup_tenants() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_signup_tenants() TO anon, authenticated, service_role;

COMMIT;
