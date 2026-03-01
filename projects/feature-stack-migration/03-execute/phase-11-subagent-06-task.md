# Phase 11 - Subagent 06: Integration Tests

## Objective
Create comprehensive contract and integration tests for auth flows.

## Context
- Program: Stack Migration (Khanect Omni Health)
- Target Stack: Encore.ts backend + Self-hosted Supabase (BLR1)
- Phase 11: Auth Integration And JWT Gateway
- Testing Framework: Encore test + Vitest

## Deliverables

### 1. Create: services/backend/auth/auth.test.ts
Unit tests for auth components:
```typescript
describe('JWT Verification', () => {
  test('valid token passes verification');
  test('expired token returns 401');
  test('malformed token returns 401');
  test('invalid signature returns 401');
  test('missing token returns 401');
});

describe('Claims Extraction', () => {
  test('extracts user id from sub claim');
  test('extracts tenant from custom claims');
  test('extracts role from claim');
  test('rejects missing required claims');
});

describe('Context Injection', () => {
  test('injects context into request');
  test('correlation ID generated if missing');
  test('metadata captured correctly');
});
```

### 2. Create: services/backend/auth/security.test.ts
Security validation tests:
```typescript
describe('Audience Validation', () => {
  test('accepts valid audience');
  test('rejects wrong audience');
  test('handles multiple audiences');
});

describe('Issuer Validation', () => {
  test('accepts valid issuer');
  test('rejects invalid issuer');
});

describe('Replay Protection', () => {
  test('accepts first use of token');
  test('rejects reused token');
  test('cleans up expired tokens');
});
```

### 3. Create: services/backend/auth/refresh.test.ts
Token refresh tests:
```typescript
describe('Token Refresh', () => {
  test('returns new tokens with valid refresh');
  test('rotates refresh token');
  test('rejects invalid refresh token');
  test('rejects expired refresh token');
  test('deduplicates concurrent refresh requests');
});
```

### 4. Create: services/backend/test/auth-integration.test.ts
End-to-end integration tests:
```typescript
describe('Protected Endpoint Access', () => {
  test('allows access with valid token');
  test('denies access without token');
  test('denies access with expired token');
  test('denies access with wrong role');
});

describe('Public Endpoint Access', () => {
  test('allows access without token');
  test('allows access with any token');
});
```

### 5. Create: services/backend/test/fixtures/tokens.ts
Test token fixtures:
```typescript
// Valid token for test user
export const VALID_TOKEN = '...';

// Expired token
export const EXPIRED_TOKEN = '...';

// Token with wrong signature
export const INVALID_SIG_TOKEN = '...';

// Token with wrong audience
export const WRONG_AUDIENCE_TOKEN = '...';

// Token with missing claims
export const INCOMPLETE_TOKEN = '...';
```

## Acceptance Criteria
- [ ] All auth middleware functions have unit tests
- [ ] Security validations have comprehensive tests
- [ ] Token refresh flow has integration tests
- [ ] Protected endpoint access is tested
- [ ] Test coverage > 80% for auth module
- [ ] All tests pass in CI pipeline

## Dependencies
- Subagent 01-04 implementations - for testing targets
- Supabase test instance - for JWT generation

## Output Location
- services/backend/auth/*.test.ts
- services/backend/test/auth-integration.test.ts
- services/backend/test/fixtures/tokens.ts
- Evidence: projects/feature-stack-migration/evidence/phase-11/EVID-P11-integration-tests-20260228.md

## Evidence Required
- Test implementation code
- Test execution results
- Coverage report
- CI integration
