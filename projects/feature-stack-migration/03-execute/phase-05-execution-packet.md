# Phase 05 Execution Packet: Contract-First API Program Setup

> Program: Stack Migration (Current Platform -> New TECH_STACK)
> 
> Status: In Progress
>
> Owner: Owner
>
> Created: 2026-02-27

## Scope Confirmation

### In Scope
- OpenAPI conventions, client generation, versioning policy
- Draft v1 contracts for patients, appointments, billing, auth
- Draft typed contracts for triage, booking, and copilot routes
- Integrate generated clients and lock version policy
- Create canonical contract package and breaking-change policy

### Out Of Scope
- Full endpoint logic implementation
- Production deployment

## Entry Criteria Status

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Previous phase dependencies signed complete | ✅ Complete | Phase 04 closure pack approved |
| Required environments/secrets available | ✅ Complete | Using existing dev environment |
| Assigned owners and reviewers confirmed | ✅ Complete | Owner locked for Phase 05 |
| Risk items registered with mitigation owners | ✅ Complete | R-013 tracked for contract governance |

## Subagent Assignments

| Subagent | Role | Workstream | Deliverable |
|----------|------|------------|-------------|
| 1 | Backend Contract Designer | Backend API contracts | OpenAPI v3.1 specs for patients, appointments, billing, auth |
| 2 | AI Contract Designer | AI service contracts | Typed contracts for triage, booking, copilot routes |
| 3 | Web Client Integrator | Web client generation | Generated TypeScript clients, version policy integration |
| 4 | Mobile Client Integrator | Mobile client generation | Generated mobile clients, version lock documentation |
| 5 | QA/Security Validator | Contract validation | Security review, CI integration, breaking-change policy |

## Execution Checkpoints

1. **Checkpoint 1**: Contract drafts complete (all subagents 1-4)
2. **Checkpoint 2**: Client generation smoke tests pass (subagents 3-4)
3. **Checkpoint 3**: Security/QA validation complete (subagent 5)
4. **Checkpoint 4**: Breaking-change policy and CI integration finalized
5. **Checkpoint 5**: Evidence package complete and closure pack created

## Validation Commands

```bash
# Type checking
bun run typecheck
bun run --filter @khanect/web typecheck
bun run --filter @khanect/mobile-patient typecheck
bun run --filter @khanect/mobile-staff typecheck

# Testing
bun run test:run

# Build verification
bun run build:web

# Contract validation (when available)
# cd services/backend && encore test ./...
# cd services/ai && pytest
```

## Evidence Collection Plan

| Evidence ID | Description | Owner |
|-------------|-------------|-------|
| EVID-P05-contracts-openapi-20260227 | OpenAPI v3.1 contract specifications | Subagent 1 |
| EVID-P05-contracts-ai-20260227 | AI service typed contracts | Subagent 2 |
| EVID-P05-client-web-20260227 | Web client generation and integration | Subagent 3 |
| EVID-P05-client-mobile-20260227 | Mobile client generation and integration | Subagent 4 |
| EVID-P05-security-review-20260227 | Security and compliance review | Subagent 5 |
| EVID-P05-ci-integration-20260227 | CI pipeline integration evidence | Subagent 5 |
| EVID-P05-closure-pack-20260227-final | Phase 05 closure pack | Orchestrator |

## Risk Monitoring

| Risk ID | Risk | Monitoring Signal | Status |
|---------|------|-------------------|--------|
| R-013 | Contract governance drift after ADR acceptance | Breaking-change gate failures | Watch |

## Dependencies

- Phase 04 architecture ADRs (complete)
- Phase 03 domain inventory (complete)

## Exit Criteria

- [ ] Contract package operational in CI
- [ ] Web/mobile client generation smoke passes
- [ ] Breaking-change policy documented and enforced
- [ ] Security/compliance review complete
- [ ] Evidence package linked in tracker
