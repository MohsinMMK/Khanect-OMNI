# Phase 11 - Subagent 07: Documentation

## Objective
Write auth implementation documentation and operational runbooks.

## Context
- Program: Stack Migration (Khanect Omni Health)
- Target Stack: Encore.ts backend + Self-hosted Supabase (BLR1)
- Phase 11: Auth Integration And JWT Gateway

## Deliverables

### 1. Create: docs/auth/README.md
Auth system overview:
```markdown
# Authentication System

## Architecture
- JWT-based authentication via Supabase Auth
- Encore.ts middleware for verification
- Role-based access control (RBAC)
- Token refresh with rotation

## Quick Start
1. Configure Supabase Auth
2. Set JWT secret environment variable
3. Import auth middleware in services
4. Apply requireAuth to protected routes

## Security Features
- Audience validation
- Issuer validation
- Replay protection (optional)
- Clock skew tolerance
```

### 2. Create: docs/auth/architecture.md
Detailed architecture documentation:
- Auth flow diagrams (sequence diagrams)
- Component interaction
- Token lifecycle
- Security boundary definitions
- Trust boundaries and data flow

### 3. Create: docs/auth/configuration.md
Configuration guide:
```markdown
# Auth Configuration

## Environment Variables
- SUPABASE_JWT_SECRET - JWT verification secret
- SUPABASE_URL - For issuer validation
- AUTH_AUDIENCE - Expected audience value
- AUTH_REPLAY_PROTECTION - Enable replay protection
- AUTH_CLOCK_SKEW_SECONDS - Clock skew tolerance (default: 300)

## Supabase Auth Settings
- JWT expiry time
- Refresh token rotation
- Custom claims (tenant_id, role)
```

### 4. Create: docs/runbooks/auth-troubleshooting.md
Operational runbook:
```markdown
# Auth Troubleshooting Runbook

## Symptoms and Solutions

### 401 Unauthorized - Token Expired
1. Check token expiry time
2. Verify client is refreshing correctly
3. Check server clock sync

### 401 Unauthorized - Invalid Signature
1. Verify JWT secret configuration
2. Check for key rotation
3. Review Supabase Auth settings

### 403 Forbidden - Insufficient Role
1. Check user role in JWT claims
2. Verify role hierarchy
3. Review endpoint role requirements

### High Auth Latency
1. Check Redis connection (replay protection)
2. Verify JWKS endpoint availability
3. Review token cache hit rate
```

### 5. Create: docs/auth/migration-guide.md
Migration guide for existing clients:
```markdown
# Auth Migration Guide

## From Legacy Auth to JWT Gateway

### Web Client Changes
1. Update token storage to use httpOnly cookies
2. Implement refresh token rotation
3. Handle new error response format

### Mobile Client Changes
1. Migrate to secure storage (Keychain/Keystore)
2. Update auth header format
3. Implement background refresh

### API Changes
- All endpoints now require Authorization header
- New error response format
- Role-based access enforced
```

## Acceptance Criteria
- [ ] Auth system architecture documented
- [ ] Configuration guide complete
- [ ] Troubleshooting runbook covers common issues
- [ ] Migration guide for existing clients
- [ ] API integration examples provided
- [ ] Security considerations documented

## Dependencies
- Subagent 01-05 implementations - for accurate documentation

## Output Location
- docs/auth/README.md
- docs/auth/architecture.md
- docs/auth/configuration.md
- docs/runbooks/auth-troubleshooting.md
- docs/auth/migration-guide.md
- Evidence: projects/feature-stack-migration/evidence/phase-11/EVID-P11-documentation-20260228.md

## Evidence Required
- All documentation files
- Architecture diagrams
- Configuration examples
- Migration checklist
