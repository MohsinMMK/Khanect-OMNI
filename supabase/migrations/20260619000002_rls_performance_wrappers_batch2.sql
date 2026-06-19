-- RLS performance batch 2: wrap bare auth.uid() with (select auth.uid()).
-- https://supabase.com/docs/guides/database/postgres/row-level-security#performance

-- profiles
DROP POLICY IF EXISTS profiles_insert_own_tenant_or_super_admin ON public.profiles;
DROP POLICY IF EXISTS profiles_update_own_tenant_or_super_admin ON public.profiles;

CREATE POLICY profiles_insert_own_tenant_or_super_admin
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_super_admin()
  OR (
    id = (select auth.uid())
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
    id = (select auth.uid())
    AND tenant_id = public.get_my_tenant_id()
  )
)
WITH CHECK (
  public.is_super_admin()
  OR (
    id = (select auth.uid())
    AND tenant_id = public.get_my_tenant_id()
  )
);

-- audit_logs (006)
DROP POLICY IF EXISTS audit_logs_insert_tenant_isolation ON public.audit_logs;
CREATE POLICY audit_logs_insert_tenant_isolation
ON public.audit_logs
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_super_admin()
  OR (
    tenant_id = public.get_my_tenant_id()
    AND (actor_id IS NULL OR actor_id = (select auth.uid()))
  )
);

-- patients
DROP POLICY IF EXISTS patients_select_own ON public.patients;
DROP POLICY IF EXISTS patients_insert_tenant ON public.patients;
DROP POLICY IF EXISTS patients_update_tenant ON public.patients;

CREATE POLICY patients_select_own ON public.patients
FOR SELECT USING (
  (select auth.uid()) IN (SELECT id FROM users WHERE patient_id = patients.id)
  OR (select auth.uid()) IN (
    SELECT u.id FROM users u
    JOIN roles r ON u.role_id = r.id
    WHERE u.tenant_id = patients.tenant_id
    AND r.permissions @> ARRAY['patient:read']::text[]
  )
);

CREATE POLICY patients_insert_tenant ON public.patients
FOR INSERT WITH CHECK (
  (select auth.uid()) IN (
    SELECT u.id FROM users u
    JOIN roles r ON u.role_id = r.id
    WHERE u.tenant_id = patients.tenant_id
    AND r.permissions @> ARRAY['patient:write']::text[]
  )
);

CREATE POLICY patients_update_tenant ON public.patients
FOR UPDATE USING (
  (select auth.uid()) IN (
    SELECT u.id FROM users u
    JOIN roles r ON u.role_id = r.id
    WHERE u.tenant_id = patients.tenant_id
    AND r.permissions @> ARRAY['patient:write']::text[]
  )
);

-- appointments patient portal
DROP POLICY IF EXISTS "patient_own_appointments" ON public.appointments;
CREATE POLICY "patient_own_appointments" ON public.appointments
FOR ALL
USING (
  patient_id IN (
    SELECT id FROM patients WHERE user_id = (select auth.uid())
  )
)
WITH CHECK (
  patient_id IN (
    SELECT id FROM patients WHERE user_id = (select auth.uid())
  )
);

-- mobile sync: upload_sessions
DROP POLICY IF EXISTS upload_sessions_select_own ON public.upload_sessions;
DROP POLICY IF EXISTS upload_sessions_insert_own ON public.upload_sessions;
DROP POLICY IF EXISTS upload_sessions_update_own ON public.upload_sessions;
DROP POLICY IF EXISTS upload_sessions_delete_own ON public.upload_sessions;

CREATE POLICY upload_sessions_select_own ON public.upload_sessions
FOR SELECT USING (user_id = (select auth.uid()));

CREATE POLICY upload_sessions_insert_own ON public.upload_sessions
FOR INSERT WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY upload_sessions_update_own ON public.upload_sessions
FOR UPDATE
USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY upload_sessions_delete_own ON public.upload_sessions
FOR DELETE USING (user_id = (select auth.uid()));

-- mobile sync: sync_checkpoints
DROP POLICY IF EXISTS sync_checkpoints_select_own ON public.sync_checkpoints;
DROP POLICY IF EXISTS sync_checkpoints_insert_own ON public.sync_checkpoints;
DROP POLICY IF EXISTS sync_checkpoints_update_own ON public.sync_checkpoints;
DROP POLICY IF EXISTS sync_checkpoints_delete_own ON public.sync_checkpoints;

CREATE POLICY sync_checkpoints_select_own ON public.sync_checkpoints
FOR SELECT USING (user_id = (select auth.uid()));

CREATE POLICY sync_checkpoints_insert_own ON public.sync_checkpoints
FOR INSERT WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY sync_checkpoints_update_own ON public.sync_checkpoints
FOR UPDATE
USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY sync_checkpoints_delete_own ON public.sync_checkpoints
FOR DELETE USING (user_id = (select auth.uid()));

-- mobile sync: tombstone tables
DROP POLICY IF EXISTS patients_deleted_select_tenant ON public.patients_deleted;
DROP POLICY IF EXISTS patients_deleted_insert_system ON public.patients_deleted;
DROP POLICY IF EXISTS appointments_deleted_select_tenant ON public.appointments_deleted;
DROP POLICY IF EXISTS appointments_deleted_insert_system ON public.appointments_deleted;

CREATE POLICY patients_deleted_select_tenant ON public.patients_deleted
FOR SELECT USING (
  tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
  )
);

CREATE POLICY patients_deleted_insert_system ON public.patients_deleted
FOR INSERT WITH CHECK (
  tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
  )
);

CREATE POLICY appointments_deleted_select_tenant ON public.appointments_deleted
FOR SELECT USING (
  tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
  )
);

CREATE POLICY appointments_deleted_insert_system ON public.appointments_deleted
FOR INSERT WITH CHECK (
  tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
  )
);

-- audit_log (010)
DROP POLICY IF EXISTS audit_log_select_admin ON public.audit_log;
DROP POLICY IF EXISTS audit_log_select_own ON public.audit_log;
DROP POLICY IF EXISTS audit_log_select_compliance ON public.audit_log;

CREATE POLICY audit_log_select_admin ON public.audit_log
FOR SELECT
USING (
  tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = (select auth.uid())
  )
);

CREATE POLICY audit_log_select_own ON public.audit_log
FOR SELECT
USING (actor_id = (select auth.uid()));

CREATE POLICY audit_log_select_compliance ON public.audit_log
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = (select auth.uid())
  )
);

-- consent_artifacts
DROP POLICY IF EXISTS consent_artifacts_select_patient ON public.consent_artifacts;
DROP POLICY IF EXISTS consent_artifacts_select_requester ON public.consent_artifacts;
DROP POLICY IF EXISTS consent_artifacts_select_tenant_staff ON public.consent_artifacts;
DROP POLICY IF EXISTS consent_artifacts_insert ON public.consent_artifacts;
DROP POLICY IF EXISTS consent_artifacts_update ON public.consent_artifacts;

CREATE POLICY consent_artifacts_select_patient ON public.consent_artifacts
FOR SELECT
USING (
  patient_id IN (
    SELECT id FROM patients WHERE user_id = (select auth.uid())
  )
);

CREATE POLICY consent_artifacts_select_requester ON public.consent_artifacts
FOR SELECT
USING (
  requester_id IN (
    SELECT id FROM users WHERE id = (select auth.uid())
  )
  OR created_by = (select auth.uid())
);

CREATE POLICY consent_artifacts_select_tenant_staff ON public.consent_artifacts
FOR SELECT
USING (
  tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = (select auth.uid())
  )
);

CREATE POLICY consent_artifacts_insert ON public.consent_artifacts
FOR INSERT
WITH CHECK (
  tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
  )
);

CREATE POLICY consent_artifacts_update ON public.consent_artifacts
FOR UPDATE
USING (
  created_by = (select auth.uid())
  OR EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    WHERE ur.user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM user_roles ur
      WHERE ur.user_id = (select auth.uid())
    )
  )
)
WITH CHECK (
  tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
  )
);

-- consent_audit_log
DROP POLICY IF EXISTS consent_audit_select_patient ON public.consent_audit_log;
DROP POLICY IF EXISTS consent_audit_select_requester ON public.consent_audit_log;
DROP POLICY IF EXISTS consent_audit_select_tenant_staff ON public.consent_audit_log;

CREATE POLICY consent_audit_select_patient ON public.consent_audit_log
FOR SELECT
USING (
  consent_id IN (
    SELECT id FROM consent_artifacts
    WHERE patient_id IN (
      SELECT id FROM patients WHERE user_id = (select auth.uid())
    )
  )
);

CREATE POLICY consent_audit_select_requester ON public.consent_audit_log
FOR SELECT
USING (
  consent_id IN (
    SELECT id FROM consent_artifacts
    WHERE requester_id IN (
      SELECT id FROM users WHERE id = (select auth.uid())
    )
    OR created_by = (select auth.uid())
  )
);

CREATE POLICY consent_audit_select_tenant_staff ON public.consent_audit_log
FOR SELECT
USING (
  consent_id IN (
    SELECT id FROM consent_artifacts
    WHERE tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
    )
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    WHERE ur.user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM user_roles ur
      WHERE ur.user_id = (select auth.uid())
    )
  )
);

-- data_access_log
DROP POLICY IF EXISTS data_access_select_patient ON public.data_access_log;
DROP POLICY IF EXISTS data_access_select_accessor ON public.data_access_log;
DROP POLICY IF EXISTS data_access_select_tenant_staff ON public.data_access_log;

CREATE POLICY data_access_select_patient ON public.data_access_log
FOR SELECT
USING (
  patient_id IN (
    SELECT id FROM patients WHERE user_id = (select auth.uid())
  )
);

CREATE POLICY data_access_select_accessor ON public.data_access_log
FOR SELECT
USING (accessor_id = (select auth.uid()));

CREATE POLICY data_access_select_tenant_staff ON public.data_access_log
FOR SELECT
USING (
  patient_id IN (
    SELECT id FROM patients
    WHERE tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = (select auth.uid())
    )
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    WHERE ur.user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM user_roles ur
      WHERE ur.user_id = (select auth.uid())
    )
  )
);

-- compliance alerts
DROP POLICY IF EXISTS "user_notification_preferences" ON public.notification_preferences;
CREATE POLICY "user_notification_preferences" ON public.notification_preferences
FOR ALL
USING (user_id = (select auth.uid()) AND tenant_id = get_my_tenant_id());