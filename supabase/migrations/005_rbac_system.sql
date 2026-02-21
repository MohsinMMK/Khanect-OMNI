BEGIN;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, slug)
);

CREATE TABLE IF NOT EXISTS public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource TEXT NOT NULL,
  action TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (resource, action)
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role_id UUID NOT NULL,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, user_id, role_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_tenant_id_id_unique
  ON public.profiles(tenant_id, id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_roles_tenant_id_id_unique
  ON public.roles(tenant_id, id);

ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS user_roles_tenant_user_fkey;
ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS user_roles_tenant_role_fkey;

ALTER TABLE public.user_roles
  ADD CONSTRAINT user_roles_tenant_user_fkey
  FOREIGN KEY (tenant_id, user_id)
  REFERENCES public.profiles(tenant_id, id)
  ON DELETE CASCADE;

ALTER TABLE public.user_roles
  ADD CONSTRAINT user_roles_tenant_role_fkey
  FOREIGN KEY (tenant_id, role_id)
  REFERENCES public.roles(tenant_id, id)
  ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_roles_tenant_id
  ON public.roles(tenant_id);

CREATE INDEX IF NOT EXISTS idx_roles_tenant_slug
  ON public.roles(tenant_id, slug);

CREATE INDEX IF NOT EXISTS idx_permissions_resource_action
  ON public.permissions(resource, action);

CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id
  ON public.role_permissions(permission_id);

CREATE INDEX IF NOT EXISTS idx_user_roles_tenant_user
  ON public.user_roles(tenant_id, user_id);

CREATE INDEX IF NOT EXISTS idx_user_roles_tenant_role
  ON public.user_roles(tenant_id, role_id);

CREATE INDEX IF NOT EXISTS idx_user_roles_assigned_by
  ON public.user_roles(assigned_by);

REVOKE ALL ON TABLE public.roles FROM anon;
REVOKE ALL ON TABLE public.permissions FROM anon;
REVOKE ALL ON TABLE public.role_permissions FROM anon;
REVOKE ALL ON TABLE public.user_roles FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.roles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.permissions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.role_permissions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_roles TO authenticated;

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles FORCE ROW LEVEL SECURITY;

ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions FORCE ROW LEVEL SECURITY;

ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions FORCE ROW LEVEL SECURITY;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS roles_select_tenant_isolation ON public.roles;
DROP POLICY IF EXISTS roles_insert_tenant_isolation ON public.roles;
DROP POLICY IF EXISTS roles_update_tenant_isolation ON public.roles;
DROP POLICY IF EXISTS roles_delete_tenant_isolation ON public.roles;

CREATE POLICY roles_select_tenant_isolation
ON public.roles
FOR SELECT
TO authenticated
USING (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

CREATE POLICY roles_insert_tenant_isolation
ON public.roles
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

CREATE POLICY roles_update_tenant_isolation
ON public.roles
FOR UPDATE
TO authenticated
USING (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
)
WITH CHECK (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

CREATE POLICY roles_delete_tenant_isolation
ON public.roles
FOR DELETE
TO authenticated
USING (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

DROP POLICY IF EXISTS permissions_select_all_authenticated ON public.permissions;
DROP POLICY IF EXISTS permissions_insert_super_admin_only ON public.permissions;
DROP POLICY IF EXISTS permissions_update_super_admin_only ON public.permissions;
DROP POLICY IF EXISTS permissions_delete_super_admin_only ON public.permissions;

CREATE POLICY permissions_select_all_authenticated
ON public.permissions
FOR SELECT
TO authenticated
USING (TRUE);

CREATE POLICY permissions_insert_super_admin_only
ON public.permissions
FOR INSERT
TO authenticated
WITH CHECK (public.is_super_admin());

CREATE POLICY permissions_update_super_admin_only
ON public.permissions
FOR UPDATE
TO authenticated
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

CREATE POLICY permissions_delete_super_admin_only
ON public.permissions
FOR DELETE
TO authenticated
USING (public.is_super_admin());

DROP POLICY IF EXISTS role_permissions_select_tenant_isolation ON public.role_permissions;
DROP POLICY IF EXISTS role_permissions_insert_tenant_isolation ON public.role_permissions;
DROP POLICY IF EXISTS role_permissions_update_tenant_isolation ON public.role_permissions;
DROP POLICY IF EXISTS role_permissions_delete_tenant_isolation ON public.role_permissions;

CREATE POLICY role_permissions_select_tenant_isolation
ON public.role_permissions
FOR SELECT
TO authenticated
USING (
  public.is_super_admin()
  OR EXISTS (
    SELECT 1
    FROM public.roles r
    WHERE r.id = role_permissions.role_id
      AND r.tenant_id = public.get_my_tenant_id()
  )
);

CREATE POLICY role_permissions_insert_tenant_isolation
ON public.role_permissions
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_super_admin()
  OR EXISTS (
    SELECT 1
    FROM public.roles r
    WHERE r.id = role_permissions.role_id
      AND r.tenant_id = public.get_my_tenant_id()
  )
);

CREATE POLICY role_permissions_update_tenant_isolation
ON public.role_permissions
FOR UPDATE
TO authenticated
USING (
  public.is_super_admin()
  OR EXISTS (
    SELECT 1
    FROM public.roles r
    WHERE r.id = role_permissions.role_id
      AND r.tenant_id = public.get_my_tenant_id()
  )
)
WITH CHECK (
  public.is_super_admin()
  OR EXISTS (
    SELECT 1
    FROM public.roles r
    WHERE r.id = role_permissions.role_id
      AND r.tenant_id = public.get_my_tenant_id()
  )
);

CREATE POLICY role_permissions_delete_tenant_isolation
ON public.role_permissions
FOR DELETE
TO authenticated
USING (
  public.is_super_admin()
  OR EXISTS (
    SELECT 1
    FROM public.roles r
    WHERE r.id = role_permissions.role_id
      AND r.tenant_id = public.get_my_tenant_id()
  )
);

DROP POLICY IF EXISTS user_roles_select_tenant_isolation ON public.user_roles;
DROP POLICY IF EXISTS user_roles_insert_tenant_isolation ON public.user_roles;
DROP POLICY IF EXISTS user_roles_update_tenant_isolation ON public.user_roles;
DROP POLICY IF EXISTS user_roles_delete_tenant_isolation ON public.user_roles;

CREATE POLICY user_roles_select_tenant_isolation
ON public.user_roles
FOR SELECT
TO authenticated
USING (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

CREATE POLICY user_roles_insert_tenant_isolation
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

CREATE POLICY user_roles_update_tenant_isolation
ON public.user_roles
FOR UPDATE
TO authenticated
USING (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
)
WITH CHECK (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

CREATE POLICY user_roles_delete_tenant_isolation
ON public.user_roles
FOR DELETE
TO authenticated
USING (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

COMMIT;
