# Plan Review: Phase 09 — RLS Audit & Fix

Reviewer: subagent (review-only)  
Date: 2026-05-08  
Source: `.planning/phases/v0.8/09-rls-audit-fix/plan.md` + `CONTEXT.md` + codebase audit

---

## Correct

- **REQ-ID coverage:** All 15 REQ-RLS01–REQ-RLS15 from `CONTEXT.md` appear in the traceability table (§2) with owner files and verification gates.
- **BYPASSRLS scope:** Explicitly excluded from removal. Documented in goal, risks, and REQ-RLS15. Aligns with `CONTEXT.md` §Non-Goals.
- **Mobile migration 004 fix:** Replacing with no-op `DO $$ ... END $$;` is correct. Tables `patient_vitals`, `patient_lab_results`, etc. do not exist in the `mobile` service DB (verified: no `CREATE TABLE` for these tables anywhere in `services/backend/`).
- **Additive approach:** No existing policies are dropped or altered. New files only.
- **Intra-service dependency:** `referrals:003` correctly depends on `referrals:002` (tenant_id must exist before RLS policy references it).
- **Standard policy pattern:** Uses `tenant_id = current_setting('app.current_tenant')::UUID`, consistent with existing codebase policies.
- **Rollback strategy:** Per-wave `.down.sql` reverse order is correct. Emergency procedure (restore from CloudNativePG backup) is reasonable.

---

## Blocker

### 1. Migration numbering conflicts — duplicate sequence numbers
**Evidence:** Verified latest migration per service:

| Service | Latest Existing | Plan Uses | Conflict |
|---------|-----------------|-----------|----------|
| `auth` | `002_add_profile_status.up.sql` | `002_force_rls.up.sql` | **Yes** |
| `patients` | `003_idempotency_constraint.up.sql` | `003_audit_logs_rls.up.sql` | **Yes** |
| `fulfillment` | `003_lab_panels_seed.up.sql` | `003_force_rls.up.sql` | **Yes** |
| `reports` | `004_scheduled_report_index.up.sql` | `004_audit_logs_rls.up.sql` | **Yes** |

**Impact:** Encore's migration runner (golang-migrate) will reject duplicate sequence numbers or behavior is undefined.
**Fix before execution:** Renumber as `auth:003`, `patients:004`/`005`, `fulfillment:004`, `reports:005`/`006`.

### 2. Negative tests will false-pass if run as `encore_backend`
**Evidence:** `scripts/apply-encore-migrations.sh:83-84` grants `BYPASSRLS` to `encore_backend`. The backend DB connection pool uses this role.
**Impact:** `rls_negative_test.go` running via Encore's `sqldb` will bypass all policies, making cross-tenant SELECTs return rows and tests fail to detect missing RLS.
**Fix before execution:** Plan must specify test connects via a non-BYPASSRLS role (e.g., `SET ROLE rls_test_user;` or separate `sql.DB` connection string). Add creation of test role to test setup.

---

## Note

### 3. Referrals `tenant_id` backfill — cross-hospital visibility risk
- Backfill source `from_hospital_id` is `NOT NULL`, so no NULL rows. Safe for migration.
- **Risk:** Cross-hospital referrals use `from_hospital_id` as `tenant_id`. When BYPASSRLS is eventually removed, receiving-hospital users will not see inbound referrals because RLS isolates on `from_hospital_id` only. This is acceptable for Phase 09 (defense-in-depth) but must be flagged for the future "RLS enforcement" phase.
- **Missing:** Plan does not explicitly make the column `NOT NULL` after backfill. `CONTEXT.md` states "UUID NOT NULL DEFAULT '00000000...'". Ensure migration adds `NOT NULL` (or at least a `CHECK (tenant_id IS NOT NULL)` after backfill) so the RLS policy never sees NULL.

### 4. Migration file count mismatch
- Plan claims **28 up + 28 down = 56** new migration files.
- Actual count from file list table: **27 up + 27 down = 54** files.
- Discrepancy of 2 files. Minor; verify final list before opening PR.

### 5. `mobile_audit_logs` omitted from RLS
- `mobile/migrations/002_mobile_audit_logs.up.sql` creates `mobile_audit_logs` with `tenant_id` but no RLS.
- `CONTEXT.md` does not list it under REQ-RLS10 (only "appointments, patients, billing, inventory, inpatient, reports"). This is consistent with the given scope, but should be added to `RLS_INVENTORY.md` §Known Gaps.

### 6. Down migrations for FORCE RLS are no-op
- Plan states no-op because "FORCE cannot be safely undone without knowing prior state."
- **Observation:** PostgreSQL supports `ALTER TABLE ... NO FORCE ROW LEVEL SECURITY`. Since the up migration adds FORCE to tables that previously lacked it, the down migration could safely remove it. No-op is acceptable but not technically required.

### 7. Policy `TO encore_backend` deviates from existing conventions
- Existing policies (e.g., `patients_tenant_isolation`, `appointments_tenant_isolation`) do **not** specify `TO <role>`. They apply to all roles.
- Plan's standard pattern adds `TO encore_backend`. This limits policy enforcement to that role. If other roles (e.g., PostgREST anonymous role, read-only reporting role) ever connect directly to Encore DBs, they would bypass the policy. Since Encore DBs are backend-only today, this is low risk, but consistency with existing policy style (no `TO` clause) is preferable.

### 8. Dirty migration state for mobile 004
- On existing environments where `004_patient_rls_policies.up.sql` previously failed, the migration may be marked dirty in `schema_migrations`.
- Replacing the file content with no-op does **not** automatically resolve a dirty state. A manual `UPDATE schema_migrations SET dirty = false WHERE version = 4;` (or equivalent Encore repair) may be required.
- Add a note to Wave 3 task 3.1: "Check `schema_migrations` dirty flag before no-op replacement."

### 9. `current_setting('app.current_tenant')` raises if unset
- Policy expression `current_setting('app.current_tenant')::UUID` throws `ERROR: unrecognized configuration parameter` if the session variable is not set.
- Safer pattern: `current_setting('app.current_tenant', true)::UUID` returns NULL if unset, and NULL in RLS USING evaluates to false (deny).
- Existing codebase uses the unsafe pattern, so the plan is consistent, but migrating to the safer pattern in new policies would reduce future footguns.

---

## Summary

| Category | Count |
|----------|-------|
| Blocker | 2 |
| Note | 7 |
| Correct | 7 |

**Verdict:** Plan is structurally sound and covers all requirements. **Must fix migration numbering conflicts (Blocker 1) and negative-test role strategy (Blocker 2) before execution.** All other items are notes or minor corrections.
