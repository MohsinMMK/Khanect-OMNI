-- Audit PostgreSQL tables where RLS is enabled but FORCE ROW LEVEL SECURITY is not.
-- Run against each application database as a privileged read-only/operator role.
-- Official behavior: table owners bypass RLS unless FORCE ROW LEVEL SECURITY is enabled.
-- See: https://www.postgresql.org/docs/current/ddl-rowsecurity.html

SELECT
  n.nspname AS schema_name,
  c.relname AS table_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS force_rls_enabled
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind = 'r'
  AND n.nspname NOT IN ('pg_catalog', 'information_schema')
  AND c.relrowsecurity = true
  AND c.relforcerowsecurity = false
ORDER BY n.nspname, c.relname;
