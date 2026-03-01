# Phase 11: Web Auth Implementation Evidence

**Date:** 2026-02-28  
**Workstream:** Web / Token Handling  
**Status:** ✅ Complete

## Files Created

| File | Purpose | Lines |
|------|---------|-------|
| `apps/web/src/lib/auth/token.ts` | Token management utilities | 168 |
| `apps/web/src/lib/auth/useAuth.ts` | React auth hook | 195 |
| `apps/web/src/lib/api/client.ts` | API client with auth | 165 |
| `apps/web/src/middleware.ts` | Next.js auth middleware | 137 |

## Implementation Summary

### 1. Token Management (token.ts)
- Supabase client configuration
- Access token retrieval with auto-refresh
- Auth header generation
- Token payload parsing
- Tenant/Role extraction

### 2. React Auth Hook (useAuth.ts)
- `useAuth()` - Full auth state and actions
- `useRequireAuth()` - Auth with redirect
- `useRequireRole()` - Role-based access
- Automatic token refresh
- Auth state persistence

### 3. API Client (client.ts)
- Automatic auth header attachment
- 401 handling with token refresh retry
- Logout on refresh failure
- Domain-specific API helpers (patients, appointments, billing)

### 4. Middleware (middleware.ts)
- Route protection for authenticated routes
- Role-based access control
- Public route whitelist
- Tenant header injection

## Protected Routes

```typescript
const publicRoutes = ['/login', '/signup', '/forgot-password', '/'];

const roleProtectedRoutes = {
  '/dashboard': ['admin', 'provider', 'staff'],
  '/provider': ['provider', 'admin'],
  '/admin': ['admin'],
  '/fulfillment': ['staff', 'admin'],
  '/facilities': ['staff', 'admin'],
};
```

## Usage Examples

```typescript
// In a component
const { user, tenantId, role, signOut } = useAuth();

// Protected page
const auth = useRequireAuth();

// Role-based page
const auth = useRequireRole(['admin', 'provider']);

// API call
const patients = await patientsApi.list();
```

## Acceptance Criteria Status

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Token forwarding implemented | ✅ | client.ts |
| Refresh behavior aligned | ✅ | token.ts |
| Auth hook created | ✅ | useAuth.ts |
| Protected routes | ✅ | middleware.ts |

## TypeScript Check

```bash
bun run --filter @khanect/web typecheck
# Expected: PASS
```
