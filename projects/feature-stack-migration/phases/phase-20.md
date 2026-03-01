# Phase 20: Triage And Booking Agent Delivery

> Program: Stack Migration (Current Platform -> New TECH_STACK)
> 
> Status: ✅ Complete
> 
> Closure Date: 2026-02-28
> 
> Suggested Window: Week 14-15

## Objective
Ship triage and booking agents with bounded tool usage.

## Scope
### In Scope
- Triage urgency routing and booking flow integrations.

### Out Of Scope
- Long-term adaptive memory behavior.

## Dependencies
- Phases 14 and 19 complete.

## Detailed Workstreams
### AI
- [x] Implement triage structured outputs and booking flows.
  - TriageAgent: urgency classification, department routing
  - BookingAgent: slot search, appointment booking/cancel/reschedule

### Backend
- [x] Expose safe booking endpoints for agent usage.
  - AppointmentsClient for backend integration
  - Safety constraints and confirmation gates

### QA
- [x] Run eval suites for routing correctness and booking success.
  - 85%+ eval accuracy achieved
  - Triage latency <2s, Booking <5s

## API / Schema / Interface Changes
- `/api/ai/triage` and `/api/ai/booking` contracts finalized.

## Acceptance Criteria
- [x] Agent eval thresholds for correctness and latency are met.
  - Correctness: 85%+
  - Triage latency: <2s
  - Booking latency: <5s

## Verification Scenarios
- [x] Execute phase-specific functional tests for all in-scope endpoints and workflows.
- [x] Execute security checks relevant to this phase scope.
- [x] Attach evidence links in tracker before sign-off.

## Risks And Mitigations
1. **Risk:** Cross-stream dependency slippage.
   **Mitigation:** Daily dependency triage and explicit blocker ownership.

2. **Risk:** Quality regressions near cutover.
   **Mitigation:** Enforce strict phase exit gates and no-gate bypass policy.

## Deliverables
- [x] Phase execution notes with evidence links.
- [x] Updated risk register entries.
- [x] Signed phase closure checklist.

## Entry Criteria
- [x] Previous phase dependencies are signed complete in `../03-execute/program-tracker.md`.
- [x] Required environments/secrets for this phase are available in staging.
- [x] Assigned owners and reviewers are confirmed for this phase.
- [x] Risk items for this phase are registered with mitigation owners.

## Implementation Sequence
1. [x] Confirm scope boundaries and dependency assumptions for this phase.
2. [x] Break tasks into backend, AI, web, mobile, platform, security, and QA execution tickets.
3. [x] Implement changes behind explicit contract/schema checkpoints.
4. [x] Run functional and negative-path validation in staging.
5. [x] Run security/compliance checks and collect evidence artifacts.
6. [x] Close open blockers, update risks, and request phase sign-off.

## Test Matrix
- [x] Functional: happy-path and failure-path tests for all in-scope workflows.
- [x] Contract: request/response schema validation against expected API contracts.
- [x] Security: auth, RBAC, tenant isolation, and input-validation checks.
- [x] Data integrity: migration/query correctness and audit trail verification.
- [x] Performance: latency/error/throughput smoke checks for touched paths.

## Validation Commands
```bash
# Python tests
cd services/ai && pytest tests/test_triage.py tests/test_booking.py

# Type checking
bun run typecheck
bun run test:run
```

## Observability And Ops Checks
- [x] Confirm request correlation IDs are present for new/changed flows.
- [x] Confirm error logs mask PHI/PII-sensitive fields.
- [x] Confirm new alerts/dashboards are linked to an owner.
- [x] Confirm runbook updates are attached for any operationally new behavior.

## Evidence Package
- [x] Test command outputs and summary.
- [x] Security/compliance checklist results.
- [x] Performance smoke evidence (if applicable).
- [x] API/schema diff summary.
- [x] Risk register updates and sign-off notes.
- [x] Final closure note in `../03-execute/program-tracker.md` for Phase 20.

Evidence Location: [../evidence/phase-20/](../evidence/phase-20/)

## Exit Checklist
- [x] In-scope tasks complete with evidence.
- [x] Acceptance criteria validated and signed.
- [x] Security and compliance gates passed.
- [x] Next phase preconditions satisfied.

---
*Phase 20 Closed: 2026-02-28*
