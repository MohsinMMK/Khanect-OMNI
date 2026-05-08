# Implementation Plan: Phase 09 — RLS Audit & Fix

## 1. Phase Goal
Add missing Row Level Security policies and FORCE RLS to all Encore backend tables, fix the broken mobile migration referencing non-existent tables, and document the BYPASSRLS gap without removing it.

## 2. REQ-ID Traceability Table

| REQ-ID | Requirement | Wave | Owner File(s) | Verification |
|--------|-------------|------|---------------|--------------|
| REQ-RLS01 | ENABLE RLS + policy on `inpatient.admissions` | 1 | `inpatient/migrations/003_inpatient_rls.up.sql` | `encore check --tests`; pg_policies query |
| REQ-RLS02 | ENABLE RLS + policy on `inpatient.discharge_summaries` | 1 | `inpatient/migrations/003_inpatient_rls.up.sql` | `encore check --tests`; pg_policies query |
| REQ-RLS03 | ENABLE RLS + policy on `agent.voice_sessions` | 1 | `agent/migrations/008_agent_rls.up.sql` | `encore check --tests`; pg_policies query |
| REQ-RLS04 | ENABLE RLS + policy on `agent.agent_audit_logs` | 1 | `agent/migrations/008_agent_rls.up.sql` | `encore check --tests`; pg_policies query |
| REQ-RLS05 | Add `tenant_id` to `referrals.referrals`, backfill, add RLS | 1 | `referrals/migrations/002_add_tenant_id.up.sql`, `003_referrals_rls.up.sql` | `encore check --tests`; count(tenant_id IS NULL) = 0 |
| REQ-RLS06 | ENABLE RLS + policy on `engagement.health_timeline_events` | 2 | `engagement/migrations/002_engagement_rls.up.sql` | `encore check --tests`; pg_policies query |
| REQ-RLS07 | ENABLE RLS + policy on `engagement.appointment_reminders` | 2 | `engagement/migrations/002_engagement_rls.up.sql` | `encore check --tests`; pg_policies query |
| REQ-RLS08 | ENABLE RLS + policy on `compliance.compliance_reports` | 2 | `compliance/migrations/002_compliance_rls.up.sql` | `encore check --tests`; pg_policies query |
| REQ-RLS09 | ENABLE RLS + policy on `compliance.anonymization_jobs` | 2 | `compliance/migrations/002_compliance_rls.up.sql` | `encore check --tests`; pg_policies query |
| REQ-RLS10 | ENABLE RLS + policy on all service `audit_logs` tables | 2 | `*/migrations/*_audit_logs_rls.up.sql` (6 files) | `encore check --tests`; pg_policies query per DB |
| REQ-RLS11 | Add `FORCE ROW LEVEL SECURITY` to every Encore table that already has RLS | 2 | `*/migrations/*_force_rls.up.sql` (16 files) | `encore check --tests`; pg_class query (relforcerowsecurity = true) |
| REQ-RLS12 | Fix or remove `mobile/migrations/004_patient_rls_policies.up.sql` | 3 | `mobile/migrations/004_patient_rls_policies.up.sql`, `004_patient_rls_policies.down.sql` | Fresh `encore run` bootstrap passes |
| REQ-RLS13 | Create `.planning/codebase/RLS_INVENTORY.md` | 3 | `.planning/codebase/RLS_INVENTORY.md` | File exists and lists ≥90 tables |
| REQ-RLS14 | Add negative tests (cross-tenant SELECT asserts zero rows) | 3 | `services/backend/test/integration/rls_negative_test.go` | `go test` passes |
| REQ-RLS15 | Document BYPASSRLS gap and future enforcement plan | 3 | `.planning/codebase/RLS_INVENTORY.md` (section) | Document contains explicit gap section |

## 3. File List

### New Migrations (28 up + 28 down = 56 files)

| # | Path | Lines (est.) | Purpose |
|---|------|--------------|---------|
| 1 | `services/backend/inpatient/migrations/003_inpatient_rls.up.sql` | 25 | admissions, discharge_summaries, audit_logs: ENABLE + POLICY + FORCE |
| 2 | `services/backend/inpatient/migrations/003_inpatient_rls.down.sql` | 10 | Drop policies, DISABLE RLS (idempotent IF EXISTS) |
| 3 | `services/backend/agent/migrations/008_agent_rls.up.sql` | 20 | voice_sessions, agent_audit_logs: ENABLE + POLICY + FORCE |
| 4 | `services/backend/agent/migrations/008_agent_rls.down.sql` | 8 | Drop policies, DISABLE RLS |
| 5 | `services/backend/referrals/migrations/002_add_tenant_id.up.sql` | 25 | Add tenant_id column, backfill from from_hospital_id, trigger for auto-populate |
| 6 | `services/backend/referrals/migrations/002_add_tenant_id.down.sql` | 5 | Drop trigger, drop column |
| 7 | `services/backend/referrals/migrations/003_referrals_rls.up.sql` | 15 | referrals: ENABLE + POLICY + FORCE |
| 8 | `services/backend/referrals/migrations/003_referrals_rls.down.sql` | 5 | Drop policy, DISABLE RLS |
| 9 | `services/backend/engagement/migrations/002_engagement_rls.up.sql` | 20 | health_timeline_events, appointment_reminders: ENABLE + POLICY + FORCE |
| 10 | `services/backend/engagement/migrations/002_engagement_rls.down.sql` | 8 | Drop policies, DISABLE RLS |
| 11 | `services/backend/compliance/migrations/002_compliance_rls.up.sql` | 20 | compliance_reports, anonymization_jobs: ENABLE + POLICY + FORCE |
| 12 | `services/backend/compliance/migrations/002_compliance_rls.down.sql` | 8 | Drop policies, DISABLE RLS |
| 13 | `services/backend/appointments/migrations/005_audit_logs_rls.up.sql` | 12 | audit_logs: ENABLE + POLICY + FORCE |
| 14 | `services/backend/appointments/migrations/005_audit_logs_rls.down.sql` | 5 | Drop policy, DISABLE RLS |
| 15 | `services/backend/patients/migrations/003_audit_logs_rls.up.sql` | 12 | audit_logs: ENABLE + POLICY + FORCE |
| 16 | `services/backend/patients/migrations/003_audit_logs_rls.down.sql` | 5 | Drop policy, DISABLE RLS |
| 17 | `services/backend/billing/migrations/004_audit_logs_rls.up.sql` | 12 | audit_logs: ENABLE + POLICY + FORCE |
| 18 | `services/backend/billing/migrations/004_audit_logs_rls.down.sql` | 5 | Drop policy, DISABLE RLS |
| 19 | `services/backend/inventory/migrations/003_audit_logs_rls.up.sql` | 12 | audit_logs: ENABLE + POLICY + FORCE |
| 20 | `services/backend/inventory/migrations/003_audit_logs_rls.down.sql` | 5 | Drop policy, DISABLE RLS |
| 21 | `services/backend/reports/migrations/004_audit_logs_rls.up.sql` | 12 | audit_logs: ENABLE + POLICY + FORCE |
| 22 | `services/backend/reports/migrations/004_audit_logs_rls.down.sql` | 5 | Drop policy, DISABLE RLS |
| 23 | `services/backend/agent/migrations/009_force_rls.up.sql` | 10 | FORCE RLS on agent_jobs, agent_job_steps, agent_booking_confirmations |
| 24 | `services/backend/agent/migrations/009_force_rls.down.sql` | 5 | No-op (no DOWN for FORCE; keep empty comment) |
| 25 | `services/backend/auth/migrations/002_force_rls.up.sql` | 5 | FORCE RLS on profiles |
| 26 | `services/backend/auth/migrations/002_force_rls.down.sql` | 2 | No-op |
| 27 | `services/backend/abdm/migrations/002_force_rls.up.sql` | 8 | FORCE RLS on abdm_abha_records, abdm_consent_artifacts, abdm_callback_logs |
| 28 | `services/backend/abdm/migrations/002_force_rls.down.sql` | 2 | No-op |
| 29 | `services/backend/appointments/migrations/006_force_rls.up.sql` | 5 | FORCE RLS on appointments |
| 30 | `services/backend/appointments/migrations/006_force_rls.down.sql` | 2 | No-op |
| 31 | `services/backend/billing/migrations/005_force_rls.up.sql` | 10 | FORCE RLS on invoices, invoice_items, payments, insurance_claims, claim_documents |
| 32 | `services/backend/billing/migrations/005_force_rls.down.sql` | 2 | No-op |
| 33 | `services/backend/fulfillment/migrations/003_force_rls.up.sql` | 10 | FORCE RLS on fulfillment_queue, lab_results, lab_panels, lab_panel_tests |
| 34 | `services/backend/fulfillment/migrations/003_force_rls.down.sql` | 2 | No-op |
| 35 | `services/backend/idempotency/migrations/002_force_rls.up.sql` | 5 | FORCE RLS on idempotency_keys |
| 36 | `services/backend/idempotency/migrations/002_force_rls.down.sql` | 2 | No-op |
| 37 | `services/backend/inventory/migrations/004_force_rls.up.sql` | 8 | FORCE RLS on inventory, stock_adjustments, reorder_alerts |
| 38 | `services/backend/inventory/migrations/004_force_rls.down.sql` | 2 | No-op |
| 39 | `services/backend/jobs/migrations/002_force_rls.up.sql` | 5 | FORCE RLS on jobs |
| 40 | `services/backend/jobs/migrations/002_force_rls.down.sql` | 2 | No-op |
| 41 | `services/backend/mobile/migrations/007_force_rls.up.sql` | 8 | FORCE RLS on tasks, shifts, shift_attendance |
| 42 | `services/backend/mobile/migrations/007_force_rls.down.sql` | 2 | No-op |
| 43 | `services/backend/observability/migrations/002_force_rls.up.sql` | 8 | FORCE RLS on audit_logs, audit_log |
| 44 | `services/backend/observability/migrations/002_force_rls.down.sql` | 2 | No-op |
| 45 | `services/backend/patients/migrations/004_force_rls.up.sql` | 5 | FORCE RLS on patients |
| 46 | `services/backend/patients/migrations/004_force_rls.down.sql` | 2 | No-op |
| 47 | `services/backend/rbac/migrations/002_force_rls.up.sql` | 10 | FORCE RLS on roles, permissions, role_permissions, user_roles |
| 48 | `services/backend/rbac/migrations/002_force_rls.down.sql` | 2 | No-op |
| 49 | `services/backend/reports/migrations/005_force_rls.up.sql` | 8 | FORCE RLS on scheduled_reports, report_history, report_jobs, analytics_cache |
| 50 | `services/backend/reports/migrations/005_force_rls.down.sql` | 2 | No-op |
| 51 | `services/backend/security/migrations/002_force_rls.up.sql` | 5 | FORCE RLS on security_events |
| 52 | `services/backend/security/migrations/002_force_rls.down.sql` | 2 | No-op |
| 53 | `services/backend/tenant/migrations/002_force_rls.up.sql` | 5 | FORCE RLS on tenants |
| 54 | `services/backend/tenant/migrations/002_force_rls.down.sql` | 2 | No-op |

### Modified Files (2 files)

| # | Path | Lines (est.) | Change |
|---|------|--------------|--------|
| 1 | `services/backend/mobile/migrations/004_patient_rls_policies.up.sql` | 8 | Replace body with no-op `DO $$ BEGIN /* noop — tables live in patients service DB */ END $$;` |
| 2 | `services/backend/mobile/migrations/004_patient_rls_policies.down.sql` | 3 | Replace body with no-op `DO $$ BEGIN /* noop */ END $$;` |

### New Non-Migration Files (2 files)

| # | Path | Lines (est.) | Purpose |
|---|------|--------------|---------|
| 1 | `.planning/codebase/RLS_INVENTORY.md` | 150 | Master table: service, table, DB, tenant_id?, RLS enabled?, FORCE?, policy names |
| 2 | `services/backend/test/integration/rls_negative_test.go` | 80 | Cross-tenant SELECT negative tests |

**Total estimated new/changed lines:** ~1,050 lines across 60 files.

## 4. Wave Breakdown

### Wave 1: Critical PHI Tables
**Theme:** Highest-risk PHI tables in inpatient, agent, and referrals services.

| # | Task | Owner File(s) | Dependencies | Success Criteria |
|---|------|---------------|--------------|------------------|
| 1.1 | Add RLS to `inpatient.admissions` and `inpatient.discharge_summaries` | `inpatient/migrations/003_inpatient_rls.up.sql` | None | `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` succeeds; `CREATE POLICY tenant_isolation_admissions` and `tenant_isolation_discharge_summaries` exist in `pg_policies`; `ALTER TABLE ... FORCE ROW LEVEL SECURITY` succeeds |
| 1.2 | Add RLS to `agent.voice_sessions` and `agent.agent_audit_logs` | `agent/migrations/008_agent_rls.up.sql` | None | Same pattern as 1.1; policies named `tenant_isolation_voice_sessions` and `tenant_isolation_agent_audit_logs` |
| 1.3 | Add `tenant_id` column to `referrals.referrals`, backfill from `from_hospital_id`, add BEFORE INSERT/UPDATE trigger to auto-populate `tenant_id` from `from_hospital_id` when NULL | `referrals/migrations/002_add_tenant_id.up.sql` | None | Column exists and is NOT NULL after backfill; zero rows with `tenant_id = '00000000-0000-0000-0000-000000000000'` after migration completes; trigger `trigger_referrals_set_tenant_id` exists |
| 1.4 | Add RLS to `referrals.referrals` | `referrals/migrations/003_referrals_rls.up.sql` | Task 1.3 | Policy `tenant_isolation_referrals` exists; FORCE applied |
| 1.5 | Run `encore check --tests` and verify all green | N/A | Tasks 1.1–1.4 | Command exits 0 |

**Wave 1 estimated effort:** 4 tasks, 6 files, ~120 lines.

---

### Wave 2: Operational Tables + FORCE RLS + audit_logs Across Services
**Theme:** Complete coverage for engagement, compliance, all service audit_logs, and FORCE RLS on every existing RLS table.

| # | Task | Owner File(s) | Dependencies | Success Criteria |
|---|------|---------------|--------------|------------------|
| 2.1 | Add RLS to `engagement.health_timeline_events` and `engagement.appointment_reminders` | `engagement/migrations/002_engagement_rls.up.sql` | None | Policies `tenant_isolation_health_timeline_events` and `tenant_isolation_appointment_reminders` exist; FORCE applied |
| 2.2 | Add RLS to `compliance.compliance_reports` and `compliance.anonymization_jobs` | `compliance/migrations/002_compliance_rls.up.sql` | None | Policies `tenant_isolation_compliance_reports` and `tenant_isolation_anonymization_jobs` exist; FORCE applied |
| 2.3 | Add RLS to `appointments.audit_logs` | `appointments/migrations/005_audit_logs_rls.up.sql` | None | Policy `tenant_isolation_audit_logs` exists; FORCE applied |
| 2.4 | Add RLS to `patients.audit_logs` | `patients/migrations/003_audit_logs_rls.up.sql` | None | Policy `tenant_isolation_audit_logs` exists; FORCE applied |
| 2.5 | Add RLS to `billing.audit_logs` | `billing/migrations/004_audit_logs_rls.up.sql` | None | Policy `tenant_isolation_audit_logs` exists; FORCE applied |
| 2.6 | Add RLS to `inventory.audit_logs` | `inventory/migrations/003_audit_logs_rls.up.sql` | None | Policy `tenant_isolation_audit_logs` exists; FORCE applied |
| 2.7 | Add RLS to `reports.audit_logs` | `reports/migrations/004_audit_logs_rls.up.sql` | None | Policy `tenant_isolation_audit_logs` exists; FORCE applied |
| 2.8 | Add RLS to `inpatient.audit_logs` (combined in same file as 1.1) | `inpatient/migrations/003_inpatient_rls.up.sql` | None | Policy `tenant_isolation_audit_logs` exists; FORCE applied |
| 2.9 | Add `FORCE ROW LEVEL SECURITY` to every existing RLS-enabled table across all services | `*/migrations/*_force_rls.up.sql` (16 files) | None | Query `SELECT relname FROM pg_class WHERE relforcerowsecurity = true` returns ≥50 tables including all listed in each migration |
| 2.10 | Run `encore check --tests` and `git diff --stat` review | N/A | Tasks 2.1–2.9 | `encore check --tests` exits 0; diff shows only planned SQL files |

**Wave 2 estimated effort:** 10 tasks, 22 files, ~420 lines.

---

### Wave 3: Fix Broken Migration + Inventory Doc + Negative Tests + BYPASSRLS Documentation
**Theme:** Cleanup, documentation, and verification.

| # | Task | Owner File(s) | Dependencies | Success Criteria |
|---|------|---------------|--------------|------------------|
| 3.1 | Replace `mobile/migrations/004_patient_rls_policies.up.sql` and `.down.sql` with no-op blocks to prevent fresh-DB bootstrap failures | `mobile/migrations/004_patient_rls_policies.up.sql`, `mobile/migrations/004_patient_rls_policies.down.sql` | None | `encore run` on fresh DB does not fail; `pg_policies` in mobile DB shows no policies for `patient_vitals`, `patient_lab_results`, etc. |
| 3.2 | Create `.planning/codebase/RLS_INVENTORY.md` with master table of every table, service, DB, tenant_id presence, RLS status, FORCE status, and policy names | `.planning/codebase/RLS_INVENTORY.md` | Waves 1 & 2 complete | Document lists ≥90 tables; includes a "BYPASSRLS Gap" section (REQ-RLS15) |
| 3.3 | Add integration negative tests that set `app.current_tenant` to a foreign UUID and assert cross-tenant SELECT returns zero rows on representative tables (admissions, voice_sessions, referrals, health_timeline_events, compliance_reports, one audit_logs table) | `services/backend/test/integration/rls_negative_test.go` | Waves 1 & 2 complete | `go test ./test/integration/...` passes; each sub-test asserts `len(rows) == 0` |
| 3.4 | Final verification gate: `encore check --tests`, lint, typecheck, full diff review | N/A | Tasks 3.1–3.3 | All verification gates from CONTEXT.md pass |

**Wave 3 estimated effort:** 4 tasks, 3 files, ~230 lines.

## 5. Rollback Plan

### Per-Wave Rollback

**Wave 1:**
- Run each corresponding `.down.sql` migration in reverse order:
  1. `referrals/migrations/003_referrals_rls.down.sql`
  2. `referrals/migrations/002_add_tenant_id.down.sql`
  3. `agent/migrations/008_agent_rls.down.sql`
  4. `inpatient/migrations/003_inpatient_rls.down.sql`
- If `.down.sql` is no-op (empty comment), no action needed.
- Verify: `SELECT * FROM pg_policies WHERE tablename IN ('admissions','discharge_summaries','voice_sessions','agent_audit_logs','referrals');` returns zero rows.

**Wave 2:**
- Run each corresponding `.down.sql` migration in reverse order.
- For FORCE RLS migrations: there is no `.down.sql` action because `FORCE` cannot be safely undone without knowing prior state (tables may have needed FORCE). Document this as one-way.
- If critical failure: restore from pre-migration DB snapshot.

**Wave 3:**
- Revert `mobile/migrations/004_patient_rls_policies.up.sql` to original content via git checkout.
- Delete `.planning/codebase/RLS_INVENTORY.md` and `services/backend/test/integration/rls_negative_test.go`.

### Emergency Procedure
If any migration fails mid-wave and cannot be rolled back via `.down.sql`:
1. Stop `encore run` / deployment.
2. Restore the affected database from the latest automated backup (CloudNativePG scheduled backups).
3. Re-apply all prior migrations from baseline.
4. Debug the failing migration in dev before re-attempting.

## 6. DAG Dependency Graph (Text Format)

```
Wave 1: Critical PHI
├── inpatient:003_inpatient_rls ──→ (no deps)
├── agent:008_agent_rls ──────────→ (no deps)
├── referrals:002_add_tenant_id ──→ (no deps)
└── referrals:003_referrals_rls ──→ referrals:002_add_tenant_id

Wave 2: Operational + FORCE RLS + audit_logs
├── engagement:002_engagement_rls ─→ (no deps)
├── compliance:002_compliance_rls ─→ (no deps)
├── appointments:005_audit_logs_rls ─→ (no deps)
├── patients:003_audit_logs_rls ───→ (no deps)
├── billing:004_audit_logs_rls ────→ (no deps)
├── inventory:003_audit_logs_rls ──→ (no deps)
├── reports:004_audit_logs_rls ────→ (no deps)
└── FORCE RLS (16 files across all services) ─→ (no deps)
    ├── agent:009_force_rls
    ├── auth:002_force_rls
    ├── abdm:002_force_rls
    ├── appointments:006_force_rls
    ├── billing:005_force_rls
    ├── fulfillment:003_force_rls
    ├── idempotency:002_force_rls
    ├── inventory:004_force_rls
    ├── jobs:002_force_rls
    ├── mobile:007_force_rls
    ├── observability:002_force_rls
    ├── patients:004_force_rls
    ├── rbac:002_force_rls
    ├── reports:005_force_rls
    ├── security:002_force_rls
    └── tenant:002_force_rls

Wave 3: Documentation + Cleanup + Tests
├── mobile:004_fix ───────────────→ (no deps; can run anytime, but safest after Wave 2)
├── RLS_INVENTORY.md ─────────────→ Wave 1 + Wave 2 complete
├── rls_negative_test.go ─────────→ Wave 1 + Wave 2 complete
└── verification_gate ────────────→ Wave 3 all tasks
```

### Key Notes on DAG
- **No cross-service DB dependencies.** Each Encore service has its own database, so all migrations across services are parallel-safe.
- **Only intra-service dependency:** `referrals:003` depends on `referrals:002` (tenant_id must exist before RLS policy can reference it).
- **Wave 3 soft dependency:** Inventory and negative tests require Waves 1 & 2 to be applied so that the tables/policies they reference actually exist.
