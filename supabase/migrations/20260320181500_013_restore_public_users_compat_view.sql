BEGIN;

-- Self-hosted GoTrue still issues unqualified auth table queries on this
-- deployment. Mirror auth.* into public.* so those lookups resolve, while
-- locking every mirrored table down to supabase_services except public.users,
-- which the app still uses directly in a few schedule code paths.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_roles
    WHERE rolname = 'supabase_services'
  ) THEN
    EXECUTE format(
      'ALTER ROLE supabase_services IN DATABASE %I SET search_path = auth, public;',
      current_database()
    );
  END IF;
END;
$$;

DO $$
DECLARE
  auth_table RECORD;
BEGIN
  FOR auth_table IN
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'auth'
      AND table_type = 'BASE TABLE'
      AND table_name <> 'schema_migrations'
    ORDER BY table_name
  LOOP
    EXECUTE format('DROP VIEW IF EXISTS public.%I;', auth_table.table_name);
    EXECUTE format(
      'CREATE VIEW public.%I AS SELECT * FROM auth.%I;',
      auth_table.table_name,
      auth_table.table_name
    );

    IF auth_table.table_name = 'users' THEN
      EXECUTE 'REVOKE ALL ON public.users FROM anon;';
    ELSE
      EXECUTE format(
        'REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated, service_role;',
        auth_table.table_name
      );
    END IF;

    IF EXISTS (
      SELECT 1
      FROM pg_roles
      WHERE rolname = 'supabase_services'
    ) THEN
      EXECUTE format(
        'GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO supabase_services;',
        auth_table.table_name
      );
    END IF;
  END LOOP;
END;
$$;

COMMIT;
