BEGIN;

-- Ensure authenticated users can execute tenant helper functions used by RLS.
GRANT EXECUTE ON FUNCTION public.get_my_tenant_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- Base table privileges (RLS remains the primary enforcement boundary).
REVOKE ALL ON TABLE public.tenants FROM anon;
REVOKE ALL ON TABLE public.profiles FROM anon;

GRANT SELECT ON TABLE public.tenants TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenants FORCE ROW LEVEL SECURITY;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenants_select_tenant_isolation ON public.tenants;
DROP POLICY IF EXISTS tenants_insert_super_admin_only ON public.tenants;
DROP POLICY IF EXISTS tenants_update_tenant_isolation ON public.tenants;
DROP POLICY IF EXISTS tenants_delete_super_admin_only ON public.tenants;

CREATE POLICY tenants_select_tenant_isolation
ON public.tenants
FOR SELECT
TO authenticated
USING (
  public.is_super_admin()
  OR id = public.get_my_tenant_id()
);

CREATE POLICY tenants_insert_super_admin_only
ON public.tenants
FOR INSERT
TO authenticated
WITH CHECK (public.is_super_admin());

CREATE POLICY tenants_update_tenant_isolation
ON public.tenants
FOR UPDATE
TO authenticated
USING (
  public.is_super_admin()
  OR id = public.get_my_tenant_id()
)
WITH CHECK (
  public.is_super_admin()
  OR id = public.get_my_tenant_id()
);

CREATE POLICY tenants_delete_super_admin_only
ON public.tenants
FOR DELETE
TO authenticated
USING (public.is_super_admin());

DROP POLICY IF EXISTS profiles_select_tenant_isolation ON public.profiles;
DROP POLICY IF EXISTS profiles_insert_own_tenant_or_super_admin ON public.profiles;
DROP POLICY IF EXISTS profiles_update_own_tenant_or_super_admin ON public.profiles;
DROP POLICY IF EXISTS profiles_delete_super_admin_only ON public.profiles;

CREATE POLICY profiles_select_tenant_isolation
ON public.profiles
FOR SELECT
TO authenticated
USING (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

CREATE POLICY profiles_insert_own_tenant_or_super_admin
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_super_admin()
  OR (
    id = auth.uid()
    AND tenant_id = public.get_my_tenant_id()
  )
);

CREATE POLICY profiles_update_own_tenant_or_super_admin
ON public.profiles
FOR UPDATE
TO authenticated
USING (
  public.is_super_admin()
  OR (
    id = auth.uid()
    AND tenant_id = public.get_my_tenant_id()
  )
)
WITH CHECK (
  public.is_super_admin()
  OR (
    id = auth.uid()
    AND tenant_id = public.get_my_tenant_id()
  )
);

CREATE POLICY profiles_delete_super_admin_only
ON public.profiles
FOR DELETE
TO authenticated
USING (public.is_super_admin());

COMMIT;
