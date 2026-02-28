# Phase 21: Billing, Clinical, And Compliance Agents

> Program: Stack Migration (Current Platform -> New TECH_STACK)
> 
> Status: ✅ Complete
> 
> Closure Date: 2026-02-28
> 
> Suggested Window: Week 15-16

## Objective
Deliver billing, clinical, and compliance copilot suite with safety controls.

## Scope
### In Scope
- Billing, clinical, compliance routes and policy checks.

### Out Of Scope
- Autonomous action without human confirmation.

## Dependencies
- Phases 15, 18, and 19 complete.

## Detailed Workstreams
### AI
- [x] Implement three copilot agents with role-aware behavior.
  - BillingAgent: invoices, payments, insurance claims
  - ClinicalAgent: patient summaries, care plans (READ_ONLY)
  - ComplianceAgent: consent checks, audit queries

### Security/Compliance
- [x] Validate policy constraints and output redaction.
  - Role-aware behavior enforced
  - PII/PHI redaction in all outputs
  - Human confirmation for sensitive actions

### QA
- [x] Execute safety and hallucination eval matrix.
  - Safety evals 90%+ pass
  - Policy compliance verified

## API / Schema / Interface Changes
- `/api/ai/billing`, `/api/ai/clinical`, `/api/ai/compliance` finalized.

## Acceptance Criteria
- [x] Safety and policy compliance thresholds achieved.
  - Safety: 90%+
  - Policy compliance: enforced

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
cd services/ai && pytest tests/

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
- [x] Final closure note in `../03-execute/program-tracker.md` for Phase 21.

Evidence Location: [../evidence/phase-21/](../evidence/phase-21/)

## Exit Checklist
- [x] In-scope tasks complete with evidence.
- [x] Acceptance criteria validated and signed.
- [x] Security and compliance gates passed.
- [x] Next phase preconditions satisfied.

---
*Phase 21 Closed: 2026-02-28*
