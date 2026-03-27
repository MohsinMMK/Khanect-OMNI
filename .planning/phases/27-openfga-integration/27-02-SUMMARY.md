# Plan 27-02 Summary: Authorization Core Logic

**Status:** ✅ Complete  
**Executed:** 2026-03-27  
**Committed:** e8254624f

---

## What Was Built

Created the core authorization logic for mapping domain actions to OpenFGA tuples, checking permissions, and logging decisions for observability.

### Key Deliverables

| File | Purpose |
|------|---------|
| `apps/web-vite/app/lib/auth/tuples.ts` | Action-to-tuple mapping per authorization-model.fga |
| `apps/web-vite/app/lib/auth/observability.ts` | Shadow mode logging and audit trails |
| `apps/web-vite/app/lib/auth/check.ts` | Main authorization check function |

### Technical Details

**Tuple Builder:**
- Maps all 8 authorization actions to OpenFGA tuple keys
- Supports contextual tuples for patient self-access
- Validates resource IDs before building tuples

**Authorization Check:**
- Three enforcement modes with proper fallback behavior
- Automatic retry on network failures (via SDK)
- Shadow mode logs "would-deny" for tuple validation
- Error handling: deny in enforce mode, allow in shadow mode

**Observability:**
- Structured logging for all authorization decisions
- Tracks duration, source (OpenFGA vs fallback), and would-deny in shadow mode
- Safe logging (errors suppressed, never affect authorization)

### SDK Compatibility Note

The `@openfga/sdk` v0.9.3 requires `contextualTuples` in the check body (not options):

```typescript
// Correct for v0.9.3
await fgaClient.check({
  user: 'user:123',
  relation: 'can_read',
  object: 'patient:456',
  contextualTuples: [...]  // In body, not options
})
```

### Verification

- [x] TypeScript compilation passes
- [x] All 8 authorization actions mapped
- [x] Contextual tuples support for self-access
- [x] Shadow mode observability implemented

### Next

Plan 27-03: Authorization Middleware (TanStack Start middleware pattern)
