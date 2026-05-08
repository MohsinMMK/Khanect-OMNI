# Phase 09 — RLS Audit & Fix: Risk Assessment

> **Scope:** Assess risks for adding, modifying, and enforcing Row Level Security (RLS) policies across the Khanect OMNI multi-tenant platform.
> **Date:** 2026-05-08
> **Assessor:** Requirements-to-Context Subagent
> **Databases Audited:** `supabase_web` (Supabase/PostgREST) + 9 Encore service databases (`agent`, `abdm`, `appointments`, `auth`, `billing`, `inventory`, `jobs`, `patients`, `reports`, `inpatient`, `referrals`, `compliance`, `engagement`, `security`, `fulfillment`, `rbac`, `tenant`, `observability`, `mobile`, `idempotency`)

---

## Executive Summary

| Risk Level | Count | Category |
|------------|-------|----------|
| **CRITICAL** | 2 | RLS bypass for Go backend; `app.current_patient` never set |
| **HIGH** | 3 | Tables missing RLS; missing `tenant_id`; patient-scoped policies non-functional |
| **MEDIUM** | 3 | `FORCE RLS` inconsistency; stale schema reference; dual-schema drift |
| **LOW** | 2 | Policy naming inconsistency; missing `IF NOT EXISTS` guards |

**Bottom line:** RLS policies exist on many tables but are **not enforced** for the Go Encore backend because the `encore_backend` role holds `BYPASSRLS`. The web/mobile surface (via PostgREST) does enforce RLS. Fixing this phase is safe *if* we only add missing policies, but **removing `BYPASSRLS` without connection-level context setting would break the entire backend**.

---

## 1. CRITICAL Risks

### 1.1 Go Backend Bypasses All RLS (`BYPASSRLS`)

**Evidence:**
- `scripts/apply-encore-migrations.sh:83-84` explicitly grants `ALTER ROLE encore_backend BYPASSRLS;` on all Encore databases.
- Comment justifies this: "Background workers (job dequeue) run without tenant context and need cross-tenant access."
- No Go code sets `app.current_tenant`, `app.current_user`, or `app.current_patient` on database connections.

**Impact:**
- All RLS policies in Encore service DBs are **decorative**. Tenant isolation depends entirely on application-layer `tenant_id = $1` predicates in SQL queries.
- A bug in any query builder or dynamic SQL construction could leak cross-tenant data with no database-level safety net.
- Under DPDP Act 2023, this is a compliance gap: technical safeguards must be enforced at the data layer, not just application layer.

**Fix Complexity:**
- Cannot simply remove `BYPASSRLS`.
- Must first implement middleware that runs `SET app.current_tenant = '...'` on every database connection/transaction before any query.
- Encore's `sqldb` abstraction does not expose `SET` commands easily; may require wrapping the `db` handle or using `sqldb.Tx` pre-hooks.
- Background workers (job queue) legitimately need cross-tenant access; they must either:
  - Use a separate DB role without RLS, or
  - Connect with a service-role context that bypasses RLS via `SECURITY DEFINER` functions, not `BYPASSRLS`.

**Recommendation:**
- **Phase 09 scope should NOT remove `BYPASSRLS`.**
- Phase 09 should: (a) add missing RLS policies to all tables, (b) add tests that prove policies *would* block cross-tenant access if `BYPASSRLS` were removed, (c) document the gap and plan a future "RLS enforcement" phase.

### 1.2 `app.current_patient` Never Set — Patient-Scoped RLS Is Non-Functional

**Evidence:**
- `services/backend/mobile/migrations/004_patient_rls_policies.up.sql` creates `FOR SELECT` policies using `current_setting('app.current_patient')::UUID`.
- Comment states: "Condition uses app.current_patient set by backend middleware when PatientID present."
- Zero Go references to `current_patient`, `SetConfig`, or `set_config` found in `services/backend/`.

**Impact:**
- Any query executed through PostgREST (mobile patient app) that hits `patient_vitals`, `patient_lab_results`, etc. with these policies will either:
  - Throw `invalid input syntax for type uuid: ""` if `app.current_patient` is unset, or
  - Return zero rows (if empty string cast fails gracefully).
- Since `BYPASSRLS` applies to the backend, the backend is unaffected. But the Supabase direct queries are broken.

**Fix:**
- Either remove these policies (rely on backend endpoint filtering) **or** add a PostgREST pre-request function/hook that sets `app.current_patient` from JWT claims.

---

## 2. HIGH Risks

### 2.1 Tables Missing RLS Entirely

Audit found **16 tables** across Encore service DBs with **no `ENABLE ROW LEVEL SECURITY` and no policies**.

| Table | Service DB | tenant_id? | Risk |
|-------|------------|------------|------|
| `admissions` | `inpatient` | ✅ | PHI exposure if query misses tenant filter |
| `discharge_summaries` | `inpatient` | ✅ | PHI exposure if query misses tenant filter |
| `agent_audit_logs` | `agent` | ✅ | Audit trail cross-tenant leak |
| `llm_usage_records` | `agent` | ✅ | Cost/usage data cross-tenant leak |
| `voice_sessions` | `agent` | ✅ | Voice session metadata cross-tenant leak |
| `anonymization_jobs` | `compliance` | ✅ | Compliance job metadata cross-tenant leak |
| `compliance_reports` | `compliance` | ✅ | Report metadata cross-tenant leak |
| `appointment_reminders` | `engagement` | ✅ | Reminder data cross-tenant leak |
| `health_education_articles` | `engagement` | ✅ | Article metadata cross-tenant leak |
| `health_timeline_events` | `engagement` | ✅ | PHI timeline cross-tenant leak |
| `mobile_audit_logs` | `mobile` | ❌ (has `hospital_id`) | No RLS, no standard `tenant_id` column |
| `mobile_device_tokens` | `mobile` | ❌ (has `hospital_id`) | No RLS, no standard `tenant_id` column |
| `referrals` | `referrals` | ❌ | **No `tenant_id` column at all** |
| `audit_logs` | `appointments` | ✅ | Audit table missing RLS |
| `audit_logs` | `patients` | ✅ | Audit table missing RLS |
| `audit_logs` | `billing` | ✅ | Audit table missing RLS |
| `audit_logs` | `inventory` | ✅ | Audit table missing RLS |
| `audit_logs` | `inpatient` | ✅ | Audit table missing RLS |
| `audit_logs` | `reports` | ✅ | Audit table missing RLS |

**Note on `audit_logs` vs `audit_log`:**
- `audit_log` (singular) exists in `observability` DB with RLS.
- `audit_logs` (plural) exists in multiple service DBs (`appointments`, `patients`, `billing`, `inventory`, `inpatient`, `reports`) and **none have RLS**.

### 2.2 `referrals` Table Lacks `tenant_id`

**Evidence:**
- `services/backend/referrals/migrations/001_referrals.up.sql` defines `referrals` with `from_hospital_id`, `to_hospital_id`, but no `tenant_id`.

**Impact:**
- Cannot write a tenant-isolation RLS policy.
- Cross-hospital referrals are inherently multi-tenant, but the table itself has no ownership column for RLS.

**Fix:**
- Add `tenant_id UUID NOT NULL` (likely = `from_hospital_id`).
- Requires data migration to backfill existing rows.
- Add `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` + policy.

### 2.3 Dual-Schema Drift: Same Tables in Supabase + Encore with Divergent RLS

**Evidence:**
- `wards` and `beds` exist in:
  - `supabase_web` (with RLS via `20260415010000_wards_beds_tables.sql`)
  - `inpatient` Encore DB (without RLS via `services/backend/inpatient/migrations/001_inpatient_tables.up.sql`)
- `patients` exists in both `supabase_web` (with `auth.uid()`-based RLS) and `patients` Encore DB (with `app.current_tenant`-based RLS).
- `appointments` exists in both `supabase_web` (with `patient_own_appointments`) and `appointments` Encore DB (with `app.current_tenant` policy).

**Impact:**
- Risk of confusion about which RLS rules apply where.
- The inpatient service operates on its own `wards`/`beds` copy with no RLS.
- The supabase_web copies have RLS but may not be the tables the backend actually queries.

---

## 3. MEDIUM Risks

### 3.1 Inconsistent `FORCE ROW LEVEL SECURITY`

**Evidence:**
- Supabase migrations (`005_rbac_system.sql`, `006_audit_logs.sql`, `004_rls_policies.sql`) use `FORCE ROW LEVEL SECURITY` on `roles`, `permissions`, `audit_logs`, `tenants`, `profiles`.
- Most Encore backend tables use `ENABLE ROW LEVEL SECURITY` but **not** `FORCE`.

**Impact:**
- Table owners (e.g., `encore_backend`) can bypass RLS on non-FORCE tables unless they also hold `BYPASSRLS`.
- Since `encore_backend` already has `BYPASSRLS`, this is moot today, but creates inconsistency if `BYPASSRLS` is ever removed.

### 3.2 Stale Reference Schema

**Evidence:**
- `supabase/complete_schema.sql` header: "STALE SCHEMA — DO NOT USE FOR FRESH SETUP. Last updated 2026-02-23. Missing ~15 migrations."

**Impact:**
- Developers may reference stale schema for RLS policy patterns.
- Policies in `complete_schema.sql` use `auth.uid()` and role-based permission arrays (`r.permissions @> ARRAY['patient:read']`), while newer migrations use `current_setting('app.current_tenant')`.

### 3.3 Missing `IF NOT EXISTS` on Some Policies

**Evidence:**
- Many newer migrations use `DROP POLICY IF EXISTS ...; CREATE POLICY ...` (safe for re-runs).
- Some older policies and Encore migrations do not use `IF NOT EXISTS`, making idempotent re-application risky.

---

## 4. LOW Risks

### 4.1 Policy Naming Inconsistency

Some policies are snake_case (`tenant_isolation_inventory`), some are quoted strings (`"tenant_compliance_items"`), some are descriptive sentences (`"Users can read own settings"`). No functional impact, but hinders maintenance.

### 4.2 `get_my_tenant_id()` vs `current_setting('app.current_tenant')` Divergence

- Supabase web DB uses `get_my_tenant_id()` (looks up `profiles` table via `app.current_user`).
- Encore DBs use `current_setting('app.current_tenant')::UUID` directly.
- Neither setting is actually populated by the Go backend today, but the divergence means a unified RLS helper cannot be shared across DBs.

---

## 5. Risk Matrix for Phase 09 Changes

| Change | Likelihood of Regression | Impact if Regressed | Mitigation |
|--------|--------------------------|---------------------|------------|
| Add `ENABLE RLS` + policies to tables currently without | Very Low | Low (backend bypasses RLS anyway) | Add `IF NOT EXISTS` guards; test in dev CNPG |
| Add `tenant_id` to `referrals` | Medium | Medium | Backfill migration; update queries |
| Add `tenant_id` to `mobile_audit_logs` / `mobile_device_tokens` | Medium | Low | Rename `hospital_id` → `tenant_id` or add column |
| Remove `BYPASSRLS` from `encore_backend` | **Very High** | **Critical** | **DO NOT DO THIS in Phase 09** |
| Add `app.current_tenant` connection setter in Go | Medium | High | Requires Encore middleware research; test thoroughly |
| Fix `app.current_patient` for patient-scoped policies | Medium | Medium | Add PostgREST pre-request hook or drop policies |
| Add `FORCE ROW LEVEL SECURITY` to Encore tables | Low | Low | Safe additive change |

---

## 6. Recommendations for Phase 09 Plan

### Must Do (Wave 1)
1. **Add RLS to all tables missing it** in Encore service DBs:
   - `admissions`, `discharge_summaries` (inpatient)
   - `agent_audit_logs`, `llm_usage_records`, `voice_sessions` (agent)
   - `anonymization_jobs`, `compliance_reports` (compliance)
   - `appointment_reminders`, `health_education_articles`, `health_timeline_events` (engagement)
   - `audit_logs` in all service DBs (appointments, patients, billing, inventory, inpatient, reports)
2. **Add `tenant_id` to `referrals`** + backfill + RLS policy.
3. **Align `mobile_audit_logs` / `mobile_device_tokens`** — add `tenant_id` or use existing `hospital_id` in RLS policy.

### Should Do (Wave 2)
4. **Add `FORCE ROW LEVEL SECURITY`** to all Encore backend tables for consistency.
5. **Fix or remove broken `app.current_patient` policies.**
   - Option A: Add a Supabase function/hook that sets `app.current_patient` from JWT `patient_id` claim before PostgREST queries.
   - Option B: Drop the patient-scoped policies and rely on backend endpoint authorization (current effective behavior anyway).
6. **Write negative tests** that attempt cross-tenant reads and assert zero rows / error.

### Must NOT Do
7. **Do NOT remove `BYPASSRLS` from `encore_backend`** in this phase.
8. **Do NOT add connection-level `SET app.current_tenant` in Go** unless a dedicated spike proves Encore `sqldb` supports it safely.

### Documentation
9. Update `supabase/complete_schema.sql` with a prominent warning that it is stale and should not be used for RLS reference.
10. Create a single source-of-truth RLS inventory table (e.g., in `.planning/codebase/RLS_INVENTORY.md`) listing every table, its DB, RLS status, policy name, and tenant isolation mechanism.

---

## 7. Validation Strategy

| Check | How |
|-------|-----|
| All tables have RLS | Query `information_schema.tables` left-joined to `pg_policies` per database |
| Policies evaluate correctly | Write Go integration tests that `SET ROLE` to a non-superuser and attempt cross-tenant SELECT |
| No backend regressions | Run `encore check --tests` and full backend test suite after migration additions |
| Supabase RLS still works | Verify PostgREST health and a sample authenticated query via `curl` |
| Stale schema warning | Confirm `complete_schema.sql` header is visible and accurate |

---

## 8. Assumptions & Open Questions

1. **Assumption:** Encore backend databases are separate per service. RLS policies in one DB do not affect others.
2. **Assumption:** The `encore_backend` role is used uniformly across all Encore service connections.
3. **Open Question:** Does Encore `sqldb` support per-connection `SET` commands or session configuration? (Required for future `BYPASSRLS` removal.)
4. **Open Question:** Are `mobile_audit_logs` and `mobile_device_tokens` actually queried by the backend, or are they dead tables? (`hospital_id` column suggests early naming convention.)
5. **Open Question:** Is `referrals` actively used? The migration has no `tenant_id` and no RLS, yet the service exists.
