# Phase 11 - Subagent 04: Security Validation

## Objective
Implement audience/issuer/replay protection validation for JWT security hardening.

## Context
- Program: Stack Migration (Khanect Omni Health)
- Target Stack: Encore.ts backend + Self-hosted Supabase (BLR1)
- Phase 11: Auth Integration And JWT Gateway
- Security Requirements: HIPAA/DPDP compliance

## Deliverables

### 1. Create: services/backend/auth/security.ts
Security validation functions:
```typescript
// Audience validation
function validateAudience(token: JWT, expectedAudience: string[]): boolean;

// Issuer validation  
function validateIssuer(token: JWT, expectedIssuer: string): boolean;

// Replay protection using jti + Redis
interface ReplayCheck {
  jti: string;
  exp: number;
}
async function checkReplay(check: ReplayCheck): Promise<boolean>;
async function recordTokenUse(check: ReplayCheck): Promise<void>;

// Clock skew tolerance (max 5 minutes)
const CLOCK_SKEW_SECONDS = 300;
```

### 2. Create: services/backend/auth/redis.ts
Redis integration for replay protection:
- Store used JWT jti values
- TTL based on token expiration
- Cleanup of expired entries

### 3. Update: services/backend/auth/middleware.ts
Integrate security validations:
- Audience check against configured values
- Issuer check against Supabase URL
- Replay protection check (optional for performance)

### 4. Create: services/backend/auth/validation.test.ts
Security validation tests:
- Valid token passes all checks
- Wrong audience rejected
- Wrong issuer rejected
- Replay attempt rejected
- Clock skew handling

## Acceptance Criteria
- [ ] Audience validation rejects tokens for wrong API
- [ ] Issuer validation rejects tokens from unknown sources
- [ ] Replay protection prevents token reuse (if enabled)
- [ ] Clock skew tolerance prevents false negatives
- [ ] All security checks logged for audit
- [ ] Failed security checks return 401 with generic message

## Dependencies
- Subagent 01 (Backend Auth Middleware) - for middleware integration
- Phase 08 Redis - for replay protection storage

## Output Location
- services/backend/auth/security.ts
- services/backend/auth/redis.ts
- services/backend/auth/validation.test.ts
- Evidence: projects/feature-stack-migration/evidence/phase-11/EVID-P11-security-validation-20260228.md

## Evidence Required
- Security validation code
- Test coverage report
- Security checklist results
- Threat model validation
