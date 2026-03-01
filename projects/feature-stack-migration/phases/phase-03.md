# Phase 03: Current-State Inventory And Gap Matrix

> Program: Stack Migration (Current Platform -> New TECH_STACK)
> 
> Status: Complete
>
> Owner: Owner
> 
> Suggested Window: Week 2

## Objective
Inventory existing workflows and contracts and produce a parity gap matrix against the target stack.

## Scope
### In Scope
- Workflow inventory by persona and API/data dependency map.

### Out Of Scope
- No endpoint rewrites.

## Dependencies
- Phase 02 complete.

## Detailed Workstreams
### Web
- [x] Map all persona routes and backend dependencies.
- [x] Tag critical workflows for parity tracking.

### Mobile
- [x] Map patient and staff flows including offline behavior.
- [x] Tag sync points and push dependencies.

### Backend/Data
- [x] Inventory current schemas, policies, and API paths.
- [x] Produce critical-path dependency graph.

## API / Schema / Interface Changes
- Generate parity catalog of current vs target contracts.

## Acceptance Criteria
- [x] Critical workflow map completed.
- [x] Parity gap matrix prioritized and signed.

## Verification Scenarios
- Execute phase-specific functional tests for all in-scope endpoints and workflows.
- Execute security checks relevant to this phase scope.
- Attach evidence links in tracker before sign-off.

## Risks And Mitigations
1. **Risk:** Cross-stream dependency slippage.
   **Mitigation:** Daily dependency triage and explicit blocker ownership.

2. **Risk:** Quality regressions near cutover.
   **Mitigation:** Enforce strict phase exit gates and no-gate bypass policy.

## Deliverables
- Phase execution notes with evidence links.
- Updated risk register entries.
- Signed phase closure checklist.


## Entry Criteria
- [x] Previous phase dependencies are signed complete in `../03-execute/program-tracker.md`.
- [x] Required environments/secrets for this phase are available in staging.
- [x] Assigned owners and reviewers are confirmed for this phase.
- [x] Risk items for this phase are registered with mitigation owners.

## Implementation Sequence
1. Confirm scope boundaries and dependency assumptions for this phase.
2. Break tasks into backend, AI, web, mobile, platform, security, and QA execution tickets.
3. Implement changes behind explicit contract/schema checkpoints.
4. Run functional and negative-path validation in staging.
5. Run security/compliance checks and collect evidence artifacts.
6. Close open blockers, update risks, and request phase sign-off.

## Test Matrix
- Functional: happy-path and failure-path tests for all in-scope workflows.
- Contract: request/response schema validation against expected API contracts.
- Security: auth, RBAC, tenant isolation, and input-validation checks.
- Data integrity: migration/query correctness and audit trail verification.
- Performance: latency/error/throughput smoke checks for touched paths.

## Validation Commands
`bun run typecheck`
`bun run test:run`
`bun run build:web`
`bun run --filter @khanect/mobile-patient typecheck`
`bun run --filter @khanect/mobile-staff typecheck`
`cd services/backend && encore test ./...` (when backend is added)
`cd services/ai && pytest` (when AI service is added)

## Observability And Ops Checks
- Confirm request correlation IDs are present for new/changed flows.
- Confirm error logs mask PHI/PII-sensitive fields.
- Confirm new alerts/dashboards are linked to an owner.
- Confirm runbook updates are attached for any operationally new behavior.

## Evidence Package Required
- [x] Test command outputs and summary.
- [x] Security/compliance checklist results.
- [x] Performance smoke evidence (if applicable).
- [x] API/schema diff summary.
- [x] Risk register updates and sign-off notes.
- [x] Final closure note in `../03-execute/program-tracker.md` for Phase 03.

## Exit Checklist
- [x] In-scope tasks complete with evidence.
- [x] Acceptance criteria validated and signed.
- [x] Security and compliance gates passed.
- [x] Next phase preconditions satisfied.

## Active Execution
- Execution packet: `../03-execute/phase-03-execution-packet.md`
- Orchestration log: `../03-execute/phase-03-subagent-orchestration.md`
- Closure pack: `../evidence/phase-03/EVID-P03-closure-pack-20260227-final.md`
