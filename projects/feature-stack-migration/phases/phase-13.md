# Phase 13: Patients Domain Service Migration

> Program: Stack Migration (Current Platform -> New TECH_STACK)
>
> Status: Complete
>
> Closed: 2026-02-28
>
> Suggested Window: Week 8-9

## Objective
Deliver patients service with audit-ready mutation handling.

## Scope
### In Scope
- Patients CRUD, validation, ABHA fields, and sensitive-change audit.

### Out Of Scope
- Cross-domain orchestration complexity.

## Dependencies
- Phase 12 complete.

## Detailed Workstreams
### Backend
- [x] Implement patients module and idempotent create path.

### Data
- [x] Create schema and index migrations for patients.

### QA
- [x] Add contract and integration tests for lifecycle coverage.

## API / Schema / Interface Changes
- `/api/v1/patients` contract v1 frozen for pilot.

## Acceptance Criteria
- [x] Patient workflows pass functional and integration suites.

## Verification Scenarios
- [x] Execute phase-specific functional tests for in-scope endpoints and workflows.
- [x] Execute security checks relevant to this phase scope.
- [x] Attach evidence links in tracker before sign-off.

## Deliverables
- [x] Phase execution notes with evidence links.
- [x] Updated risk register entries.
- [x] Signed phase closure checklist.

## Entry Criteria
- [x] Previous phase dependencies are signed complete in `../03-execute/program-tracker.md`.
- [x] Required environments/secrets for this phase are available in staging.
- [x] Assigned owners and reviewers are confirmed for this phase.
- [x] Risk items for this phase are registered with mitigation owners.

## Validation Commands
`bun run typecheck`
`bun run test:run`
`bun run build:web`
`cd services/backend && encore test ./patients/...`

## Evidence Package
- [x] Test command outputs and summary.
- [x] Security/compliance checklist results.
- [x] API/schema diff summary.
- [x] Risk register updates and sign-off notes.
- [x] Final closure note in `../03-execute/program-tracker.md` for Phase 13.

## Evidence
- [Phase 13 Evidence Index](../evidence/phase-13/README.md)
- [Phase 13 Backend Evidence](../evidence/phase-13/EVID-P13-backend-patients-20260228.md)

## Implementation Mapping Reference
- [Implementation Mapping: Phases 13-17 (2026-02-28)](../docs/IMPLEMENTATION-MAPPING-13-17-20260228.md)

## Exit Checklist
- [x] In-scope tasks complete with evidence.
- [x] Acceptance criteria validated and signed.
- [x] Security and compliance gates passed.
- [x] Next phase preconditions satisfied.
