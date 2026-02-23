BEGIN;

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE SET NULL,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role TEXT,
  actor_is_super_admin BOOLEAN NOT NULL DEFAULT FALSE,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  outcome TEXT NOT NULL CHECK (outcome IN ('success', 'denied', 'failure')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_id
  ON public.audit_logs(tenant_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_id
  ON public.audit_logs(actor_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_action_resource
  ON public.audit_logs(action, resource);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON public.audit_logs(created_at DESC);

REVOKE ALL ON TABLE public.audit_logs FROM anon;
GRANT SELECT, INSERT ON TABLE public.audit_logs TO authenticated;

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS audit_logs_select_tenant_isolation ON public.audit_logs;
DROP POLICY IF EXISTS audit_logs_insert_tenant_isolation ON public.audit_logs;

CREATE POLICY audit_logs_select_tenant_isolation
ON public.audit_logs
FOR SELECT
TO authenticated
USING (
  public.is_super_admin()
  OR tenant_id = public.get_my_tenant_id()
);

CREATE POLICY audit_logs_insert_tenant_isolation
ON public.audit_logs
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_super_admin()
  OR (
    tenant_id = public.get_my_tenant_id()
    AND (actor_id IS NULL OR actor_id = auth.uid())
  )
);

COMMIT;
