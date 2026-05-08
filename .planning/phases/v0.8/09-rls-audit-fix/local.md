# Phase 09 — RLS Audit & Fix (Local Context)

> Date: 2026-05-08  
> Scope: Supabase web DB (`supabase/migrations/`) + Encore backend service DBs (`services/backend/*/migrations/`)  
> Method: grep patterns (`ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, `CREATE POLICY`, `CREATE TABLE`) cross-checked against every migration file.

---

## 1. Executive Summary

- **Supabase DB**: Every table has `ENABLE ROW LEVEL SECURITY`, but **only 10 tables** have `FORCE ROW LEVEL SECURITY`.  
  Several migrations reference tables (`appointments`, `invoices`, `documents`, `tasks`) that do **not exist** in the Supabase migration set. One table (`kv_store_24f09bbb`) has no policies at all. The hardening migration uses the **deprecated** `auth.role()` function.
- **Encore backend DBs**: Many tables—especially service-specific `audit_logs`, inpatient tables, engagement tables, and device-token tables—have **no RLS at all**.  
  No backend table has `FORCE ROW LEVEL SECURITY`, so even where RLS is defined the application role (table owner) bypasses it.

---

## 2. Supabase Web DB Findings

### 2.1 Tables with `FORCE ROW LEVEL SECURITY` ✅ (10)
| Table | Migration |
|---|---|
| `public.tenants` | `004_rls_policies.sql` |
| `public.profiles` | `004_rls_policies.sql` |
| `public.roles` | `005_rbac_system.sql` |
| `public.permissions` | `005_rbac_system.sql` |
| `public.role_permissions` | `005_rbac_system.sql` |
| `public.user_roles` | `005_rbac_system.sql` |
| `public.audit_logs` | `006_audit_logs.sql` |
| `conversation_sessions` | `20260421000000_add_rls_to_booking_tables.sql` |
| `conversation_messages` | `20260421000000_add_rls_to_booking_tables.sql` |
| `booking_intents` | `20260421000000_add_rls_to_booking_tables.sql` |

### 2.2 Tables with `ENABLE ROW LEVEL SECURITY` but **missing `FORCE`** ⚠️ (all other 30+ tables)
Examples: `patients`, `appointments`, `invoices`, `inventory`, `documents`, `tasks`, `audit_log`, `push_tokens`, `push_notification_queue`, `consent_artifacts`, `consent_audit_log`, `data_access_log`, `compliance_alerts`, `compliance_alert_config`, `notification_preferences`, `upload_sessions`, `sync_checkpoints`, `patients_deleted`, `appointments_deleted`, `compliance_audit_schedules`, `compliance_report_schedules`, `compliance_schedule_jobs`, `patient_vitals`, `patient_lab_results`, `patient_diagnoses`, `patient_imaging_studies`, `patient_clinical_notes`, `patient_medications`, `wards`, `beds`, `compliance_items`, `user_settings`.

> **Risk**: `service_role` (and table owner) bypasses RLS on all of these. In Supabase, `service_role` bypasses RLS by default; `FORCE` is the only way to bind it.

### 2.3 Table with `ENABLE` but **zero policies** 🔴
| Table | Migration |
|---|---|
| `kv_store_24f09bbb` | `20260131103632_create_kv_table_24f09bbb.sql` |

> **Risk**: No role can read/write via PostgREST except by bypassing RLS (i.e. `service_role` or owner). If that is intentional, document it; otherwise add policies.

### 2.4 Orphaned policy references — tables **not created** in Supabase migrations 🔴
The following tables are referenced in Supabase RLS migrations but **no `CREATE TABLE` exists in any Supabase migration**:
- `appointments` — referenced in `20260228120000_tenant_rls_policies.sql` and `20260508000000_appointments_patient_rls.sql`
- `invoices` — referenced in `20260228120000_tenant_rls_policies.sql`
- `documents` — referenced in `20260228120000_tenant_rls_policies.sql`
- `tasks` — referenced in `20260228120000_tenant_rls_policies.sql`

> **Risk**: Fresh DB migration runs will fail with `relation "appointments" does not exist` (or similar).

### 2.5 Duplicate / overlapping policies on `audit_logs`
- `006_audit_logs.sql` creates `audit_logs_select_tenant_isolation` and `audit_logs_insert_tenant_isolation`.
- `010_audit_logging.sql` creates `audit_log_select_admin`, `audit_log_select_own`, `audit_log_select_compliance`, `audit_log_insert`, `audit_log_update`, `audit_log_delete` (on `audit_log`, not `audit_logs`).
- `20260228120000_tenant_rls_policies.sql` creates `tenant_isolation_audit_logs` on `audit_logs`.

> **Note**: There are two similarly-named tables (`audit_logs` vs `audit_log`). Ensure this is intentional and not a naming drift.

### 2.6 Deprecated function usage
`20260224093000_012_harden_service_role_policies.sql` uses `auth.role() = 'service_role'`.

> `auth.role()` is **deprecated** by Supabase. Recommended replacement: `TO service_role` clause or `auth.jwt() ->> 'role' = 'service_role'`.

---

## 3. Encore Backend DB Findings

Each Encore service owns a separate database. RLS is defined per-service via `*.up.sql` migrations.

### 3.1 Tables **completely missing RLS** 🔴

| Service | Table | Notes |
|---|---|---|
| `inpatient` | `wards` | PHI (ward names, capacities) |
| `inpatient` | `beds` | PHI |
| `inpatient` | `admissions` | Core PHI |
| `inpatient` | `discharge_summaries` | Core PHI |
| `inpatient` | `audit_logs` | Audit trail without RLS |
| `referrals` | `referrals` | Cross-hospital PHI |
| `agent` | `voice_sessions` | Voice data |
| `agent` | `llm_usage_records` | Usage / cost data |
| `agent` | `agent_audit_logs` | Audit trail without RLS |
| `mobile` | `mobile_device_tokens` | Sensitive token hashes |
| `mobile` | `mobile_audit_logs` | Audit trail without RLS |
| `engagement` | `health_timeline_events` | PHI |
| `engagement` | `appointment_reminders` | PHI |
| `engagement` | `health_education_articles` | Content data |
| `compliance` | `compliance_reports` | Compliance data |
| `compliance` | `anonymization_jobs` | Compliance data |
| `billing` | `audit_logs` | Audit trail without RLS |
| `patients` | `audit_logs` | Audit trail without RLS |
| `reports` | `audit_logs` | Audit trail without RLS |
| `inventory` | `audit_logs` | Audit trail without RLS |
| `appointments` | `audit_logs` | Audit trail without RLS |

> **Risk**: Tenant isolation is not enforced at the database level for these tables. A bug or SQL injection in the Go layer could expose data across tenants.

### 3.2 Tables with RLS but **missing `FORCE ROW LEVEL SECURITY`** ⚠️
**All** backend tables that have RLS lack `FORCE`. Examples:
`appointments`, `profiles`, `claim_documents`, `idempotency_keys`, `agent_booking_confirmations`, `agent_jobs`, `agent_job_steps`, `inventory`, `stock_adjustments`, `reorder_alerts`, `lab_results`, `lab_panels`, `lab_panel_tests`, `fulfillment_queue`, `invoices`, `invoice_items`, `payments`, `insurance_claims`, `jobs`, `audit_logs` (observability), `audit_log` (observability), `scheduled_reports`, `report_history`, `report_jobs`, `analytics_cache`, `shifts`, `shift_attendance`, `tenants`, `tasks`, `security_events`, `patients`, `roles`, `permissions`, `role_permissions`, `user_roles`, `abdm_abha_records`, `abdm_consent_artifacts`, `abdm_callback_logs`.

> **Risk**: The Encore application connects as the table owner (or a role with `BYPASSRLS`), so RLS policies are **silently ignored** at runtime. `FORCE` is required for RLS to have any effect in the backend.

### 3.3 Migration referencing non-existent tables 🔴
`services/backend/mobile/migrations/004_patient_rls_policies.up.sql` creates policies on:
- `patient_vitals`
- `patient_lab_results`
- `patient_diagnoses`
- `patient_imaging_studies`
- `patient_clinical_notes`

These tables are **not created in the `mobile` service DB**. They exist in the Supabase DB (or the `patients` service DB). Running this migration against the `mobile` DB will fail.

---

## 4. Policy Pattern Gaps

- **No `WITH CHECK` on backend `tenant_isolation` policies**: Most backend policies use a bare `USING` expression (e.g., `tenant_id = current_setting('app.current_tenant')::UUID`) without an explicit `WITH CHECK`. For `ALL` policies, Postgres defaults `WITH CHECK` to the `USING` expression, so this is technically safe, but it is brittle and easy to break if someone later adds a `FOR SELECT` clause.
- **Patient-scoped policies only `FOR SELECT`**: `mobile/migrations/004_patient_rls_policies.up.sql` grants patients read-only access to their own clinical records. There are no corresponding `INSERT`/`UPDATE`/`DELETE` policies, which may be intentional but should be documented.

---

## 5. Recommendations (Fixes)

1. **Add `FORCE ROW LEVEL SECURITY`** to every Supabase table that is exposed via the Data API (i.e. all tables except maybe `kv_store_24f09bbb` if it is intentionally service-only).
2. **Fix orphaned references**: Either create the missing tables (`appointments`, `invoices`, `documents`, `tasks`) in Supabase migrations, or remove the orphaned `ALTER TABLE / CREATE POLICY` statements from `20260228120000_tenant_rls_policies.sql`.
3. **Add missing policies** to `kv_store_24f09bbb` or document why it is policy-free.
4. **Replace deprecated `auth.role()`** with `TO service_role` or `auth.jwt() ->> 'role' = 'service_role'`.
5. **Add RLS to all backend tables** that store tenant-scoped or PHI data. Prioritize:
   - `inpatient.*` (wards, beds, admissions, discharge_summaries)
   - `referrals`
   - `mobile_device_tokens`
   - `agent` tables (voice_sessions, llm_usage_records, agent_audit_logs)
   - `engagement` tables (health_timeline_events, appointment_reminders)
   - `compliance` tables (compliance_reports, anonymization_jobs)
   - Every service-specific `audit_logs` table
6. **Add `FORCE ROW LEVEL SECURITY`** to every backend table that has RLS, so the application role cannot bypass it.
7. **Fix or remove** `services/backend/mobile/migrations/004_patient_rls_policies.up.sql` if the target tables do not exist in the `mobile` DB.
8. **Clarify `audit_logs` vs `audit_log` naming** and consolidate if they are duplicates.

---

## 6. Files Referenced

- `supabase/migrations/004_rls_policies.sql`
- `supabase/migrations/005_rbac_system.sql`
- `supabase/migrations/006_audit_logs.sql`
- `supabase/migrations/010_audit_logging.sql`
- `supabase/migrations/20260224093000_012_harden_service_role_policies.sql`
- `supabase/migrations/20260228120000_tenant_rls_policies.sql`
- `supabase/migrations/20260421000000_add_rls_to_booking_tables.sql`
- `supabase/migrations/20260508000000_appointments_patient_rls.sql`
- `services/backend/*/migrations/*.up.sql` (all backend services)
- `services/backend/infra-config.production.json`
