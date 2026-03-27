# Phase 27: OpenFGA Integration - Context

**Gathered:** 2026-03-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Bring fine-grained ReBAC authorization to the TanStack Start stack (`apps/web-vite`) via OpenFGA, replacing role-based guards with resource-level permissions while maintaining the established middleware pattern.

**In Scope:**
- OpenFGA client SDK integration (`@openfga/sdk`)
- Authorization middleware for server functions
- Route-level `beforeLoad` guards for UI-level authorization hints
- Shadow mode logging and observability
- Migration path from role-based to ReBAC without breaking existing routes

**Out of Scope:**
- Tuple sync (already exists in legacy app at `apps/web/src/lib/auth/openfga-tuple-sync.ts`)
- Authorization model changes (use existing `config/openfga/authorization-model.fga`)
- Production OpenFGA server deployment (Phase 19 completed this)
- Mobile integration (Phase 32 will handle data layer alignment)
</domain>

<decisions>
## Implementation Decisions

### D-01: Use Official `@openfga/sdk` (Not Custom Fetch)
**Decision:** Adopt the official OpenFGA JavaScript SDK instead of custom fetch implementation used in legacy app.

**Rationale:**
- Type-safe client with built-in retry logic
- Connection pooling via singleton client reuse
- Batch check support for future optimization
- Maintained by OpenFGA team, follows API evolution

**Implementation Pattern:**
```typescript
import { OpenFgaClient, CredentialsMethod } from '@openfga/sdk'

// Singleton client instance
export const fgaClient = new OpenFgaClient({
  apiUrl: process.env.OPENFGA_API_URL,
  storeId: process.env.OPENFGA_STORE_ID,
  authorizationModelId: process.env.OPENFGA_AUTHORIZATION_MODEL_ID,
  credentials: process.env.OPENFGA_API_TOKEN ? {
    method: CredentialsMethod.ApiToken,
    config: { token: process.env.OPENFGA_API_TOKEN }
  } : undefined,
  retryParams: {
    maxRetry: 3,
    minWaitInMs: 250
  }
})
```

### D-02: TanStack Start Middleware Pattern
**Decision:** Create composable `authorizationMiddleware` following the `tenantFunctionMiddleware` pattern.

**Middleware Composition:**
```typescript
// Composable middleware chain
export const protectedServerFn = createServerFn({ method: 'GET' })
  .middleware([
    tenantFunctionMiddleware,  // Injects userId, tenantId, role
    auditMutationMiddleware,   // Best-effort audit logging
    authorizationMiddleware    // OpenFGA ReBAC checks
  ])
  .handler(async ({ context }) => {
    // Context now has: userId, tenantId, role, authorizationDecision
  })
```

**Authorization Context Extension:**
```typescript
interface AuthorizationContext {
  authorizationDecision: AuthorizationDecision
  // Allows handlers to access check result without re-querying
}
```

### D-03: Three Enforcement Modes
**Decision:** Support `disabled` | `shadow` | `enforce` modes via environment variable.

| Mode | Behavior | Use Case |
|------|----------|----------|
| `disabled` | Always allow, skip OpenFGA calls | Local dev without OpenFGA server |
| `shadow` | Check OpenFGA but always allow, log mismatches | Migration phase - validate tuples |
| `enforce` | Deny if OpenFGA returns false | Production with full tuple coverage |

**Default:** `shadow` (safe migration default)

### D-04: Route-Level Guards via `beforeLoad`
**Decision:** Add lightweight `beforeLoad` authorization hints for UI navigation decisions, with full enforcement in server functions.

**Pattern:**
```typescript
// Route loader - lightweight authorization check
export const Route = createFileRoute('/_authenticated/_admin/patients/$id')({
  beforeLoad: async ({ params, context }) => {
    // Quick authorization check for UI navigation
    const decision = await checkAuthorization({
      userId: context.userId,
      action: 'patient.read',
      resource: { type: 'patient', id: params.id }
    })
    
    if (!decision.allowed) {
      throw redirect({ to: '/unauthorized' })
    }
  },
  loader: async ({ params }) => {
    // Full server function handles data loading with authorization
  }
})
```

**Rationale:** `beforeLoad` runs on navigation - gives immediate UI feedback. Server functions enforce the actual data access.

### D-05: Server Function as Authorization Source of Truth
**Decision:** Full authorization enforcement happens in server functions, not just route guards.

**Anti-pattern to avoid:**
```typescript
// WRONG: Only checking in route loader
export const Route = createFileRoute('/patients/$id')({
  loader: async ({ params }) => {
    // No authorization check here
    return fetchPatient(params.id) // Data accessible by ID enumeration
  }
})
```

**Correct pattern:**
```typescript
// RIGHT: Authorization in server function
export const getPatientServerFn = createServerFn({ method: 'GET' })
  .middleware([tenantFunctionMiddleware, authorizationMiddleware])
  .handler(async ({ context }) => {
    // authorizationMiddleware already verified access
    return fetchPatient({ 
      tenantId: context.tenantId,
      patientId: context.patientId,
      // Only returns data if authorized
    })
  })
```

### D-06: Error Handling Strategy
**Decision:** Authorization failures return structured errors, not redirects, in server functions. Route-level handles UI redirects.

**Server Function Error:**
```typescript
export interface AuthorizationError {
  type: 'authorization_denied'
  action: AuthorizationAction
  resource: { type: string; id?: string }
  reason?: string
}

// In handler:
if (!context.authorizationDecision.allowed) {
  throw new Error(JSON.stringify({
    type: 'authorization_denied',
    action: 'patient.read',
    resource: { type: 'patient', id: patientId }
  }))
}
```

**Client-Side Handling:**
```typescript
const { data, error } = useQuery({
  queryKey: ['patient', id],
  queryFn: () => getPatientServerFn({ data: { id } })
})

if (error?.message?.includes('authorization_denied')) {
  return <UnauthorizedMessage />
}
```

### D-07: Shadow Mode Observability
**Decision:** Log all authorization decisions in shadow mode for tuple validation.

**Observability Pattern:**
```typescript
interface AuthorizationLogEntry {
  timestamp: string
  userId: string
  tenantId: string
  action: AuthorizationAction
  resource: { type: string; id?: string }
  decision: 'allowed' | 'denied'
  mode: 'shadow' | 'enforce'
  source: 'openfga' | 'fallback'
  // Shadow mode specific:
  wouldDeny: boolean  // What enforce mode would have done
  mismatch: boolean   // Role-based vs ReBAC disagreement
}
```

### D-08: Action-to-Tuple Mapping
**Decision:** Use the existing authorization action mapping from legacy app.

| Action | OpenFGA Tuple | Contextual Tuples |
|--------|---------------|-------------------|
| `patient.read` | `user:${id} can_read patient:${id}` | `self_user` if isPatientSelf |
| `patient.register` | `user:${id} can_register_patient tenant:${id}` | - |
| `patient.edit_profile` | `user:${id} can_update_profile patient:${id}` | - |
| `patient.edit_clinical` | `user:${id} can_edit_clinical patient:${id}` | - |
| `appointment.book` | `user:${id} can_book_appointment patient:${id}\|tenant:${id}` | `self_user` if isPatientSelf |
| `appointment.update` | `user:${id} can_update appointment:${id}` | - |
| `report.upload` | `user:${id} can_upload_report tenant:${id}` | - |
| `scan.lookup` | `user:${id} can_scan_patient tenant:${id}` | - |

### D-09: Vite+ Verification Pipeline
**Decision:** All verification runs through `vp` CLI.

**Verification Commands:**
```bash
# Type checking
pnpm --filter @khanect/web-vite run typecheck

# Linting
pnpm --filter @khanect/web-vite run lint

# Unit tests
pnpm --filter @khanect/web-vite run test:run

# Full check (format + lint + typecheck)
pnpm --filter @khanect/web-vite run check

# Build verification
pnpm --filter @khanect/web-vite run build
```

### D-10: Environment Configuration
**Decision:** Use `VITE_` prefixed env vars for client hints, server-side env vars for actual checks.

**Client-side (build time):**
```env
# .env
VITE_OPENFGA_ENABLED=true  # UI can show authz-related UI
```

**Server-side (runtime):**
```env
# .env.local (gitignored)
OPENFGA_API_URL=http://localhost:8080
OPENFGA_STORE_ID=01GXSA8YR785C4FYS3C0RTG7B1
OPENFGA_AUTHORIZATION_MODEL_ID=01GXSA8YR785C4FYS3C0RTG7B2
OPENFGA_API_TOKEN=secret-token
OPENFGA_ENFORCEMENT_MODE=shadow  # disabled | shadow | enforce
OPENFGA_REQUEST_TIMEOUT_MS=2500
```

### Claude's Discretion
- SDK client singleton initialization strategy (lazy vs eager)
- Specific retry parameters (maxRetry, minWaitInMs)
- Authorization error message formatting
- Shadow mode log destination (console vs file vs endpoint)
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### OpenFGA Documentation
- `config/openfga/authorization-model.fga` — Authorization model with user, tenant, patient, appointment types
- `apps/web/src/lib/auth/openfga.ts` — Legacy implementation (reference only - don't copy patterns)
- `apps/web/src/lib/auth/openfga-observability.ts` — Observability patterns to replicate

### TanStack Start Patterns
- `apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` — Middleware pattern to follow
- `apps/web-vite/app/lib/server-fns/middleware/audit.ts` — Audit middleware for composition reference
- `apps/web-vite/app/lib/server-fns/patients.ts` — Server function pattern with middleware

### Existing Data Layer
- `apps/web-vite/app/lib/server-fns/*.ts` — All server functions that will need authorization middleware
- `@khanect/data-layer` — Shared data layer types and hooks

### External Documentation
- OpenFGA JS SDK: https://github.com/openfga/js-sdk
- TanStack Start Middleware: https://tanstack.com/start/latest/docs/framework/react/middleware
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`tenantFunctionMiddleware`** (`apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts`)
  - Already extracts userId, tenantId, role from Supabase session
  - Pattern: `createMiddleware({ type: 'function' }).server(...)`
  - Use as first middleware in authorization chain

- **`auditMutationMiddleware`** (`apps/web-vite/app/lib/server-fns/middleware/audit.ts`)
  - Shows middleware composition pattern
  - Best-effort logging (errors don't break operations)
  - Attaches after tenant middleware to access context

- **Server Function Pattern** (`apps/web-vite/app/lib/server-fns/*.ts`)
  - All use `createServerFn({ method: 'GET'|'POST' })`
  - Middleware array composition: `.middleware([...])`
  - Input validation via `.inputValidator()`

### Established Patterns
- **Valibot for validation** — Use for authorization input validation
- **Server-only data access** — All DB queries go through server functions
- **Tenant isolation** — Every protected function applies `.eq('tenant_id', tenantId)`
- **Error handling** — Throw errors, let TanStack Query handle on client

### Integration Points
- **Route `beforeLoad`** — Add authorization checks for UI navigation
- **Server functions** — Add `authorizationMiddleware` to existing middleware arrays
- **Environment vars** — Add to `.env.example` (non-secret defaults) and `.env.local` (secrets)
- **Query/hooks** — No changes needed - authorization happens in server functions
</code_context>

<specifics>
## Specific Implementation Notes

1. **Package Installation:**
   ```bash
   pnpm --filter @khanect/web-vite add @openfga/sdk
   ```

2. **Client Singleton Location:**
   - Create `apps/web-vite/app/lib/auth/openfga-client.ts`
   - Export `fgaClient` singleton
   - Handle missing config gracefully (falls back to disabled mode)

3. **Middleware Location:**
   - Create `apps/web-vite/app/lib/server-fns/middleware/authorization.ts`
   - Import pattern: `import { authorizationMiddleware } from '../middleware/authorization'`

4. **Types Location:**
   - Create `apps/web-vite/app/lib/auth/types.ts` for authorization types
   - Mirror action types from legacy app but with TypeScript strictness

5. **Shadow Mode Log Location:**
   - Create `apps/web-vite/app/lib/auth/observability.ts`
   - Export `logAuthorizationDecision()` function
   - Log to console in development, endpoint in production
</specifics>

<deferred>
## Deferred Ideas

None — Phase 27 scope is focused and complete.

Potential future enhancements (post-milestone):
- **Batch authorization checks** — Use `@openfga/sdk` batchCheck for lists
- **Caching layer** — Cache authorization decisions per request
- **Fine-grained UI permissions** — Disable buttons based on authorization checks
</deferred>

---

*Phase: 27-openfga-integration*
*Context gathered: 2026-03-27*
*Based on: TanStack Start middleware patterns, Vite+ runner, OpenFGA JS SDK best practices*
