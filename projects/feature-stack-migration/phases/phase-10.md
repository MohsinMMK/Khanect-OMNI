# Phase 10: Security Baseline And Secrets Program

> Program: Stack Migration (Current Platform -> New TECH_STACK)
> 
> Status: **Complete**
> 
> Suggested Window: Week 6

## Objective
Apply minimum security baseline before domain migration execution.

## Scope
### In Scope
- Secrets management, scans, network hardening, release gates.

### Out Of Scope
- External pentest program.

## Dependencies
- Phases 06-09 complete.

## Detailed Workstreams
### Security
- [ ] Implement secret policy and rotation process.
- [ ] Enable CI security checks and dependency policy gates.

### Platform
- [ ] Apply default-deny network policies.

### QA
- [ ] Integrate security checklist into phase exit flow.

## API / Schema / Interface Changes
- Security verification gate mandatory for each API release.

## Acceptance Criteria
- [ ] Security baseline controls active in CI and cluster.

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
- [ ] Previous phase dependencies are signed complete in `../03-execute/program-tracker.md`.
- [ ] Required environments/secrets for this phase are available in staging.
- [ ] Assigned owners and reviewers are confirmed for this phase.
- [ ] Risk items for this phase are registered with mitigation owners.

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
- [ ] Test command outputs and summary.
- [ ] Security/compliance checklist results.
- [ ] Performance smoke evidence (if applicable).
- [ ] API/schema diff summary.
- [ ] Risk register updates and sign-off notes.
- [ ] Final closure note in `../03-execute/program-tracker.md` for Phase 10.

## Exit Checklist
- [ ] In-scope tasks complete with evidence.
- [ ] Acceptance criteria validated and signed.
- [ ] Security and compliance gates passed.
- [ ] Next phase preconditions satisfied.
