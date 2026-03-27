# Phase 22: Nurse Clinical Tools - Research

**Research Date:** 2026-03-26
**Purpose:** Answer What do I need to know to PLAN this phase well?

---

## 1. Domain Analysis

### 1.1 Clinical Context

Nursing workflows follow strict protocols for patient safety and DPDP Act 2023 compliance.

#### Vitals Documentation
- Standard vitals: Temperature, BP, pulse, respiratory rate, SpO2, pain score, glucose, weight, height
- Frequency: q4h, q6h, q8h, q12h, daily (scheduled); PRN, spot-checks (unscheduled)
- Critical thresholds: Temp >104F or <95F, SpO2 <90%, Systolic BP >180 or <90, HR >120 or <50, Pain 8-10

#### MAR (Medication Administration Record)
- 6 Rights: patient, drug, dose, route, time, documentation
- Statuses: Given, Refused, Unavailable, Held per protocol, Missed, Partial dose
- PRN: Document reason and effectiveness (1-5 rating)
- Barcode verification: Patient wristband + medication label

#### Shift Handoffs (SBAR)
- Situation: Current patient status
- Background: Admission reason, relevant history
- Assessment: Nurse clinical assessment
- Recommendation: Pending orders, watch-fors
- Formal acknowledgment: Digital signature with timestamp

### 1.2 Data Model Requirements

**vitals** table: id, tenant_id, patient_id, recorded_by, recorded_at, temperature, bp_systolic, bp_diastolic, pulse, respiratory_rate, spo2, pain_score, glucose, weight_kg, height_cm, is_critical, notes, source, sync_status

**mar_schedules** table: id, tenant_id, patient_id, medication_name, dosage, route, frequency, prescribed_by, start_date, end_date, is_prn, is_active

**mar_entries** table: id, tenant_id, schedule_id, patient_id, administered_by, scheduled_time, administered_time, status, barcode_verified, prn_reason, prn_effectiveness, notes

**shift_handoffs** table: id, tenant_id, patient_id, shift_start, shift_end, outgoing_nurse_id, incoming_nurse_id, situation_text, background_text, assessment_text, recommendation_text, ai_draft, acknowledged_at, acknowledgment_signature, status

**vital_alert_thresholds** table: id, tenant_id, unit_id, vital_type, min_value, max_value, is_critical

---

## 2. Technical Approach

### 2.1 Backend Service Architecture

Following Encore.go pattern from patients/service.go:

`go
type Service struct {
    db     *sqldb.Database
    logger *auditlog.Logger
}

//encore:api method=POST path=/nursing/vitals
//encore:api method=GET path=/nursing/vitals/:patient_id
//encore:api method=POST path=/nursing/mar/entry
//encore:api method=POST path=/nursing/handoff
`

### 2.2 Agent Tool Integration

Extend tools.go with:
- record_mar_entry - Document medication administration
- generate_handoff_draft - AI SBAR generation
- get_vitals_history - Retrieve vitals with trends

### 2.3 Mobile Data Layer

Extend @khanect/data-layer following Phase 25 patterns:
- New contracts: packages/data-layer/src/contracts/nursing.ts
- Extend DataLayerRuntime interface with nursing operations
- Query keys, query options, and hooks following schedule pattern

### 2.4 Offline Sync Strategy

**Vitals - Hybrid Sync:**
- Critical vitals: immediate sync (blocking)
- Routine vitals: queue for batch sync

**MAR - Strict Online:**
- Must be online to document MAR (prevents double-dosing)

**Conflict Resolution:**
- Field-level merge for non-conflicting changes
- Flag conflicts for charge nurse review

### 2.5 Barcode Scanning

Reuse existing expo-camera pattern from scan.tsx
- Two-phase scan: patient wristband, then medication label

---

## 3. Implementation Patterns to Follow

| Pattern | Location | Usage |
|---------|----------|-------|
| Service struct | patients/service.go:22-39 | Nursing service |
| Audit logging | patients/service.go:395-418 | All vitals/MAR |
| Tenant isolation | patients/service.go:420-426 | All queries |
| Idempotency | patients/service.go:81-93 | MAR entries |
| Valibot schemas | contracts/schedule.ts | Nursing contracts |
| Query keys | query/keys.ts | nursingKeys |
| Hooks | schedule/hooks.ts | useVitalsQuery |
| Screen structure | patient/[id].tsx | Add Vitals/MAR tabs |
| Barcode scanning | (tabs)/scan.tsx | MAR workflow |
| Sync worker | sync/worker.ts | Vitals queue |

---

## 4. Dependencies & Integration Points

### Backend (Active/Ready)
- Encore.go framework, Audit logging, Tenant context
- Agent tool framework, Database migrations pattern
- OpenFGA client (shadow mode - needs evaluation logging)

### Mobile (Active)
- Expo Camera, tRPC client, Data layer runtime (Phase 25 complete)
- TanStack Query, Sync worker, Patient chart screen

### Agent/AI (Active)
- Genkit Go framework, Tool catalog

### Notifications (Active)
- Expo push tokens, Notification queue (for escalation paths)

---

## 5. Risk Areas & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| MAR double-documentation | Patient safety | Idempotency keys; unique constraint |
| Critical vitals delayed sync | Patient harm | Immediate sync; dual-path notifications |
| Offline vitals conflict | Data loss | Field-level merge; charge nurse review |
| Barcode scan failure | Workflow blockage | Manual fallback |
| AI handoff hallucination | Patient safety | Nurse edit/approve; audit trail |
| Database migration ordering | Deploy failure | Follow Encore numbering; staging first |
| Missing audit trail | DPDP violation | All mutations via auditlog.Logger |
| Tenant isolation breach | Privacy violation | RLS policies; tenant_id validation |

---

## 6. Validation Architecture

### 6.1 Success Criteria Mapping

| Criteria | Validation Approach | Test Coverage |
|----------|---------------------|---------------|
| Vitals tenant isolation | RLS policy tests | Unit + integration |
| MAR events in history | End-to-end recording | E2E + integration |
| Agent handoff content | Mock Genkit response | Unit + contract |
| OpenFGA shadow logs | Log inspection | Integration |
| Mobile workflows | Device testing | E2E + manual QA |

### 6.2 Test Strategy

**Backend (Go):** Table-driven tests for vitals, MAR, idempotency, tenant isolation

**Data Layer (Vitest):** Mock runtime, schema validation, cache invalidation

**Mobile (Jest):** Sync worker, conflict resolution, offline scenarios

**E2E (Playwright):** Full nursing workflows

### 6.3 Verification Commands

`ash
# Backend
cd services/backend && go test ./nursing/... -v

# Data layer
pnpm --filter @khanect/data-layer exec vitest run

# Mobile staff
pnpm --filter @khanect/mobile-staff exec jest

# E2E
pnpm --filter @khanect/web exec playwright test e2e/nursing*

# Type safety
pnpm nx run-many -t typecheck --all

# Lint
pnpm nx run-many -t lint --all
`

---

## Appendix: Key Decisions from 22-CONTEXT.md

| Decision | Implementation Implication |
|----------|---------------------------|
| D-A1: All vitals optional | Valibot optional fields; UI empty state |
| D-A2: Scheduled + spot-check | source enum; separate UI flows |
| D-A3: Sparkline + tabular | Chart library for visualization |
| D-B1: Barcode optional | Manual entry fallback |
| D-B2: 6 MAR statuses | Enum validation in contract + DB |
| D-B3: PRN workflow | Conditional form fields |
| D-C1: AI draft editable | Pre-filled form with edit tracking |
| D-C2: Hybrid SBAR | Structured sections with free-text |
| D-C3: Formal acknowledgment | Signature capture + timestamp |
| D-D1: Hybrid vitals sync | Priority flag in sync queue |
| D-D2: Strict MAR online | Network check before entry |
| D-D3: Field-level merge | Conflict detection algorithm |
| D-E1: Configurable thresholds | Per-hospital/unit settings table |
| D-E2: Push + badges | Expo Notifications API |
| D-E3: Missed med escalation | Notification queue with delay |

---

## RESEARCH COMPLETE

Key takeaways for planning:

1. **Domain complexity is high** - Patient safety critical; need robust validation, audit logging, idempotency
2. **Patterns are established** - Follow existing backend service, data layer, mobile patterns from Phase 25
3. **Offline is a differentiator** - Hybrid vitals sync with conflict resolution; MAR strictly online
4. **AI integration is ready** - Genkit Go framework exists; add nursing tools for SBAR generation
5. **Validation must be thorough** - Unit, integration, E2E, and manual testing required

**Next Step:** Write implementation plan (22-PLAN.md) breaking work into executable tasks.
