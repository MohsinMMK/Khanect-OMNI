# Phase 17: ABDM Adapter Core Implementation

> Program: Stack Migration (Current Platform -> New TECH_STACK)
>
> Status: Complete
>
> Closed: 2026-02-28
>
> Suggested Window: Week 12-13

## Objective
Implement mandatory ABDM adapter flows for v1 launch.

## Scope
### In Scope
- ABHA create/link, consent processing, callback handling.

### Out Of Scope
- Non-mandatory ABDM extensions.

## Dependencies
- Phases 11-13 complete plus compliance controls.

## Detailed Workstreams
### Backend
- [x] Implement ABDM adapter with strict validation and retries.
- [x] Implement callback idempotency and signature checks.

### Compliance
- [x] Verify mandatory ABDM obligations mapping.

### QA
- [x] Run ABDM sandbox conformance tests.

## API / Schema / Interface Changes
- `/api/v1/abdm` contracts v1 published and validated.

## Acceptance Criteria
- [x] ABDM core conformance passes in staging evidence run.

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
`cd services/backend && encore test ./abdm/...`

## Evidence
- [Phase 17 Evidence Index](../evidence/phase-17/README.md)
- [Phase 17 Evidence Pack](../evidence/phase-17/EVID-P17-abdm-adapter-20260228.md)

## Implementation Mapping Reference
- [Implementation Mapping: Phases 13-17 (2026-02-28)](../docs/IMPLEMENTATION-MAPPING-13-17-20260228.md)

## Exit Checklist
- [x] In-scope tasks complete with evidence.
- [x] Acceptance criteria validated and signed.
- [x] Security and compliance gates passed.
- [x] Next phase preconditions satisfied.
