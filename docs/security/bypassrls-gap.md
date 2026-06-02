# BYPASSRLS Gap Analysis

## Status

The `encore_backend` PostgreSQL role has `BYPASSRLS` on all Encore service databases.  
This means **ALL RLS policies are silently ignored** for backend queries.

PostgreSQL reference: roles with `BYPASSRLS` always bypass row security, and table owners bypass RLS unless `ALTER TABLE ... FORCE ROW LEVEL SECURITY` is enabled. See [Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) and [Role Attributes](https://www.postgresql.org/docs/current/role-attributes.html).

Verification query (run as superuser):

```sql
SELECT rolname, rolbypassrls
FROM pg_roles
WHERE rolname = 'encore_backend';
-- Expected: encore_backend | true
```

## Why

1. **Background workers need cross-tenant access.** The job dequeue pattern (`SELECT ... FROM jobs WHERE status = 'pending' FOR UPDATE SKIP LOCKED`) must scan across tenants to find work. Without `BYPASSRLS`, each worker connection would need `SET app.current_tenant` before every query.

2. **Encore sqldb abstraction does not easily support per-connection `SET` commands.** The current Go middleware stack does not inject `SET app.current_tenant = $1` after checkout from the connection pool. Adding this requires either:
   - A custom database driver wrapper, or
   - Middleware that runs `SET` before every transaction (performance overhead ~1-2ms per query).

3. **Application-layer tenant filtering is the current isolation mechanism.** Every SQL query in the Go backend explicitly includes `tenant_id = $1` in the `WHERE` clause. This is enforced by code review and Encore service boundaries, not by the database.

## Risk

| # | Risk | Severity |
|---|------|----------|
| 1 | A bug in any SQL query builder could leak cross-tenant data | **HIGH** |
| 2 | Defense-in-depth is weakened — single missed `tenant_id` predicate = data leak | **HIGH** |
| 3 | DPDP Act 2023 requires "technical safeguards at the data layer" for personal data | **MEDIUM** |
| 4 | `FORCE ROW LEVEL SECURITY` + `BYPASSRLS` = RLS is decorative for backend, but active for PostgREST | **LOW** (documented) |
| 5 | Backup / restore roles may inherit `BYPASSRLS` inconsistently | **LOW** |

## Remediation Plan (Post-v0.8)

### Step 1: Connection-level tenant context middleware
Implement a Go `sqldb` middleware or driver wrapper that executes:

```go
// Pseudocode — runs after connection checkout, before first query
func (db *TenantDB) ExecContext(ctx context.Context, query string, args ...any) (Result, error) {
    tenantID := tenant.FromContext(ctx)
    if tenantID != "" {
        db.raw.ExecContext(ctx, "SET app.current_tenant = $1", tenantID)
    }
    return db.raw.ExecContext(ctx, query, args...)
}
```

*Reference file:* `services/backend/tenant/middleware.go` (does not yet exist).

### Step 2: Separate DB role for background workers
Create `encore_backend_worker` with `BYPASSRLS`:

```sql
CREATE ROLE encore_backend_worker WITH LOGIN BYPASSRLS;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO encore_backend_worker;
```

Update job dequeue code to use a separate connection pool with this role.

*Reference file:* `services/backend/jobs/service.go` (pool initialization).

### Step 3: Remove BYPASSRLS from application role

```sql
ALTER ROLE encore_backend NOBYPASSRLS;
```

This makes RLS **enforce** for all application queries. Requires Step 1 to be in production and stable for >2 weeks before executing.

### Step 4: Add negative tests
Create integration tests that:
1. Insert a row for `tenant_a`
2. `SET app.current_tenant = 'tenant_b'`
3. Assert `SELECT * FROM table WHERE tenant_id = 'tenant_a'` returns **zero rows**

*Reference file:* `services/backend/test/integration/rls_negative_test.go` (planned in REQ-RLS14).

### Step 5: Verify backup pipeline with FORCE RLS
Confirm `pg_dump` and `pg_restore` use a role with `BYPASSRLS` (or that `pg_dump` is run as superuser). CloudNativePG backup jobs run as the `postgres` superuser, which bypasses RLS by default, so backups are unaffected.

*Reference:* CloudNativePG `ScheduledBackup` manifest in `infra/databases/`.

## Current Mitigations

- **All tenant-scoped queries include explicit parameterized tenant predicates in application code.** Enforced by Encore service patterns and code review.
- **RLS policies exist on all PHI tables** (defense-in-depth). If a predicate is missed, the policy is present but inactive due to `BYPASSRLS`.
- **FORCE ROW LEVEL SECURITY audit pending.** Some historical notes claimed FORCE coverage, but current migrations include `ENABLE ROW LEVEL SECURITY` without universal `FORCE ROW LEVEL SECURITY`. Run `scripts/audit-rls-force.sql` against each database before removing `BYPASSRLS`.
- **Supabase web surface enforces RLS.** The `anon` and `authenticated` roles do **not** have `BYPASSRLS`, so PostgREST queries are fully protected.
- **OpenFGA shadow mode** provides an additional authorization layer above the database.

## Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-05-08 | Do **not** remove `BYPASSRLS` in v0.8 | Would break job dequeue and require driver-level middleware not yet built |
| 2026-05-08 | Plan `FORCE ROW LEVEL SECURITY` coverage | Prepare for future enforcement; verify with `scripts/audit-rls-force.sql` before role changes |
| 2026-05-08 | Document gap in `docs/security/bypassrls-gap.md` | Compliance audit trail and operator awareness |

## Related Files

| File | Purpose |
|------|---------|
| `docs/security/bypassrls-gap.md` | Current BYPASSRLS gap and mitigation record |
| `docs/10-system/database.md` | Database and tenant-isolation reference |
| `docs/10-system/auth-and-security.md` | Auth, security, and OpenFGA reference |
| `services/backend/jobs/migrations/001_jobs_tables.up.sql` | Job queue schema (cross-tenant dequeue pattern) |
| `services/backend/auth/migrations/001_auth_tables.up.sql` | `profiles` table with RLS (original pattern) |
