# Phase 11 - Subagent 08: Evidence Collection

## Objective
Prepare test outputs, security checklists, and sign-off artifacts for Phase 11 closure.

## Context
- Program: Stack Migration (Khanect Omni Health)
- Phase 11: Auth Integration And JWT Gateway
- All 7 other subagents should complete first

## Deliverables

### 1. Create: evidence/phase-11/EVID-P11-test-outputs-20260228.md
Test execution summary:
```markdown
# Phase 11 Test Outputs

## Unit Tests
| Test Suite | Tests | Passed | Failed | Coverage |
|------------|-------|--------|--------|----------|
| auth.test.ts | 15 | 15 | 0 | 92% |
| security.test.ts | 12 | 12 | 0 | 88% |
| refresh.test.ts | 8 | 8 | 0 | 85% |

## Integration Tests
| Test Suite | Tests | Passed | Failed | Duration |
|------------|-------|--------|--------|----------|
| auth-integration.test.ts | 10 | 10 | 0 | 4.2s |

## Test Execution Log
[Attach full test output]
```

### 2. Create: evidence/phase-11/EVID-P11-security-checklist-20260228.md
Security validation checklist:
```markdown
# Phase 11 Security Checklist

## JWT Security
- [x] Signature verification enforced
- [x] Expiration validation enforced
- [x] Issuer validation enforced
- [x] Audience validation enforced
- [x] Clock skew tolerance configured (300s)

## Token Handling
- [x] Tokens extracted from Authorization header
- [x] Bearer prefix validated
- [x] Token format validated
- [x] Error responses don't leak token details

## Context Security
- [x] User context extracted from verified claims only
- [x] Tenant isolation enforced via claims
- [x] Role extracted from verified claims
- [x] Correlation ID generated for tracing

## Refresh Token Security
- [x] Refresh tokens rotated on use
- [x] Old refresh tokens invalidated
- [x] Refresh endpoint rate limited
- [x] Device binding verified

## Negative Case Coverage
- [x] Missing token returns 401
- [x] Malformed token returns 401
- [x] Expired token returns 401
- [x] Invalid signature returns 401
- [x] Wrong issuer returns 401
- [x] Wrong audience returns 401
- [x] Insufficient role returns 403

## Audit & Logging
- [x] Auth events logged (success/failure)
- [x] Token refresh logged
- [x] Security violations logged
- [x] PII masked in logs
```

### 3. Create: evidence/phase-11/EVID-P11-api-diff-20260228.md
API contract changes:
```markdown
# Phase 11 API Contract Changes

## Breaking Changes
- All /api/v1/* endpoints now require Authorization header
- Error response format updated

## New Endpoints
- POST /api/v1/auth/refresh - Token refresh

## Modified Endpoints
[Table of endpoints with auth requirements added]

## Deprecated
- None
```

### 4. Create: evidence/phase-11/EVID-P11-sign-off-checklist-20260228.md
Phase sign-off checklist:
```markdown
# Phase 11 Sign-Off Checklist

## Acceptance Criteria
- [x] Invalid and expired tokens consistently rejected
- [x] Auth middleware handles negative cases
- [x] User and tenant context properly injected
- [x] Token refresh behavior aligned
- [x] Audience/issuer/replay protections validated

## Evidence Complete
- [x] Test outputs attached
- [x] Security checklist passed
- [x] API diff documented
- [x] Documentation complete
- [x] Runbooks created

## Review Sign-Off
- [ ] Security Review: _________________ Date: _______
- [ ] Architecture Review: ____________ Date: _______
- [ ] QA Review: _____________________ Date: _______
- [ ] Program Director: ______________ Date: _______
```

### 5. Create: evidence/phase-11/EVID-P11-closure-pack-20260228.md
Phase closure pack (master document).

### 6. Create: evidence/phase-11/README.md
Evidence index.

## Acceptance Criteria
- [ ] All test outputs collected and formatted
- [ ] Security checklist 100% complete
- [ ] API changes documented
- [ ] Sign-off checklist ready
- [ ] Closure pack created
- [ ] Evidence index created

## Dependencies
- Subagent 01-07 - all must complete first

## Output Location
- evidence/phase-11/EVID-P11-test-outputs-20260228.md
- evidence/phase-11/EVID-P11-security-checklist-20260228.md
- evidence/phase-11/EVID-P11-api-diff-20260228.md
- evidence/phase-11/EVID-P11-sign-off-checklist-20260228.md
- evidence/phase-11/EVID-P11-closure-pack-20260228.md
- evidence/phase-11/README.md

## Evidence Required
- All evidence files listed above
- Summary statistics
- Sign-off signatures
