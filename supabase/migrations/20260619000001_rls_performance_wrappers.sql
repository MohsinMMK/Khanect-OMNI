-- RLS performance: wrap auth.uid() with (select auth.uid()) per Supabase guidance.
-- https://supabase.com/docs/guides/database/postgres/row-level-security#performance

-- user_settings
DROP POLICY IF EXISTS "Users can read own settings" ON public.user_settings;
DROP POLICY IF EXISTS "Users can update own settings" ON public.user_settings;
DROP POLICY IF EXISTS "Users can insert own settings" ON public.user_settings;

CREATE POLICY "Users can read own settings"
  ON public.user_settings FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own settings"
  ON public.user_settings FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own settings"
  ON public.user_settings FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

-- push_tokens (008_push_notifications)
DROP POLICY IF EXISTS push_tokens_select_own ON public.push_tokens;
DROP POLICY IF EXISTS push_tokens_insert_own ON public.push_tokens;
DROP POLICY IF EXISTS push_tokens_update_own ON public.push_tokens;
DROP POLICY IF EXISTS push_tokens_delete_own ON public.push_tokens;

CREATE POLICY push_tokens_select_own ON public.push_tokens
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY push_tokens_insert_own ON public.push_tokens
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY push_tokens_update_own ON public.push_tokens
  FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY push_tokens_delete_own ON public.push_tokens
  FOR DELETE TO authenticated
  USING (user_id = (select auth.uid()));