# Phase 11 - Subagent 03: Token Refresh

## Objective
Build token forwarding and refresh behavior alignment across web and mobile clients.

## Context
- Program: Stack Migration (Khanect Omni Health)
- Target Stack: Encore.ts backend + Self-hosted Supabase (BLR1)
- Phase 11: Auth Integration And JWT Gateway
- Clients: Next.js web, React Native mobile (patient & staff)

## Deliverables

### 1. Create: services/backend/auth/refresh.ts
Token refresh handling:
```typescript
// Refresh token rotation handling
interface RefreshRequest {
  refreshToken: string;
  deviceId: string;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;  // Rotated
  expiresIn: number;
  tokenType: 'Bearer';
}

// Validate refresh token with Supabase Auth
// Handle token rotation
// Return new access token
```

### 2. Create: docs/auth/token-refresh-flow.md
Document the refresh flow:
- When to refresh (proactive vs reactive)
- Refresh endpoint specification
- Error handling (invalid refresh token)
- Token rotation behavior

### 3. Create: docs/auth/web-integration.md
Next.js web client integration:
- Token storage strategy (httpOnly cookies vs memory)
- Refresh timing and retry logic
- Handling concurrent refresh requests (deduplication)
- Logout and cleanup

### 4. Create: docs/auth/mobile-integration.md
React Native mobile integration:
- Secure token storage (Keychain/Keystore)
- Background refresh strategy
- Handling app background/foreground transitions
- Token sync across app instances

## Acceptance Criteria
- [ ] Refresh endpoint returns new access token
- [ ] Refresh tokens are rotated on use
- [ ] Invalid refresh tokens return 401
- [ ] Web client handles refresh transparently
- [ ] Mobile client handles refresh in background
- [ ] Concurrent refresh requests are deduplicated
- [ ] Token refresh is logged for audit

## Dependencies
- Subagent 01 (Backend Auth Middleware) - for auth structure
- Subagent 02 (JWT Claims) - for user context in refresh

## Output Location
- services/backend/auth/refresh.ts
- docs/auth/token-refresh-flow.md
- docs/auth/web-integration.md
- docs/auth/mobile-integration.md
- Evidence: projects/feature-stack-migration/evidence/phase-11/EVID-P11-token-refresh-20260228.md

## Evidence Required
- Refresh implementation code
- API endpoint documentation
- Client integration guides
- Refresh flow diagram
