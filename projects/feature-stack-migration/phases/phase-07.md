# Phase 07: Self-Hosted Supabase Platform Build

> Program: Stack Migration (Current Platform -> New TECH_STACK)
> 
> Status: **Complete**
> 
> Suggested Window: Week 4-5

## Objective
Deploy and harden self-hosted Supabase platform in BLR1.

## Scope
### In Scope
- Postgres/Auth/Realtime/Storage deployment and backup/restore readiness.

### Out Of Scope
- Domain feature schema migrations.

## Dependencies
- Phase 06 complete.

## Detailed Workstreams
### Data Platform
- [ ] Deploy Supabase components with HA considerations.
- [ ] Configure backup schedule and restore testing.

### Security
- [ ] Enforce key handling and service-role policy.

### SRE
- [ ] Run restore drill with RTO/RPO evidence.

## API / Schema / Interface Changes
- Publish stable DB/Auth endpoints for service integration.

## Acceptance Criteria
- [ ] Supabase staging platform stable.
- [ ] Backup and restore evidence approved.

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
- [ ] Final closure note in `../03-execute/program-tracker.md` for Phase 07.

## Exit Checklist
- [ ] In-scope tasks complete with evidence.
- [ ] Acceptance criteria validated and signed.
- [ ] Security and compliance gates passed.
- [ ] Next phase preconditions satisfied.
