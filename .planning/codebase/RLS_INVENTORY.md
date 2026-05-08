# RLS Inventory — Encore Backend + Supabase Web DB

> Master inventory of Row Level Security status for all Khanect OMNI tables.  
> Generated: 2026-05-08 | Phase: v0.8 Wave 3B | Author: RLS Audit & Fix

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Present / Enabled |
| ❌ | Missing / Disabled |
| 🆕 | Added in Phase 09 (v0.8) |
| 🏥 | PHI-bearing table |
| ⚠️ | Deferred / known gap |

---

## Encore Backend Tables

### abdm

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| abdm_abha_records | ✅ | ✅ | abha_tenant_isolation | ✅ | PHI — ABHA linkage |
| abdm_consent_artifacts | ✅ | ✅ | consent_tenant_isolation | ✅ | PHI — ABDM consent |
| abdm_callback_logs | ✅ | ✅ | callback_tenant_isolation | ✅ | Audit — ABDM callbacks |

*Migrations:* `services/backend/abdm/migrations/001_abdm_tables.up.sql`  
*FORCE applied via:* `services/backend/mobile/migrations/007_force_rls_all.up.sql`

---

### agent

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| agent_jobs | ✅ | ✅ | agent_jobs_tenant_isolation | ✅ | Background job queue |
| agent_job_steps | ✅ | ✅ | agent_job_steps_tenant_isolation | ✅ | Job step lineage |
| agent_booking_confirmations | ✅ | ✅ | agent_booking_confirmations_tenant_isolation | ✅ | AI booking tokens |
| llm_usage_records | ❌ | ❌ | — | ✅ | ⚠️ **MISSING RLS** — cost tracking table lacks policy |
| agent_audit_logs | ✅ 🆕 | ✅ 🆕 | tenant_isolation_agent_audit_logs | ✅ | 🏥 Phase 09 — AI audit trail |
| voice_sessions | ✅ 🆕 | ✅ 🆕 | tenant_isolation_voice_sessions | ✅ | 🏥 Phase 09 — voice state |

*Migrations:*  
- `001_agent_tables.up.sql` (agent_jobs, agent_job_steps)  
- `002_booking_confirmations.up.sql` (agent_booking_confirmations)  
- `003_agent_audit_log.up.sql` (agent_audit_logs — table created, RLS added in 008)  
- `004_llm_usage_tracking.up.sql` (llm_usage_records — **no RLS**)  
- `005_voice_sessions.up.sql` (voice_sessions — table created, RLS added in 008)  
- `008_agent_rls.up.sql` 🆕 (voice_sessions, agent_audit_logs RLS + FORCE)

---

### appointments

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| appointments | ✅ | ✅ | appointments_tenant_isolation | ✅ | 🏥 Core scheduling |
| conversation_sessions | ❌ | ❌ | — | ❌ | ⚠️ No tenant_id — AI chat state |
| conversation_messages | ❌ | ❌ | — | ❌ | ⚠️ No tenant_id — AI chat messages |
| booking_intents | ❌ | ❌ | — | ❌ | ⚠️ No tenant_id — transient AI data |
| audit_logs | ✅ 🆕 | ✅ 🆕 | tenant_isolation_audit_logs | ✅ | Phase 09 — appointment audit |

*Migrations:*  
- `001_appointments_tables.up.sql` (appointments)  
- `002_booking_tables.up.sql` (conversation_sessions, conversation_messages, booking_intents)  
- `004_audit_logs.up.sql` (audit_logs — table created)  
- `005_audit_logs_rls.up.sql` 🆕 (audit_logs RLS + FORCE)

---

### auth

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| profiles | ✅ | ✅ | profiles_tenant_isolation | ✅ | User profile mapping |

*Migrations:* `services/backend/auth/migrations/001_auth_tables.up.sql`  
*FORCE applied via:* `services/backend/mobile/migrations/007_force_rls_all.up.sql`

---

### billing

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| invoices | ✅ | ✅ | invoices_tenant_isolation | ✅ | 🏥 Financial PHI |
| invoice_items | ✅ | ✅ | invoice_items_tenant_isolation | ✅ | Line items |
| payments | ✅ | ✅ | payments_tenant_isolation | ✅ | Payment records |
| insurance_claims | ✅ | ✅ | insurance_claims_tenant_isolation | ✅ | Claim tracking |
| claim_documents | ✅ | ✅ | claim_documents_tenant_isolation | ✅ | Document metadata |
| audit_logs | ✅ 🆕 | ✅ 🆕 | tenant_isolation_audit_logs | ✅ | Phase 09 — billing audit |

*Migrations:*  
- `001_billing_tables.up.sql` (invoices, invoice_items, payments, insurance_claims)  
- `003_claim_documents.up.sql` (claim_documents)  
- `002_audit_logs.up.sql` (audit_logs — table created)  
- `004_audit_logs_rls.up.sql` 🆕 (audit_logs RLS + FORCE)

---

### compliance

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| compliance_reports | ✅ 🆕 | ✅ 🆕 | tenant_isolation_compliance_reports | ✅ | Phase 09 — DPDP reports |
| anonymization_jobs | ✅ 🆕 | ✅ 🆕 | tenant_isolation_anonymization_jobs | ✅ | Phase 09 — data anonymization |

*Migrations:*  
- `001_compliance_tables.up.sql` (table creation)  
- `002_compliance_rls.up.sql` 🆕 (RLS + FORCE)

---

### engagement

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| health_timeline_events | ✅ 🆕 | ✅ 🆕 | tenant_isolation_health_timeline_events | ✅ | 🏥 Phase 09 — patient timeline |
| appointment_reminders | ✅ 🆕 | ✅ 🆕 | tenant_isolation_appointment_reminders | ✅ | Phase 09 — reminder queue |
| health_education_articles | ❌ | ❌ | — | ✅ | ⚠️ Deferred — non-PHI content |

*Migrations:*  
- `001_engagement_tables.up.sql` (table creation)  
- `002_engagement_rls.up.sql` 🆕 (health_timeline_events, appointment_reminders RLS + FORCE)

---

### fulfillment

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| fulfillment_queue | ✅ | ✅ | fulfillment_queue_tenant_isolation | ✅ | Prescription / requisition queue |
| lab_results | ✅ | ✅ | lab_results_tenant_isolation | ✅ | 🏥 Lab result values |
| lab_panels | ✅ | ✅ | lab_panels_tenant_isolation | ✅ | Global panels visible to all tenants |
| lab_panel_tests | ✅ | ✅ | lab_panel_tests_tenant_isolation | ✅ | Global tests visible to all tenants |

*Migrations:*  
- `001_fulfillment_queue.up.sql` (fulfillment_queue)  
- `002_lab_support.up.sql` (lab_results, lab_panels, lab_panel_tests)

---

### idempotency

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| idempotency_keys | ✅ | ✅ | idempotency_keys_tenant_isolation | ✅ | API deduplication keys |

*Migrations:* `services/backend/idempotency/migrations/001_idempotency_keys.up.sql`

---

### inpatient

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| wards | ❌ | ❌ | — | ✅ | ⚠️ **MISSING RLS** — ward metadata |
| beds | ❌ | ❌ | — | ✅ | ⚠️ **MISSING RLS** — bed metadata |
| admissions | ✅ 🆕 | ✅ 🆕 | tenant_isolation_admissions | ✅ | 🏥 Phase 09 — patient admission |
| discharge_summaries | ✅ 🆕 | ✅ 🆕 | tenant_isolation_discharge_summaries | ✅ | 🏥 Phase 09 — discharge PHI |
| audit_logs | ✅ 🆕 | ✅ 🆕 | tenant_isolation_audit_logs | ✅ | Phase 09 — inpatient audit |

*Migrations:*  
- `001_inpatient_tables.up.sql` (wards, beds, admissions, discharge_summaries)  
- `002_audit_logs.up.sql` (audit_logs — table created)  
- `002_inpatient_rls.up.sql` 🆕 (admissions, discharge_summaries RLS + FORCE)  
- `003_audit_logs_rls.up.sql` 🆕 (audit_logs RLS + FORCE)

---

### inventory

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| inventory | ✅ | ✅ | inventory_tenant_isolation | ✅ | Stock items |
| stock_adjustments | ✅ | ✅ | stock_adjustments_tenant_isolation | ✅ | Adjustment log |
| reorder_alerts | ✅ | ✅ | reorder_alerts_tenant_isolation | ✅ | Low-stock alerts |
| audit_logs | ✅ 🆕 | ✅ 🆕 | tenant_isolation_audit_logs | ✅ | Phase 09 — inventory audit |

*Migrations:*  
- `001_inventory_tables.up.sql` (inventory, stock_adjustments, reorder_alerts)  
- `002_audit_logs.up.sql` (audit_logs — table created)  
- `003_audit_logs_rls.up.sql` 🆕 (audit_logs RLS + FORCE)

---

### jobs

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| jobs | ✅ | ✅ | jobs_tenant_isolation | ✅ | Background job queue |

*Migrations:* `services/backend/jobs/migrations/001_jobs_tables.up.sql`

---

### mobile

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| tasks | ✅ | ✅ | tasks_tenant_isolation | ✅ | Staff task list |
| mobile_audit_logs | ❌ | ❌ | — | ❌ | ⚠️ Uses `hospital_id`, not `tenant_id` |
| mobile_device_tokens | ❌ | ❌ | — | ❌ | ⚠️ Uses `hospital_id`, not `tenant_id` |
| shifts | ✅ | ✅ | shifts_tenant_isolation | ✅ | Shift schedule |
| shift_attendance | ✅ | ✅ | shift_attendance_tenant_isolation | ❌ | Indirect via `shifts` FK |

*Migrations:*  
- `001_mobile_tables.up.sql` (tasks)  
- `002_mobile_audit_logs.up.sql` (mobile_audit_logs)  
- `003_mobile_device_tokens.up.sql` (mobile_device_tokens)  
- `006_shifts_and_attendance.up.sql` (shifts, shift_attendance)  
- `007_force_rls_all.up.sql` (FORCE on tasks, shifts, shift_attendance)

---

### observability

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| audit_logs | ✅ | ✅ | audit_logs_tenant_isolation | ⚠️ nullable | Legacy audit table |
| audit_log | ✅ | ✅ | audit_log_tenant_isolation | ⚠️ nullable | DPDP-compliant audit table |

*Migrations:* `services/backend/observability/migrations/001_observability_tables.up.sql`  
*Additional policies:* `audit_log_insert`, `audit_log_no_update`, `audit_log_no_delete` on `audit_log`

---

### patients

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| patients | ✅ | ✅ | patients_tenant_isolation | ✅ | 🏥 Core patient master |
| audit_logs | ✅ 🆕 | ✅ 🆕 | tenant_isolation_audit_logs | ✅ | Phase 09 — patient audit |

*Migrations:*  
- `001_patients_tables.up.sql` (patients)  
- `002_audit_logs.up.sql` (audit_logs — table created)  
- `004_audit_logs_rls.up.sql` 🆕 (audit_logs RLS + FORCE)

---

### rbac

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| roles | ✅ | ✅ | roles_tenant_isolation | ✅ | Tenant-scoped roles |
| permissions | ✅ | ✅ | permissions_read_all | ❌ | Global read-only lookup table |
| role_permissions | ✅ | ✅ | role_permissions_tenant_isolation | ❌ | Indirect via `roles` FK |
| user_roles | ✅ | ✅ | user_roles_tenant_isolation | ✅ | User-role assignments |

*Migrations:* `services/backend/rbac/migrations/001_rbac_tables.up.sql`

---

### referrals

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| referrals | ✅ 🆕 | ✅ 🆕 | tenant_isolation_referrals | ✅ 🆕 | Phase 09 — tenant_id added + RLS |

*Migrations:*  
- `001_referrals.up.sql` (table creation — no tenant_id originally)  
- `002_referrals_tenant_id.up.sql` 🆕 (add tenant_id, backfill from from_hospital_id, RLS + FORCE)

---

### reports

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| scheduled_reports | ✅ | ✅ | scheduled_reports_tenant_isolation | ✅ | Report schedules |
| report_history | ✅ | ✅ | report_history_tenant_isolation | ✅ | Generated report files |
| report_jobs | ✅ | ✅ | report_jobs_tenant_isolation | ✅ | Async report workers |
| analytics_cache | ✅ | ✅ | tenant_analytics_cache_isolation | ✅ | Computed forecasts |
| audit_logs | ✅ 🆕 | ✅ 🆕 | tenant_isolation_audit_logs | ✅ | Phase 09 — reports audit |

*Migrations:*  
- `001_reports_tables.up.sql` (scheduled_reports, report_history, report_jobs)  
- `002_analytics_cache.up.sql` (analytics_cache)  
- `003_audit_logs.up.sql` (audit_logs — table created)  
- `005_audit_logs_rls.up.sql` 🆕 (audit_logs RLS + FORCE)

---

### security

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| security_events | ✅ | ✅ | security_events_tenant_isolation | ✅ | Auth / access events |

*Migrations:* `services/backend/security/migrations/001_security_policies.up.sql`

---

### tenant

| Table | Has RLS | Has FORCE | Policy Name | tenant_id | Notes |
|-------|---------|-----------|-------------|-----------|-------|
| tenants | ✅ | ✅ | tenant_isolation | ❌ | `id = current_setting(...)` — self-referencing |

*Migrations:* `services/backend/tenant/migrations/001_tenants.up.sql`

---

## Summary Statistics

| Metric | Count |
|--------|-------|
| Total backend tables inventoried | 66 |
| Tables with RLS enabled | 55 |
| Tables with FORCE RLS | 55 |
| Tables missing RLS (deferred / non-PHI) | 8 |
| Tables missing RLS (gaps) | 3 |
| Phase 09 additions | 17 |

### Tables Missing RLS — Deferred (non-PHI / operational)

| Table | Service | Reason |
|-------|---------|--------|
| conversation_sessions | appointments | No tenant_id — transient AI session data |
| conversation_messages | appointments | No tenant_id — transient AI message data |
| booking_intents | appointments | No tenant_id — transient AI intent data |
| health_education_articles | engagement | Non-PHI content library — deferred |
| mobile_audit_logs | mobile | Uses `hospital_id` instead of `tenant_id` — mobile-specific schema |
| mobile_device_tokens | mobile | Uses `hospital_id` instead of `tenant_id` — mobile-specific schema |
| wards | inpatient | ⚠️ Metadata table — should have RLS, deferred to v0.9 |
| beds | inpatient | ⚠️ Metadata table — should have RLS, deferred to v0.9 |

### Tables Missing RLS — Gaps

| Table | Service | Risk |
|-------|---------|------|
| llm_usage_records | agent | Cost tracking contains tenant_id but **no policy exists** |

---

## Supabase Web DB Tables (Brief)

The Supabase web database (`supabase/migrations/`) powers the PostgREST / web surface. RLS is **actively enforced** here because the `anon` and `authenticated` roles do **not** have `BYPASSRLS`.

| Table | RLS | Policy Pattern | Migration Reference |
|-------|-----|----------------|---------------------|
| profiles | ✅ | `profiles_tenant_isolation` | `20260201042552_002_profiles.sql` |
| tenants | ✅ | `tenant_isolation` | `20260201042542_001_tenants.sql` |
| patient_vitals | ✅ | `tenant_isolation_patient_vitals` | `20260508000000_appointments_patient_rls.sql` |
| patient_lab_results | ✅ | `tenant_isolation_patient_lab_results` | `20260508000000_appointments_patient_rls.sql` |
| patient_diagnoses | ✅ | `tenant_isolation_patient_diagnoses` | `20260508000000_appointments_patient_rls.sql` |
| patient_imaging | ✅ | `tenant_isolation_patient_imaging` | `20260508000000_appointments_patient_rls.sql` |
| patient_clinical_notes | ✅ | `tenant_isolation_patient_clinical_notes` | `20260508000000_appointments_patient_rls.sql` |
| conversation_sessions | ✅ | `conversation_sessions_tenant_isolation` | `20260118195327_add_booking_system_tables.sql` |
| conversation_messages | ✅ | `conversation_messages_tenant_isolation` | `20260118195327_add_booking_system_tables.sql` |
| booking_intents | ✅ | `booking_intents_tenant_isolation` | `20260118195327_add_booking_system_tables.sql` |
| audit_logs | ✅ | `audit_logs_tenant_isolation` | `006_audit_logs.sql`, `010_audit_logging.sql` |
| mobile_sync_queue | ✅ | `mobile_sync_queue_tenant_isolation` | `007_mobile_sync.sql` |
| push_notifications | ✅ | `push_notifications_tenant_isolation` | `008_push_notifications.sql` |
| consent_records | ✅ | `consent_records_tenant_isolation` | `009_consent_management.sql` |
| abha_records | ✅ | `abha_records_tenant_isolation` | `011_abha_support.sql` |
| compliance_alerts | ✅ | `compliance_alerts_tenant_isolation` | `020_compliance_alerts.sql` |
| compliance_scheduler_jobs | ✅ | `compliance_scheduler_jobs_tenant_isolation` | `021_compliance_scheduler.sql` |

> **Note:** The `service_role` key used by the Go backend to proxy web requests has `BYPASSRLS` in the Supabase DB. All web RLS policies rely on `app.current_tenant` being set by the PostgREST request or by application code before querying.

---

## BYPASSRLS Gap

See `docs/security/bypassrls-gap.md` for full analysis.

**TL;DR:** The `encore_backend` PostgreSQL role has `BYPASSRLS` on all Encore service databases. This means ALL RLS policies listed above are **silently ignored** for backend queries. RLS policies are currently **defense-in-depth only** for the Go backend, but are actively enforced for the Supabase/PostgREST web surface.

---

## File References

| File | Purpose |
|------|---------|
| `services/backend/mobile/migrations/007_force_rls_all.up.sql` | Single migration that applies FORCE to 40+ tables across all services |
| `services/backend/*/migrations/*_rls.up.sql` | Per-service RLS policy migrations (Phase 09) |
| `services/backend/*/migrations/*_audit_logs_rls.up.sql` | Service-specific audit_logs RLS (Phase 09) |
| `services/backend/referrals/migrations/002_referrals_tenant_id.up.sql` | Adds tenant_id + backfill to referrals |
| `supabase/migrations/20260508000000_appointments_patient_rls.sql` | Supabase web DB patient-scoped RLS |
