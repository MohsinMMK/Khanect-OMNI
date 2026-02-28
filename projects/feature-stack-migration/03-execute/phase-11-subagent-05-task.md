# Phase 11 - Subagent 05: API Contract Update

## Objective
Update /api/v1/* route contracts to enforce authentication requirements.

## Context
- Program: Stack Migration (Khanect Omni Health)
- Target Stack: Encore.ts backend + Self-hosted Supabase (BLR1)
- Phase 11: Auth Integration And JWT Gateway
- Previous: Phase 05 defined 67 API contracts

## Deliverables

### 1. Create: services/backend/auth/requireAuth.ts
Encore.ts auth decorator/helper:
```typescript
// Higher-order function to require authentication
function requireAuth<T extends APIHandler>(handler: T): T;

// Role-based access helper
function requireRole(roles: UserRole[]): <T extends APIHandler>(handler: T) => T;

// Combined: require auth + specific roles
function requireAuthWithRole(roles: UserRole[]): <T extends APIHandler>(handler: T) => T;
```

### 2. Update: services/backend/*/api.ts (per service)
Add auth requirements to protected endpoints:

| Service | Protected Endpoints | Required Roles |
|---------|-------------------|----------------|
| patients | All CRUD | admin, provider, staff |
| appointments | All CRUD | admin, provider, staff, patient (own) |
| billing | All CRUD | admin, staff |
| documents | All CRUD | admin, provider, staff, patient (own) |
| tasks | All CRUD | admin, staff |
| admin | All | admin only |

### 3. Create: services/backend/auth/public-routes.ts
Define explicitly public routes:
```typescript
const PUBLIC_ROUTES = [
  '/api/v1/health',
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh',
  '/api/v1/auth/reset-password',
  '/api/v1/abdm/.well-known/*',
];
```

### 4. Update: docs/api/auth-requirements.md
Document auth requirements per endpoint:
- Endpoint path
- HTTP method
- Auth required: Yes/No
- Required roles (if applicable)
- Public data: Yes/No

## Acceptance Criteria
- [ ] All protected endpoints require valid JWT
- [ ] Public endpoints remain accessible without auth
- [ ] Auth errors return 401/403 with consistent format
- [ ] Role requirements enforced on sensitive endpoints
- [ ] API contracts updated with auth requirements
- [ ] Breaking changes documented for client teams

## Dependencies
- Subagent 01 (Backend Auth Middleware) - for requireAuth implementation
- Subagent 02 (JWT Claims) - for role checking
- Phase 05 API Contracts - for endpoint inventory

## Output Location
- services/backend/auth/requireAuth.ts
- services/backend/auth/public-routes.ts
- services/backend/*/api.ts (updated)
- docs/api/auth-requirements.md
- Evidence: projects/feature-stack-migration/evidence/phase-11/EVID-P11-api-contracts-20260228.md

## Evidence Required
- Updated API contracts
- Auth requirement mapping
- Public routes list
- Breaking change documentation
