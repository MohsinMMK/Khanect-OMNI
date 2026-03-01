# Phase 14: Appointments Domain Service Migration

> Program: Stack Migration (Current Platform -> New TECH_STACK)
>
> Status: Complete
>
> Closed: 2026-02-28
>
> Suggested Window: Week 9-10

## Objective
Deliver appointment booking and schedule integrity services.

## Scope
### In Scope
- Slots, booking, reschedule, cancellation, anti-double-booking controls.

### Out Of Scope
- Advanced optimization algorithms.

## Dependencies
- Phases 08 and 13 complete.

## Detailed Workstreams
### Backend
- [x] Implement transactional booking flow with lock strategy.
- [x] Add slot APIs with timezone-safe handling.

### Platform
- [x] Schedule reminders via workflow platform.

### QA
- [x] Run race-condition and concurrency stress tests.

## API / Schema / Interface Changes
- `/api/v1/appointments` contracts finalized.

## Acceptance Criteria
- [x] No double-booking under target concurrency profile (SELECT FOR UPDATE lock strategy).

## Verification Scenarios
- [x] Execute phase-specific functional tests for all in-scope endpoints and workflows.
- [x] Execute security checks relevant to this phase scope.
- [x] Attach evidence links in tracker before sign-off.

## Entry Criteria
- [x] Previous phase dependencies are signed complete in `../03-execute/program-tracker.md`.
- [x] Required environments/secrets for this phase are available in staging.
- [x] Assigned owners and reviewers are confirmed for this phase.
- [x] Risk items for this phase are registered with mitigation owners.

## Validation Commands
`bun run typecheck`
`bun run test:run`
`cd services/backend && encore test ./appointments/...`

## Evidence
- [Phase 14 Evidence Index](../evidence/phase-14/README.md)
- [Phase 14 Backend Evidence](../evidence/phase-14/EVID-P14-backend-appointments-20260228.md)

## Implementation Mapping Reference
- [Implementation Mapping: Phases 13-17 (2026-02-28)](../docs/IMPLEMENTATION-MAPPING-13-17-20260228.md)

## Exit Checklist
- [x] In-scope tasks complete with evidence.
- [x] Acceptance criteria validated and signed.
- [x] Security and compliance gates passed.
- [x] Next phase preconditions satisfied.
