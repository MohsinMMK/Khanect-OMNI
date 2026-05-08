# Phase 09: RLS Audit & Fix — Context

> Synthesized from parallel research, local codebase audit, and risk assessment.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Add missing Row Level Security policies to critical backend tables. Fix broken migration references. Document RLS inventory. Do NOT remove BYPASSRLS.

**Out of scope:**
- Removing `BYPASSRLS` from `encore_backend` (requires connection-level `SET app.current_tenant` in Go first)
- Adding connection-level tenant context setting in Go middleware
- Testing all 16+ missing tables (focus on highest-risk PHI tables)
- Fixing `app.current_patient` policies (deferred to v0.9 — requires PostgREST hook or JWT claim propagation)

---

## Current State

### CRITICAL Finding
Go backend bypasses ALL RLS because `encore_backend` role has `BYPASSRLS`. This is intentional — background workers need cross-tenant access. RLS policies are currently **defense-in-depth only** for the backend, but are actively enforced for Supabase/PostgREST web surface.

### Tables Missing RLS (Highest Risk)
| Table | Service | tenant_id? | Risk |
|-------|---------|------------|------|
| `admissions` | inpatient | ✅ | Core PHI |
| `discharge_summaries` | inpatient | ✅ | Core PHI |
| `voice_sessions` | agent | ✅ | Voice data |
| `agent_audit_logs` | agent | ✅ | Audit trail |
| `referrals` | referrals | ❌ | No tenant_id column! |
| `health_timeline_events` | engagement | ✅ | PHI timeline |
| `appointment_reminders` | engagement | ✅ | PHI |
| `compliance_reports` | compliance | ✅ | Compliance data |
| `anonymization_jobs` | compliance | ✅ | Compliance data |
| `audit_logs` | appointments | ✅ | Audit trail |
| `audit_logs` | patients | ✅ | Audit trail |
| `audit_logs` | billing | ✅ | Audit trail |
| `audit_logs` | inventory | ✅ | Audit trail |
| `audit_logs` | inpatient | ✅ | Audit trail |
| `audit_logs` | reports | ✅ | Audit trail |

### Broken Migration
- `services/backend/mobile/migrations/004_patient_rls_policies.up.sql` creates policies on `patient_vitals`, `patient_lab_results`, etc. — these tables do NOT exist in the `mobile` service DB.

### Missing FORCE ROW LEVEL SECURITY
All Encore backend tables with RLS lack `FORCE`. Table owners bypass policies. Combined with `BYPASSRLS`, this means RLS is entirely decorative for backend queries today.

---

## Requirements (REQ-IDs)

### Wave 1: Critical PHI Tables
- **REQ-RLS01**: Add `ENABLE ROW LEVEL SECURITY` + policy to `inpatient.admissions`
- **REQ-RLS02**: Add `ENABLE ROW LEVEL SECURITY` + policy to `inpatient.discharge_summaries`
- **REQ-RLS03**: Add `ENABLE ROW LEVEL SECURITY` + policy to `agent.voice_sessions`
- **REQ-RLS04**: Add `ENABLE ROW LEVEL SECURITY` + policy to `agent.agent_audit_logs`
- **REQ-RLS05**: Add `tenant_id` column to `referrals.referrals`, backfill, add RLS policy

### Wave 2: Operational Tables + FORCE RLS
- **REQ-RLS06**: Add RLS to `engagement.health_timeline_events`
- **REQ-RLS07**: Add RLS to `engagement.appointment_reminders`
- **REQ-RLS08**: Add RLS to `compliance.compliance_reports`
- **REQ-RLS09**: Add RLS to `compliance.anonymization_jobs`
- **REQ-RLS10**: Add RLS to all service `audit_logs` tables (appointments, patients, billing, inventory, inpatient, reports)
- **REQ-RLS11**: Add `FORCE ROW LEVEL SECURITY` to all Encore tables that already have RLS

### Wave 3: Documentation + Cleanup
- **REQ-RLS12**: Fix or remove `mobile/migrations/004_patient_rls_policies.up.sql` (references non-existent tables in mobile DB)
- **REQ-RLS13**: Create `.planning/codebase/RLS_INVENTORY.md` listing every table, DB, RLS status, policy name
- **REQ-RLS14**: Add negative tests that attempt cross-tenant SELECT and assert zero rows
- **REQ-RLS15**: Document BYPASSRLS gap and future enforcement plan

---

## Architecture Decisions

1. **Do NOT remove BYPASSRLS** — would break background workers. Deferred to future phase after connection-level tenant context is implemented.
2. **Additive migrations only** — never DROP policies, never ALTER existing policies. Always create new migration files.
3. **Standard policy pattern**: `CREATE POLICY tenant_isolation_TABLENAME ON table FOR ALL TO encore_backend USING (tenant_id = current_setting('app.current_tenant')::UUID);`
4. **FORCE RLS** — add to all tables for consistency, even though BYPASSRLS currently nullifies it.
5. **referrals.tenant_id** — add as `UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000'` for existing rows, then backfill from `from_hospital_id`.

---

## Risks (Ranked)

| # | Risk | Severity | Mitigation |
|---|------|----------|------------|
| 1 | Removing BYPASSRLS breaks backend | CRITICAL | Explicitly out of scope |
| 2 | Adding RLS to existing tables with data fails | HIGH | Use IF NOT EXISTS, test in dev |
| 3 | referrals tenant_id backfill incorrect | MEDIUM | Map from_hospital_id → tenant_id |
| 4 | Mobile migration 004 fails on fresh DB | MEDIUM | Remove or fix in Wave 3 |
| 5 | FORCE RLS breaks pg_dump backups | LOW | Document; dump role has BYPASSRLS |
| 6 | Policy naming inconsistency | LOW | Use standard naming convention |

---

## Non-Goals

- Removing BYPASSRLS
- Adding connection-level SET app.current_tenant in Go
- Fixing app.current_patient policies
- Adding RLS to compliance/engagement non-PHI tables (health_education_articles)
- Rewriting all existing policies

---

## Verification Gate

Before marking complete:
1. All new migrations compile (`encore check --tests`)
2. RLS inventory document lists all tables
3. Negative tests assert cross-tenant access blocked
4. Mobile migration 004 fixed or removed
5. referrals table has tenant_id + RLS
6. `git diff --stat` shows planned files only

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
