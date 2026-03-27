# Plan 27-03 Summary: Authorization Middleware

**Status:** ✅ Complete  
**Executed:** 2026-03-27  
**Committed:** 87ecf1677

---

## What Was Built

Created TanStack Start middleware for authorization checks, enabling composable ReBAC integration with existing server functions.

### Key Deliverables

| File | Purpose |
|------|---------|
| `apps/web-vite/app/lib/server-fns/middleware/authorization.ts` | Composable middleware factory |
| `apps/web-vite/app/lib/auth/route-guards.ts` | Route-level beforeLoad guards |

### Technical Details

**Middleware Factory:**
```typescript
createAuthorizationMiddleware({
  action: 'patient.read',
  getResource: () => ({ type: 'tenant', id: '' }),
  strict: false  // true = redirect on denial
})
```

**Composition Pattern:**
```typescript
.middleware([
  tenantFunctionMiddleware,   // Injects userId, tenantId, role
  createAuthorizationMiddleware({
    action: 'patient.read',
    getResource: () => ({ type: 'tenant', id: '' })
  })
])
```

**Route Guards:**
- `requireAuthorization()` - Throws redirect if not authorized
- `checkRouteAuthorization()` - Returns boolean for conditional UI

### Design Decisions

1. **No input in middleware**: TanStack Start middleware doesn't have access to validated input. Resource-specific checks (like patient.read with patient ID) happen in the handler after middleware passes.

2. **Strict vs non-strict mode**:
   - `strict: true` → Redirects to /unauthorized on denial
   - `strict: false` → Returns decision in context for handler to decide

3. **Context extension**: Middleware adds `authorizationDecision` to context for downstream access.

### Verification

- [x] TypeScript compilation passes
- [x] Middleware composes with existing tenantFunctionMiddleware
- [x] Route guards typed correctly

### Next

Plan 27-04: Integration with Existing Server Functions (patients, staff, etc.)
