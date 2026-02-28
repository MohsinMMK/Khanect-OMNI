# Phase 22 - Subagent 04 Task: QA & Validation

**Subagent:** 04 - QA & Validation  
**Phase:** 22 - Web Shell Refactor And Client Contract Pivot  
**Owner:** Subagent 04 (QA Engineer)  
**Status:** Ready (Blocked until Subagents 01-03 complete)

---

## Objective
Integration tests, security checks, and evidence collection for Phase 22.

---

## Input Context

### Current State
- Subagent 01: API Client Migration in progress
- Subagent 02: Auth Integration in progress
- Subagent 03: Error Handling in progress

### Target State
- All integration tests passing
- Security gates passed
- Evidence collected for phase closure

---

## Tasks

### Task 1: Integration Tests
1. Create integration tests for shell-level auth
2. Test routing with new auth flow
3. Test API client integration end-to-end

### Task 2: Security Checks
1. Validate RBAC enforcement
2. Check tenant isolation
3. Verify input validation
4. Test auth bypass scenarios

### Task 3: Performance Checks
1. Measure API call latency
2. Check bundle size impact
3. Validate no memory leaks

### Task 4: Evidence Collection
1. Collect test outputs
2. Document security check results
3. Prepare closure pack

---

## Output Deliverables

### Files to Create
1. `apps/web/src/test/integration/auth.test.ts` - Auth integration tests
2. `apps/web/src/test/integration/api.test.ts` - API client tests
3. `apps/web/src/test/integration/routing.test.ts` - Routing tests
4. `apps/web/src/test/security/phase22-security.test.ts` - Security tests

### Evidence File
Create: `projects/feature-stack-migration/evidence/phase-22/EVID-P22-qa-validation-20260228.md`

---

## Evidence Requirements

Include in evidence file:
1. Test execution results
2. Security checklist results
3. Performance metrics
4. Closure pack with sign-off checklist

---

## Success Criteria
- [ ] All integration tests pass
- [ ] Security gates passed
- [ ] Performance within acceptable range
- [ ] Closure pack prepared
- [ ] Evidence file created

---

## Validation Commands
```bash
# All tests
bun run test:run

# Integration tests only
bun run test:run -- --grep "integration"

# Security tests
bun run test:run -- --grep "security"

# Type check
bun run typecheck

# Build
bun run build:web
```

---

## Dependencies
- Subagent 01 complete (API clients)
- Subagent 02 complete (Auth integration)
- Subagent 03 complete (Error handling)

---

## Time Estimate
2 days

---

*Subagent 04 Task - Phase 22*
