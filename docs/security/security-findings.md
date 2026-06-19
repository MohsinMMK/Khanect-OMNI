# Security Findings — BYPASSRLS Gap & PHI Scrubbing

> Compliance audit trail for two known security surfaces: backend role bypassing RLS, and PHI scrubbing for third-party crash reporting.

---

## BYPASSRLS Gap Analysis

### Status

The `encore_backend` PostgreSQL role has `BYPASSRLS` on all Encore service databases. **ALL RLS policies are silently ignored** for backend queries.

PostgreSQL reference: roles with `BYPASSRLS` always bypass row security; table owners bypass RLS unless `ALTER TABLE ... FORCE ROW LEVEL SECURITY`. See [Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) and [Role Attributes](https://www.postgresql.org/docs/current/role-attributes.html).

Verification query (run as superuser):

```sql
SELECT rolname, rolbypassrls
FROM pg_roles
WHERE rolname = 'encore_backend';
-- Expected: encore_backend | true
```

### Why

1. **Background workers need cross-tenant access.** Job dequeue pattern (`SELECT ... FROM jobs WHERE status = 'pending' FOR UPDATE SKIP LOCKED`) scans across tenants. Without `BYPASSRLS`, each worker connection would need `SET app.current_tenant` before every query.
2. **Encore sqldb abstraction does not easily support per-connection `SET`.** Current Go middleware doesn't inject `SET app.current_tenant = $1` after pool checkout. Requires custom driver wrapper or per-tx `SET` middleware (~1-2ms/query overhead).
3. **App-layer tenant filtering is the current isolation mechanism.** Every SQL query explicitly includes `tenant_id = $1` in `WHERE`. Enforced by code review + Encore service boundaries, not DB.

### Risk

| # | Risk | Severity |
|---|------|----------|
| 1 | Bug in SQL query builder leaks cross-tenant data | **HIGH** |
| 2 | Defense-in-depth weakened — single missed `tenant_id` predicate = data leak | **HIGH** |
| 3 | DPDP Act 2023 requires "technical safeguards at the data layer" | **MEDIUM** |
| 4 | `FORCE RLS` + `BYPASSRLS` = RLS decorative for backend, active for PostgREST | **LOW** (documented) |
| 5 | Backup/restore roles may inherit `BYPASSRLS` inconsistently | **LOW** |

### Remediation Plan (Post-v0.8)

**Step 1: Connection-level tenant context middleware**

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

*Reference:* `services/backend/tenant/middleware.go` (does not yet exist).

**Step 2: Separate DB role for background workers**

```sql
CREATE ROLE encore_backend_worker WITH LOGIN BYPASSRLS;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO encore_backend_worker;
```

Update job dequeue to use separate connection pool with this role. *Reference:* `services/backend/jobs/service.go`.

**Step 3: Remove BYPASSRLS from application role**

```sql
ALTER ROLE encore_backend NOBYPASSRLS;
```

Requires Step 1 in production + stable for >2 weeks before executing.

**Step 4: Add negative tests**

Insert row for `tenant_a` → `SET app.current_tenant = 'tenant_b'` → assert `SELECT * FROM table WHERE tenant_id = 'tenant_a'` returns zero rows. *Reference:* `services/backend/test/integration/rls_negative_test.go` (REQ-RLS14).

**Step 5: Verify backup pipeline with FORCE RLS**

Confirm `pg_dump`/`pg_restore` use role with `BYPASSRLS` or run as superuser. CloudNativePG backups run as `postgres` superuser (bypasses RLS by default) — unaffected. *Reference:* `infra/databases/`.

### Current Mitigations

- All tenant-scoped queries include explicit parameterized `tenant_id` predicates. Enforced by Encore service patterns + code review.
- RLS policies exist on all PHI tables (defense-in-depth). Inactive for backend due to `BYPASSRLS`, but present.
- `FORCE ROW LEVEL SECURITY` audit pending — current migrations use `ENABLE RLS` without universal `FORCE RLS`. Run `scripts/audit-rls-force.sql` per database before removing `BYPASSRLS`.
- Supabase web surface enforces RLS — `anon`/`authenticated` roles do **not** have `BYPASSRLS`; PostgREST queries fully protected.
- OpenFGA shadow mode adds authorization layer above DB.

### Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-05-08 | Do **not** remove `BYPASSRLS` in v0.8 | Breaks job dequeue; requires driver-level middleware not yet built |
| 2026-05-08 | Plan `FORCE ROW LEVEL SECURITY` coverage | Prepare for future enforcement; verify with `audit-rls-force.sql` |
| 2026-05-08 | Document gap in `docs/security/` | Compliance audit trail + operator awareness |

### Related Files

| File | Purpose |
|------|---------|
| `docs/10-system/database.md` | Database + tenant-isolation reference |
| `docs/10-system/auth-and-security.md` | Auth, security, OpenFGA reference |
| `services/backend/jobs/migrations/001_jobs_tables.up.sql` | Job queue schema (cross-tenant dequeue) |
| `services/backend/auth/migrations/001_auth_tables.up.sql` | `profiles` table with RLS (original pattern) |

---

## PHI Scrubbing for Crash Reporting

### Requirement

Under HIPAA and DPDP Act 2023, no PHI/PII may be transmitted to third-party crash reporting services.

### Implementation

Sentry `beforeSend` hook strips:

- Local variables from stack traces
- User identifiers (email, phone, id, username)
- Request bodies (replaced with `[REDACTED]`)
- Extra context (cleared entirely)
- Breadcrumb data for xhr/fetch categories

### Verification

Before enabling Sentry in production:

1. Trigger a test crash with patient data in scope
2. Inspect payload in Sentry dashboard
3. Confirm no patient names, IDs, or clinical data present
4. Run `pnpm run test:sentry-scrubbing` (to be added in v0.9)

### Whitelist (safe to include)

- Error type and message (without patient data in message)
- Stack trace file names and line numbers
- App version, OS version, device model
- Timestamp
