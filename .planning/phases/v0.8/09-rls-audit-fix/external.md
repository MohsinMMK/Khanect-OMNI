# Research: PostgreSQL RLS Best Practices for Multi-Tenant Healthcare Systems

## Summary

PostgreSQL Row-Level Security (RLS) is the industry-recommended defense-in-depth mechanism for multi-tenant pooled models, especially in healthcare where cross-tenant data leaks are reportable breaches. The canonical pattern uses `SET LOCAL app.tenant_id` per transaction plus `current_setting()` in policies. Proper indexing (`tenant_id` leading), role separation (app vs owner), `FORCE ROW LEVEL SECURITY`, and awareness of bypass vectors (superusers, `SECURITY DEFINER`, missing `WITH CHECK`) separate a working deployment from a silent security failure.

## Findings

1. **RLS is mandatory for pooled multi-tenant healthcare** — Application-layer `WHERE tenant_id = ?` filtering is one missed clause away from a breach. In healthcare, cross-tenant PHI exposure is a federal violation (HIPAA Breach Notification Rule) or a DPDP Act 2023 reportable incident. RLS moves isolation from developer convention to database-enforced constraint. [AWS Prescriptive Guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/saas-multitenant-managed-postgresql/rls.html), [Nirmitee](https://nirmitee.io/blog/multi-tenant-architecture-healthcare-saas/)

2. **GUC-per-request pattern with `SET LOCAL`** — Set the tenant context at the start of every transaction: `SET LOCAL app.tenant_id = '...'`. `LOCAL` scopes the variable to the current transaction, preventing connection pool reuse from leaking tenant context across requests. Without `LOCAL`, the next request on a pooled connection inherits the previous tenant. [QueryPlane](https://queryplane.com/docs/blog/postgres-row-level-security-in-practice), [MVP Factory](https://mvpfactory.io/blog/postgresql-row-level-security-for-multi-tenant-saas-eliminating-tenant-data)

3. **Always specify `WITH CHECK` for write policies** — `USING` filters existing rows for `SELECT`/`UPDATE`/`DELETE`; `WITH CHECK` validates new/modified rows for `INSERT`/`UPDATE`. Without `WITH CHECK`, a user can `INSERT` rows into another tenant or `UPDATE` a row to change its `tenant_id`, causing it to silently disappear from their view. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/), [QueryPlane](https://queryplane.com/docs/blog/postgres-row-level-security-in-practice)

4. **`FORCE ROW LEVEL SECURITY` on all tenant tables** — Table owners and superusers bypass RLS by default. `ALTER TABLE ... FORCE ROW LEVEL SECURITY` forces policies even for the owner. Application connections must never run as the table owner or a superuser. Create separate roles: `app_owner` for migrations, `app_user` for queries. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/), [QueryPlane](https://queryplane.com/docs/blog/postgres-row-level-security-in-practice)

5. **Never grant `BYPASSRLS` to the application role** — Reserve `BYPASSRLS` for dedicated migration/ETL/backup roles only. Granting it to the application role nullifies all policies. Admin dashboards should use an explicit admin policy (e.g., `current_setting('app.is_admin')`) rather than privilege bypass, keeping access auditable. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/), [MVP Factory](https://mvpfactory.io/blog/postgresql-row-level-security-for-multi-tenant-saas-eliminating-tenant-data)

6. **Index strategy: `tenant_id` must lead every composite index** — RLS rewrites queries to add the policy predicate. A composite index on `(tenant_id, status)` allows index scans; an index on `(status)` alone forces filtering after the lookup. Benchmarks show RLS with proper composite indexes adds only ~10-15% overhead; without them, queries degrade by 100x (120ms vs 1.2ms at 1M rows). [MVP Factory](https://mvpfactory.io/blog/postgresql-row-level-security-for-multi-tenant-saas-eliminating-tenant-data), [QueryPlane](https://queryplane.com/docs/blog/postgres-row-level-security-in-practice)

7. **Functions in policies must be `LEAKPROOF` and `STABLE`** — Non-`LEAKPROOF` functions prevent index usage. Non-`STABLE` functions force the planner to evaluate them per-row, causing sequential scans. Wrap helpers in `STABLE` SQL functions. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/), [QueryPlane](https://queryplane.com/docs/blog/postgres-row-level-security-in-practice)

8. **Avoid complex subqueries inside policies** — Subqueries in `USING` clauses execute per-row under certain plans, multiplying query cost exponentially. Move complexity into `STABLE`/`LEAKPROOF` helper functions. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/)

9. **Scope unique constraints per tenant** — A global unique index on `email` leaks data existence across tenants (duplicate key errors). Use partial or composite unique indexes: `UNIQUE (tenant_id, lower(email))`. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/)

10. **Foreign key checks require parent `SELECT` policies** — `INSERT` into child tables fails FK validation if RLS blocks `SELECT` on the parent table. Ensure parent tables have a `FOR SELECT` policy matching the tenant scope. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/)

11. **`SECURITY DEFINER` views and functions bypass caller policies** — Views default to `SECURITY DEFINER` (creator's privileges). In Postgres 15+, use `WITH (security_invoker = true)`. In functions, `SECURITY DEFINER` runs as the owner; audit every such function against RLS-protected tables. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/)

12. **Multiple permissive policies stack with `OR`** — If one broad policy exists, it overrides stricter ones. Use `RESTRICTIVE` policies (`AND` logic) for tenant boundaries, or combine all logic into a single policy. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/)

13. **RLS failures are silent** — An `UPDATE` that should affect 100 rows but affects 0 due to RLS produces no error. Test policies explicitly with a non-owner role and wrong tenant context; verify zero rows returned. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/)

14. **Timing side-channels can leak existence** — Query execution time differences can reveal whether restricted rows exist (e.g., rare disease patients in another tenant). For high-sensitivity data, consider query complexity limits and monitoring. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/)

15. **Backups and replication need `BYPASSRLS`** — `pg_dump` as the table owner with `FORCE` enabled exports zero rows. The dump/replication role must have `BYPASSRLS` or `FORCE` must be temporarily disabled. Test backups against RLS-enabled tables before production reliance. [QueryPlane](https://queryplane.com/docs/blog/postgres-row-level-security-in-practice)

16. **Healthcare compliance alignment** — HIPAA Technical Safeguards (45 CFR §164.312) require access control and audit controls. RLS satisfies the access-control layer. It must be paired with audit logging (pgAudit), encryption at rest/transit, and regular log review. Logging without review is a common audit finding. [Hoop.dev](https://hoop.dev/blog/hipaa-technical-safeguards-implementing-row-level-security-for-healthcare-data), [Gold Lapel](https://goldlapel.com/how-to/pgaudit-compliance-setup)

17. **Materialized views and background jobs bypass RLS** — Data copied to materialized views or exported by jobs is not automatically protected. Filter explicitly by tenant in view definitions and job queries. [Bytebase](https://www.bytebase.com/blog/postgres-row-level-security-footguns/)

18. **Use `current_setting('app.tenant_id', true)` for fail-safe behavior** — The two-argument form returns `NULL` (treated as false) if the setting is missing, causing deny-by-default. The single-argument form raises an error, which can also be acceptable but is less graceful. [QueryPlane](https://queryplane.com/docs/blog/postgres-row-level-security-in-practice)

## Sources

- **Kept:** [AWS Prescriptive Guidance — Row-level security recommendations](https://docs.aws.amazon.com/prescriptive-guidance/latest/saas-multitenant-managed-postgresql/rls.html) — Official AWS multi-tenant SaaS guidance, authoritative on pooled model RLS.
- **Kept:** [AWS Blog — Multi-tenant data isolation with PostgreSQL RLS](https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security/) — Practical code examples and connection-pooling considerations.
- **Kept:** [Bytebase — Common Postgres Row-Level-Security footguns](https://www.bytebase.com/blog/postgres-row-level-security-footguns/) — Comprehensive list of 16 bypass/performance traps with fixes; most complete single reference.
- **Kept:** [QueryPlane — Postgres Row-Level Security in Practice](https://queryplane.com/docs/blog/postgres-row-level-security-in-practice) — Deep dive on `SET LOCAL`, `FORCE`, indexing, `SECURITY DEFINER`, and backup pitfalls.
- **Kept:** [MVP Factory — PostgreSQL RLS: your last defense against tenant data leaks](https://mvpfactory.io/blog/postgresql-row-level-security-for-multi-tenant-saas-eliminating-tenant-data) — Benchmarks at 10K tenants/50M rows, index strategy, and bypass patterns.
- **Kept:** [Hoop.dev — HIPAA Technical Safeguards: Implementing Row-Level Security](https://hoop.dev/blog/hipaa-technical-safeguards-implementing-row-level-security-for-healthcare-data) — Direct mapping of RLS to HIPAA technical safeguards.
- **Kept:** [Gold Lapel — How to Set Up pgAudit for SOC 2 and HIPAA Compliance](https://goldlapel.com/how-to/pgaudit-compliance-setup) — Audit logging requirements under HIPAA; emphasizes log review is mandatory, not optional.
- **Dropped:** Nirmitee blog — Paywalled/limited content; key point (healthcare breach severity) captured via search snippet.
- **Dropped:** AppMaster, Codelit, Rivestack, Permit.io, DebuggAI, Loke.dev, Enumerator.dev, Stack Overflow — Overlap with Bytebase/QueryPlane/MVP Factory; less comprehensive or more generic.
- **Dropped:** AWS SaaS Factory GitHub repo — Referenced by AWS articles; no new content beyond what's covered.

## Gaps

- **Supabase-specific RLS implementation:** The research covers native PostgreSQL RLS. Supabase adds its own auth/RLS integration (`auth.uid()`, `auth.jwt()`). Supabase-specific policy patterns and known issues were not deeply researched.
- **DPDP Act 2023 specific mappings:** While HIPAA mappings are well-documented, explicit mappings of RLS controls to India's DPDP Act 2023 requirements are scarce in public sources.
- **OpenFGA + RLS interaction:** No authoritative sources cover how RLS policies should complement or duplicate OpenFGA-style authorization checks in a single system.
- **Migration path for existing un-RLS tables:** Practical step-by-step migration procedures for large existing multi-tenant tables without downtime were not deeply covered.

## Suggested Next Steps

1. Audit all tenant-scoped tables for `ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY`.
2. Verify every policy has both `USING` and `WITH CHECK` clauses.
3. Ensure `tenant_id` is the leading column in all composite indexes on tenant tables.
4. Confirm application DB role is not table owner and does not have `BYPASSRLS`.
5. Add regression tests that run queries as `app_user` with wrong tenant context and assert zero rows.
6. Verify backup pipeline works with `FORCE` enabled (dump role has `BYPASSRLS`).
7. Review all `SECURITY DEFINER` functions and views for cross-tenant leakage.
