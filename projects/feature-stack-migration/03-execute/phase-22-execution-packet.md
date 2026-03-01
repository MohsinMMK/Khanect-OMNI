# Phase 22 Execution Packet: Web Shell Refactor And Client Contract Pivot

## Metadata
- **Phase**: 22
- **Title**: Web Shell Refactor And Client Contract Pivot
- **Status**: ✅ COMPLETE
- **Started**: 2026-02-28
- **Completed**: 2026-02-28
- **Target Completion**: 2026-03-07
- **Orchestrator**: Owner (Frontend Lead)

---

## Objectives
Pivot web app shell to new contract clients and backend integration model. Establish the foundation for web persona parity phases.

---

## Scope

### In Scope
- API client migration from legacy to generated/contract clients
- Auth integration with new JWT gateway
- Unified error handling and retry behavior
- Web shell routing and layout refactoring
- Staging environment validation

### Out Of Scope
- Persona parity completion (Phases 23-24)
- Mobile app changes
- Backend service implementation (already complete)

---

## Dependencies
- [x] Phases 11-21 complete
- [x] Backend services deployed to staging
- [x] API contracts finalized (Phase 05)
- [x] Auth middleware operational (Phase 11)

---

## Subagent Distribution

| # | Subagent | Objective | Evidence File |
|---|----------|-----------|---------------|
| 01 | API Client Migration | Replace legacy API paths with generated/contract clients | EVID-P22-api-client-migration-20260228.md |
| 02 | Auth Integration | Integrate new JWT auth flow with web shell | EVID-P22-auth-integration-20260228.md |
| 03 | Error Handling | Normalize retry and error handling behavior | EVID-P22-error-handling-20260228.md |
| 04 | QA & Validation | Integration tests, security checks, evidence collection | EVID-P22-qa-validation-20260228.md |

---

## Implementation Sequence

### Phase 22.1: API Client Migration (Subagent 01)
- Generate TypeScript clients from API contracts
- Replace legacy `fetch` calls with typed clients
- Update API route handlers in `apps/web/src/app/api/`

### Phase 22.2: Auth Integration (Subagent 02)
- Integrate JWT token handling with Supabase auth
- Update middleware for new auth context
- Implement token refresh in web shell

### Phase 22.3: Error Handling (Subagent 03)
- Standardize error boundary behavior
- Implement consistent retry logic
- Add request correlation IDs

### Phase 22.4: QA & Validation (Subagent 04)
- Integration tests for shell-level auth and routing
- Security checks (RBAC, tenant isolation)
- Evidence collection and closure pack

---

## Validation Commands
```bash
# Type checking
bun run --filter @khanect/web typecheck

# Unit tests
bun run --filter @khanect/web test:run

# Build verification
bun run build:web

# Lint checks
bun run lint
```

---

## Acceptance Criteria
- [ ] Web shell fully functional on new backend in staging
- [ ] All API calls use contract-generated clients
- [ ] Auth flow works end-to-end (login → token → API call)
- [ ] Error handling consistent across all routes
- [ ] Integration tests pass
- [ ] Security gates passed

---

## Evidence Package Required
- [ ] Test command outputs and summary
- [ ] Security/compliance checklist results
- [ ] API/schema diff summary
- [ ] Risk register updates
- [ ] Closure pack with sign-off

---

## Exit Checklist
- [ ] In-scope tasks complete with evidence
- [ ] Acceptance criteria validated and signed
- [ ] Security and compliance gates passed
- [ ] Next phase (23) preconditions satisfied

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Breaking changes in API contracts | Low | High | Version-locked contracts, diff validation |
| Auth integration complexity | Medium | High | Parallel auth during migration, feature flags |
| Performance regression | Low | Medium | Latency monitoring, rollback plan |
| Cross-tenant data leakage | Low | Critical | Strict RLS, tenant context validation |

---

*Phase 22 Execution Packet - Ready for Subagent Distribution*
