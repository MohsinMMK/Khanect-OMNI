# Coding Conventions

**Analysis Date:** 2026-04-16

## Naming Patterns

**Files:**
- React components: PascalCase — `AppShell.tsx`, `AdminSidebar.tsx`, `PatientRecordPageContent.test.tsx`
- Utilities, hooks, server functions, tests: kebab-case — `browser-session.ts`, `form-hook.test.ts`, `patients-data.ts`
- Go source files: snake_case equivalent (lowercase with hyphens) — `api.go`, `booking_confirmation_service_test.go`

**Functions:**
- TypeScript functions/hooks: camelCase — `useAppForm()`, `getBrowserTenantSession()`, `fetchTenantPatientById()`
- Go functions: camelCase (exported = PascalCase) — `resolveIdentity()`, `QueryAgent()`, `buildTenantResponse()`
- React components: PascalCase — `export function AppShell({ persona }: AppShellProps)`

**Variables:**
- camelCase for local variables and parameters
- UPPER_SNAKE_CASE for module-level constants — `const TENANT_ID_KEY = 'auth.tenant_id'`

**Types:**
- Interfaces and types: PascalCase — `interface TenantFunctionContext`, `type PersonaType`
- Go structs: PascalCase for exported — `type ListToolsRequest struct`
- Enum-like unions: PascalCase values — `type UserRole = 'admin' | 'provider' | 'staff' | 'patient'`

## Code Style

**Formatting:**
- No committed Prettier/ESLint config files at repo root.
- Web-vite uses Vite Plus (`vp`) built-in lint/format/check: `vp lint`, `vp fmt`, `vp check`
- Mobile packages rely on `tsc --noEmit` for type checking.
- Go uses standard `gofmt` conventions.

**TypeScript strictness:**
- `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true` in `apps/web-vite/tsconfig.json`

**Quotes:**
- Double quotes preferred in TypeScript/TSX (observed in web-vite), single quotes acceptable in mobile packages.

## Import Organization

**Order:**
1. External framework imports (React, TanStack)
2. Third-party libraries (valibot, date-fns)
3. Workspace aliases (`@khanect/ui`, `@khanect/data-layer`)
4. Relative imports (closest first)

**Path Aliases:**
- `@/*` → app `src/*` (e.g., `apps/web-vite/src/`)
- `@khanect/data-layer` → `packages/data-layer/src/index.ts`
- `@khanect/ui` → `packages/ui/src/index.ts`
- `@khanect/shared` → `packages/shared/src/index.ts`
- `@khanect/api-client` → `packages/api-client/src/index.ts`

**Barrel Files:**
- Packages export via `src/index.ts` barrel files.
- Example: `packages/data-layer/src/index.ts` re-exports contracts, hooks, and query options.

## Error Handling

**TypeScript (Frontend/Mobile):**
- Use custom error classes for domain errors:
  ```ts
  export class TokenError extends Error {
    constructor(
      message: string,
      public readonly code: 'TOKEN_EXPIRED' | 'REFRESH_FAILED' | ...,
      public readonly statusCode?: number
    ) {
      super(message);
      this.name = 'TokenError';
    }
  }
  ```
- Server functions throw plain `Error` with JSON payloads for auth denials:
  ```ts
  if (!decision.allowed) throw new Error(JSON.stringify({ type: 'authorization_denied', action: 'patient.write' }));
  ```
- Async failures are handled with `await expect(fn()).rejects.toThrow()` in tests.

**Go (Backend):**
- Use `encore.dev/beta/errs` for structured errors.
- Raw HTTP handlers write errors explicitly to `http.ResponseWriter`:
  ```go
  writeError(w, http.StatusInternalServerError, "InternalError", "failed to initialize agent service")
  ```
- Errors are checked immediately after call sites; fail-fast with early returns.

## Logging

**Framework:** `console` for frontend debug logs; structured logging in Go backend.

**Patterns:**
- Prefix debug logs with module tag: `console.log("[jwt-interceptor] Running...")`
- Avoid logging sensitive data (JWTs, PII).
- Backend uses audit logging for DPDP compliance (`services/backend/auditlog/`).

## Comments

**When to Comment:**
- Every exported function/class gets a JSDoc/TSDoc block.
- File-level comments explain scope and safety rules (tenant isolation, auth requirements).
- Complex middleware includes usage examples in comments.

**JSDoc/TSDoc:**
- Use `@example` for non-trivial patterns.
- Use `@param` and `@returns` sparingly; TypeScript signatures are preferred.

## Function Design

**Size:**
- Keep functions focused. Server functions in `apps/web-vite/src/lib/server-fns/` are thin wrappers over data layers.
- React components stay under ~100 lines where possible; extracted sub-components for modals and dialogs.

**Parameters:**
- Prefer explicit object parameters for multi-arg functions:
  ```ts
  export async function fetchTenantPatientById({ tenantId, id }: { tenantId: string; id: string })
  ```

**Return Values:**
- Data layer functions return typed objects or throw on failure.
- Go handlers return `(result, error)` pairs; raw handlers use `http.ResponseWriter`.

## Module Design

**Exports:**
- Named exports preferred over default exports.
- Example: `export function AppShell({ persona }: AppShellProps)` instead of `export default`.

**React Component Pattern:**
```tsx
import { cn } from "@khanect/ui";

interface AppShellProps {
  persona: PersonaType;
}

export function AppShell({ persona }: AppShellProps) {
  // implementation
}
```

**Server Function Pattern:**
```ts
import { createServerFn } from "@tanstack/react-start";

export const listScheduleWindowServerFn = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(ScheduleWindowInputSchema, input))
  .handler(async ({ context, data }): Promise<ScheduleWindowResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantScheduleWindow({ tenantId: ctx.tenantId, ... });
  });
```

**Go Package Pattern:**
- Package name matches directory name.
- Encore API annotations on exported functions:
  ```go
  //encore:api public raw method=POST path=/api/ai/query
  func QueryAgent(w http.ResponseWriter, req *http.Request) { ... }
  ```

## Mobile-Specific Conventions

**Routing:**
- Expo Router file-based routing in `src/app/`. Layout files: `_layout.tsx`. Route groups: `(tabs)/`.

**State:**
- Zustand for global state; stores live in `src/stores/`.

**Offline:**
- WatermelonDB for local clinical data in staff mobile.

## Security & Compliance

**Tenant Isolation:**
- Every data-layer query must include `.eq('tenant_id', ctx.tenantId)`.
- Server functions derive tenant scope from middleware context, never from raw user input.

**JWT:**
- `jwtInterceptorMiddleware` must be the FIRST middleware in all server function chains.

**Secrets:**
- Never hardcode secrets. Use env vars loaded via `loadEnv` in Vite configs.

---

*Convention analysis: 2026-04-16*
