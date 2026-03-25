BEGIN;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_public_tenant_id UUID;
  v_trusted_tenant_id UUID;
  v_effective_tenant_id UUID;
  v_effective_role TEXT;
  v_is_public_signup_tenant BOOLEAN;
BEGIN
  v_public_tenant_id := NULLIF(NEW.raw_user_meta_data->>'tenant_id', '')::UUID;
  v_trusted_tenant_id := NULLIF(NEW.raw_app_meta_data->>'tenant_id', '')::UUID;
  v_effective_tenant_id := COALESCE(v_trusted_tenant_id, v_public_tenant_id);

  IF v_effective_tenant_id IS NULL THEN
    RAISE EXCEPTION 'signup tenant is required';
  END IF;

  IF v_trusted_tenant_id IS NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.tenants AS tenant
      WHERE tenant.id = v_public_tenant_id
        AND COALESCE(tenant.is_active, true) = true
        AND COALESCE(tenant.suspend, false) = false
        AND tenant.slug IS NOT NULL
    )
    INTO v_is_public_signup_tenant;

    IF NOT v_is_public_signup_tenant THEN
      RAISE EXCEPTION 'signup tenant is not available';
    END IF;
  END IF;

  v_effective_role := COALESCE(NULLIF(NEW.raw_app_meta_data->>'role', ''), 'patient');

  IF v_effective_role NOT IN ('patient', 'staff', 'provider', 'admin', 'facilities', 'fulfillment') THEN
    RAISE EXCEPTION 'profile role is invalid';
  END IF;

  INSERT INTO public.profiles (id, tenant_id, full_name, role)
  VALUES (
    NEW.id,
    v_effective_tenant_id,
    NEW.raw_user_meta_data->>'full_name',
    v_effective_role
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

COMMIT;
