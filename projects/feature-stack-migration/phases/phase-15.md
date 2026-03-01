# Phase 15: Billing Domain Service Migration

> Program: Stack Migration (Current Platform -> New TECH_STACK)
>
> Status: Complete
>
> Closed: 2026-02-28
>
> Suggested Window: Week 10-11

## Objective
Deliver billing services with deterministic invoice and tax logic.

## Scope
### In Scope
- Invoice lifecycle APIs, GST handling, and billing audit events.

### Out Of Scope
- Long-running insurance expansion.

## Dependencies
- Phases 13-14 complete.

## Detailed Workstreams
### Backend
- [x] Implement billing service and immutable invoice snapshots.

### Data
- [x] Create billing schema/indexes and reconciliation views.

### QA
- [x] Run financial correctness and rounding edge tests.

## API / Schema / Interface Changes
- `/api/v1/billing` contracts and error taxonomy finalized.

## Acceptance Criteria
- [x] Billing reconciliation tests pass and match expected totals (integer paisa arithmetic).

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
`cd services/backend && encore test ./billing/...`

## Evidence
- [Phase 15 Evidence Index](../evidence/phase-15/README.md)
- [Phase 15 Backend Evidence](../evidence/phase-15/EVID-P15-backend-billing-20260228.md)

## Implementation Mapping Reference
- [Implementation Mapping: Phases 13-17 (2026-02-28)](../docs/IMPLEMENTATION-MAPPING-13-17-20260228.md)

## Exit Checklist
- [x] In-scope tasks complete with evidence.
- [x] Acceptance criteria validated and signed.
- [x] Security and compliance gates passed.
- [x] Next phase preconditions satisfied.
