# Plan 27-04 Summary: Integration with Server Functions

**Status:** ✅ Complete  
**Executed:** 2026-03-27  
**Committed:** 0ae93a0b0

---

## What Was Built

Integrated OpenFGA authorization with existing server functions, demonstrating the middleware pattern for both tenant-level and resource-level authorization.

### Key Deliverables

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_auth.unauthorized.tsx` | Unauthorized access page |
| `apps/web-vite/app/lib/server-fns/patients.ts` | Updated with authorization checks |
| `apps/web-vite/app/routeTree.gen.ts` | Added unauthorized route to route tree |

### Integration Pattern

**Tenant-level authorization** (middleware):
```typescript
.middleware([
  tenantFunctionMiddleware,
  createAuthorizationMiddleware({
    action: 'patient.read',
    getResource: () => ({ type: 'tenant', id: '' }),
  }),
])
```

**Resource-level authorization** (handler):
```typescript
.handler(async ({ context, data }) => {
  const decision = await checkAuthorization({
    userId: ctx.userId,
    tenantId: ctx.tenantId,
    action: 'patient.read',
    resource: { type: 'patient', id: data.id },
  })
  if (!decision.allowed) {
    throw new Error(JSON.stringify({ type: 'authorization_denied', ... }))
  }
  // ... fetch data
})
```

### Updated Server Functions

| Function | Authorization |
|----------|---------------|
| `listPatientsServerFn` | Tenant-level patient.read via middleware |
| `getPatientByIdServerFn` | Resource-level patient.read in handler |

### Route Tree Updates

Added `/unauthorized` route under `_auth` layout:
- Path: `/_auth/unauthorized`
- Component: UnauthorizedPage with reason display

### Verification

- [x] TypeScript compilation passes
- [x] Unauthorized route accessible
- [x] Patient server functions compile with authorization

### Next

Plan 27-05: Testing and Verification (unit tests for authorization)
