# Phase 11 - Subagent 02: JWT Claims & Context

## Objective
Implement JWT claim normalization and request context injection for user/tenant identification.

## Context
- Program: Stack Migration (Khanect Omni Health)
- Target Stack: Encore.ts backend + Self-hosted Supabase (BLR1)
- Phase 11: Auth Integration And JWT Gateway

## Deliverables

### 1. Create: services/backend/auth/context.ts
Define the request context structure:
```typescript
interface RequestContext {
  user: {
    id: string;           // sub claim from JWT
    email: string;        // email claim
    role: UserRole;       // role claim (admin, provider, staff, patient)
  };
  tenant: {
    id: string;           // tenant_id from JWT custom claim
    slug: string;         // tenant_slug from JWT
  };
  session: {
    tokenId: string;      // jti claim for replay detection
    issuedAt: Date;       // iat claim
    expiresAt: Date;      // exp claim
  };
  metadata: {
    ipAddress: string;
    userAgent: string;
    correlationId: string;
  };
}
```

### 2. Create: services/backend/auth/claims.ts
JWT claim normalization:
- Parse raw Supabase JWT claims
- Normalize custom claims (tenant_id, tenant_slug, role)
- Validate required claims presence
- Transform to typed RequestContext

### 3. Create: services/backend/auth/roles.ts
Role definitions and hierarchy:
```typescript
enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  PROVIDER = 'provider',
  STAFF = 'staff',
  PATIENT = 'patient'
}

// Role hierarchy for permission inheritance
const roleHierarchy: Record<UserRole, UserRole[]>
```

### 4. Update: services/backend/auth/middleware.ts
Integrate context injection into middleware (depends on Subagent 01).

## Acceptance Criteria
- [ ] User context extracted from JWT sub claim
- [ ] Tenant context extracted from custom claims
- [ ] Role properly mapped from JWT claim
- [ ] Request context available to all downstream handlers
- [ ] Correlation ID generated/forwarded for tracing
- [ ] Missing required claims return 403

## Dependencies
- Subagent 01 (Backend Auth Middleware) - for middleware structure

## Output Location
- services/backend/auth/context.ts
- services/backend/auth/claims.ts
- services/backend/auth/roles.ts
- Evidence: projects/feature-stack-migration/evidence/phase-11/EVID-P11-jwt-claims-context-20260228.md

## Evidence Required
- Context type definitions
- Claims normalization code
- Role hierarchy definition
- Integration test results
