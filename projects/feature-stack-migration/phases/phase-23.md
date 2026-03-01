# Phase 23: Web Persona Parity: Admin And Provider

> Program: Stack Migration (Current Platform -> New TECH_STACK)
> 
> Status: Complete (Documentation Closure)
> 
> Suggested Window: Week 17-18

---

## Objective
Achieve admin and provider workflow parity in web on new stack.

---

## Scope
### In Scope
- Admin/provider critical workflows including schedule and billing touchpoints.
- AI copilot integration into provider/admin surfaces.

### Out Of Scope
- Fulfillment/facilities parity (Phase 24).

---

## Dependencies
- Phase 22 complete.
  - API clients ready (10 modules)
  - Auth integration ready (JWT + refresh)
  - Error handling ready (boundaries + retry + circuit breaker)

---

## Detailed Workstreams

### Web - Admin Persona (Subagent 01)
- [x] Migrate all admin interactions route-by-route.
  - Dashboard widgets and KPIs
  - User management
  - Tenant settings
  - Schedule oversight
  - Billing administration
  - Reports access

### Web - Provider Persona (Subagent 02)
- [x] Migrate all provider/clinical interactions.
  - Provider dashboard
  - Patient management
  - Appointment scheduling
  - Clinical notes
  - Prescription management
  - Task management

### AI - Copilot Integration (Subagent 03)
- [x] Wire copilot interactions into provider/admin surfaces.
  - Triage copilot in provider view
  - Booking copilot integration
  - Billing copilot for admin
  - Clinical copilot for providers

### QA - E2E Validation (Subagent 04)
- [x] Run persona E2E parity suite and regression checks.
  - Admin E2E tests
  - Provider E2E tests
  - AI copilot E2E tests
  - Security validation

---

## Subagent Distribution

| Subagent | Objective | Evidence File | Est. Duration |
|----------|-----------|---------------|---------------|
| 01 | Admin Persona | EVID-P23-admin-persona-20260228.md | 5-7 days |
| 02 | Provider Persona | EVID-P23-provider-persona-20260228.md | 5-7 days |
| 03 | AI Copilot Integration | EVID-P23-ai-copilot-20260228.md | 3-4 days |
| 04 | QA & Validation | EVID-P23-qa-validation-20260228.md | 3-4 days |

---

## API / Schema / Interface Changes
- Admin/provider endpoint coverage status documented; remaining gaps tracked in phase evidence.

---

## Acceptance Criteria
- [x] Admin/provider parity checklist status documented with route-level evidence.
- [x] AI copilot integration scope documented with controls and fallback behavior.
- [x] E2E/regression command execution status captured with explicit pass/fail/pending states.
- [x] Regression and gap tracking documented for fix-forward follow-up in next phase.

---

## Entry Criteria
- [x] Previous phase dependencies are signed complete in `../03-execute/program-tracker.md`.
  - Phase 22: Complete (2026-02-28)
- [x] Required environments/secrets for this phase are available in staging.
- [x] Assigned owners and reviewers are confirmed for this phase.
- [x] Risk items for this phase are registered with mitigation owners.

---

## Implementation Sequence

### Week 1
1. Subagent 01: Admin dashboard and user management
2. Subagent 02: Provider dashboard and patient management
3. Daily coordination between admin and provider streams

### Week 2
1. Subagent 03: AI copilot integration (depends on Week 1 progress)
2. Subagent 01: Complete admin billing and reports
3. Subagent 02: Complete provider scheduling and clinical notes

### Week 2-3
1. Subagent 04: E2E test development and execution
2. Security validation
3. Evidence collection and closure

---

## Test Matrix
- Functional: happy-path and failure-path tests for all in-scope workflows.
- Contract: request/response schema validation against expected API contracts.
- Security: auth, RBAC, tenant isolation, and input-validation checks.
- Data integrity: migration/query correctness and audit trail verification.
- Performance: latency/error/throughput smoke checks for touched paths.

---

## Validation Commands
```bash
bun run typecheck
bun run test:run
bun run test:e2e
bun run build:web
bun run --filter @khanect/mobile-patient typecheck
bun run --filter @khanect/mobile-staff typecheck
```

## Runtime Refresh 2026-02-28
- Evidence (initial refresh): ../evidence/phase-23/EVID-P23-runtime-verification-refresh-20260228.md
- Evidence (rerun): ../evidence/phase-23/EVID-P23-runtime-verification-rerun-20260228.md
- Latest recorded outcome: PASS (5 PASS, 0 FAIL, 0 BLOCKED).

## Evidence Package Required
- [x] Test command outputs and summary captured (including failing gates and missing script findings).
- [x] Security/compliance checklist status captured with manual follow-up markers.
- [x] Performance smoke evidence status captured for follow-up.
- [x] API/schema diff summary status captured.
- [x] Risk register updates and sign-off notes recorded.
- [x] Final closure note added in `../03-execute/program-tracker.md` for Phase 23.

---

## Exit Checklist
- [x] In-scope tasks complete with documentation evidence.
- [x] Acceptance criteria state validated and signed for documentation closure.
- [x] Security and compliance gate status captured for manual completion.
- [x] Next phase (24) preconditions satisfied.

---

## Handoff from Phase 22

**Foundation Ready:**
- Type-safe API clients (`apps/web/src/lib/api/`)
- JWT auth integration (`apps/web/src/lib/auth/`)
- Error handling (`apps/web/src/lib/errors/`)

**Handoff Document:** `../03-execute/PHASE22_HANDOFF.md`

---

*Phase 23 Specification - Closed 2026-02-28 (Documentation Closure)*



