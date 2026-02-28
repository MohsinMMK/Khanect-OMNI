# Phase 23 - Subagent 04 Task: QA & Validation

**Subagent:** 04 - QA & Validation  
**Phase:** 23 - Web Persona Parity: Admin And Provider  
**Owner:** Subagent 04 (QA Engineer)  
**Status:** Planned (Blocked until Subagents 01-03 complete)

---

## Objective
Run persona E2E parity suite and regression checks for Phase 23.

---

## Input Context

### Current State
- Subagent 01: Admin Persona in progress
- Subagent 02: Provider Persona in progress
- Subagent 03: AI Copilot Integration in progress

### Target State
- E2E persona parity suite passing
- Regression checks complete
- Evidence collected for phase closure

---

## E2E Test Suites

### Admin Persona E2E Tests
- [ ] Dashboard navigation and widgets
- [ ] Patient management flows
- [ ] Schedule management
- [ ] Billing operations
- [ ] Document management
- [ ] Settings configuration
- [ ] Analytics and reports

### Provider Persona E2E Tests
- [ ] Provider dashboard
- [ ] Patient management
- [ ] Appointment workflows
- [ ] Clinical notes creation
- [ ] Prescription management
- [ ] Task management
- [ ] Rounds management

### AI Copilot E2E Tests
- [ ] Triage copilot flow
- [ ] Booking copilot flow
- [ ] Billing copilot flow
- [ ] Clinical copilot flow
- [ ] Compliance copilot flow
- [ ] Error handling for AI failures

### Cross-Cutting Tests
- [ ] Role-based access control
- [ ] Tenant isolation
- [ ] Data persistence
- [ ] Offline behavior (if applicable)
- [ ] Mobile responsiveness

---

## Regression Checklist

### Admin Regression
- [ ] No breaking changes to admin routes
- [ ] Data integrity maintained
- [ ] Performance acceptable
- [ ] Accessibility standards met

### Provider Regression
- [ ] No breaking changes to provider routes
- [ ] Clinical workflows functional
- [ ] Data integrity maintained
- [ ] Performance acceptable

---

## Output Deliverables

### Files to Create
1. `apps/web/src/test/e2e/admin-persona.spec.ts` - Admin E2E tests
2. `apps/web/src/test/e2e/provider-persona.spec.ts` - Provider E2E tests
3. `apps/web/src/test/e2e/ai-copilot.spec.ts` - AI E2E tests
4. `apps/web/src/test/regression/phase23-regression.test.ts` - Regression tests

### Evidence File
Create: `projects/feature-stack-migration/evidence/phase-23/EVID-P23-qa-validation-20260228.md`

---

## Evidence Requirements

Include in evidence file:
1. E2E test execution results
2. Regression test results
3. Security checklist results
4. Performance metrics
5. Closure pack with sign-off checklist

---

## Success Criteria
- [ ] All E2E tests pass
- [ ] Regression tests pass
- [ ] Security gates passed
- [ ] Performance within range
- [ ] Closure pack prepared
- [ ] Evidence file created

---

## Validation Commands
```bash
# All E2E tests
bun run test:e2e

# Admin E2E
bun run test:e2e -- --grep "admin"

# Provider E2E
bun run test:e2e -- --grep "provider"

# Regression tests
bun run test:run -- --grep "regression"

# Type check
bun run typecheck

# Build
bun run build:web
```

---

## Dependencies
- Subagent 01 complete (Admin Persona)
- Subagent 02 complete (Provider Persona)
- Subagent 03 complete (AI Copilot)

---

## Time Estimate
3-4 days

---

*Subagent 04 Task - Phase 23*
