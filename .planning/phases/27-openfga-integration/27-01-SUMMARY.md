# Plan 27-01 Summary: OpenFGA SDK Setup and Client

**Status:** ✅ Complete  
**Executed:** 2026-03-27  
**Committed:** d7577fcff

---

## What Was Built

Installed the official OpenFGA JavaScript SDK and created the foundational client configuration module for TanStack Start authorization.

### Key Deliverables

| File | Purpose |
|------|---------|
| `apps/web-vite/app/lib/auth/openfga-client.ts` | Singleton OpenFGA client with env-based configuration |
| `apps/web-vite/app/lib/auth/types.ts` | TypeScript types for authorization system |
| `apps/web-vite/.env.example` | Environment variable template |

### Technical Details

**OpenFGA Client Features:**
- Singleton pattern for connection pooling
- Three enforcement modes: `disabled` | `shadow` | `enforce`
- Automatic retry logic (3 retries, 250ms min wait)
- API token authentication support
- Graceful degradation when not configured

**Configuration:**
```typescript
// Environment variables
OPENFGA_ENFORCEMENT_MODE=shadow  // Safe default for migration
OPENFGA_API_URL=http://localhost:8080
OPENFGA_STORE_ID=<store-id>
OPENFGA_AUTHORIZATION_MODEL_ID=<model-id>
OPENFGA_API_TOKEN=<token>
OPENFGA_REQUEST_TIMEOUT_MS=2500
```

### Verification

- [x] `@openfga/sdk` v0.9.3 installed
- [x] TypeScript compilation passes (`pnpm typecheck`)
- [x] SDK loads and exports correctly
- [x] Environment configuration documented

### Dependencies

None — this is the foundation layer.

### Next

Plan 27-02: Authorization Core Logic (tuple builder, observability, check function)
