# Coding Conventions

**Analysis Date:** 2026-04-22

## Naming Patterns

**Files:**
- **React Components:** PascalCase matching the exported component name — e.g. `ClaimsTable.tsx`, `PatientWorkspace.tsx`, `VideoCallDialog.tsx`
- **Hooks:** camelCase with `use` prefix — e.g. `useDashboardLayout.ts`, `useLiveKit.ts`
- **Server Functions / Utilities:** camelCase — e.g. `jwt-interceptor.ts`, `tenant-context.ts`, `schedule-data.ts`
- **Route Files:** kebab-case with route-group prefix — e.g. `_authenticated.dashboard.tsx`, `statistics-pages.test.tsx`
- **Go Source Files:** snake_case describing the domain — e.g. `service.go`, `api.go`, `patient_test.go`, `security_test.go`
- **Contract Files:** kebab-case domain name — e.g. `clinical-workspace-contracts.ts`, `mutation-contracts.test.ts`
- **Config Files:** kebab-case — e.g. `vite.config.ts`, `playwright.config.ts`, `postcss.config.mjs`

**Functions:**
- **TypeScript:** camelCase — e.g. `fetchTenantScheduleWindow()`, `isSessionRevoked()`, `formatCurrency()`
- **Go — Exported:** PascalCase — e.g. `RefreshToken()`, `NewTokenService()`, `Validate()`
- **Go — Unexported:** camelCase — e.g. `validateRefreshToken()`, `generateTokenPair()`, `setupTestTokenService()`

**Variables:**
- **TypeScript:** camelCase — e.g. `mockClaims`, `tenantId`, `isLoading`
- **Go:** camelCase (unexported), PascalCase (exported) — e.g. `refreshTokens`, `TokenHash`, `UserID`
- **Constants:** UPPER_SNAKE_CASE for env vars; PascalCase for exported Go constants

**Types:**
- **TypeScript:** PascalCase — e.g. `ClaimsTableProps`, `InsuranceClaim`, `AuditLogEntry`, `ActorType`
- **Go:** PascalCase — e.g. `TokenService`, `RefreshTokenRecord`, `AuthError`, `AppointmentStatus`
- **Schema types:** Suffixed with `Schema` — e.g. `InsuranceClaimSchema`, `CreatePatientInputSchema`

## Code Style

**Formatting:**
- **Tool:** VP CLI (`vp fmt`) via Vite+ (`vite-plus`). No committed `.prettierrc` or `.editorconfig` detected — formatting is encapsulated in the VP toolchain.
- **Key settings:** 2-space indentation (observed), semicolons used, single quotes preferred in TS/JS.
- **Staged formatting:** `vp staged app` runs checks on staged files only (`apps/web-vite/package.json`).

**Linting:**
- **Tool:** VP CLI (`vp lint`, `vp check`) — no `.eslintrc*`, `eslint.config.*`, or `biome.json` detected in project directories.
- **Key rules:** TypeScript strict mode enabled (`tsconfig.json`). `noUnusedLocals` and `noUnusedParameters` are `true`.
- **Go:** Standard `gofmt` / `go vet` implied by Encore conventions.

## Import Organization

**Order:**
1. **React / core framework** — `react`, `@tanstack/react-start`, `@tanstack/react-query`
2. **Third-party libraries** — `@supabase/supabase-js`, `date-fns`, `valibot`, `msw`
3. **Monorepo packages** — `@khanect/ui`, `@khanect/data-layer`, `@khanect/shared`
4. **Relative imports** — `./ClaimsTable`, `../supabase/client`, `@/components/icons/phosphor`
5. **Type-only imports** — often grouped separately with `import type` syntax

**Path Aliases:**
- `@/*` → `apps/web-vite/app/*` (web app source root)
- `@khanect/ui` → `packages/ui/src/index.ts`
- `@khanect/ui/*` → `packages/ui/src/*`
- `@khanect/data-layer` → `packages/data-layer/src/index.ts`
- `@khanect/data-layer/*` → `packages/data-layer/src/*`
- Mobile apps alias `react-native` → `react-native-web` in Vitest config for testing

## Error Handling

**Patterns:**
- **SafeMessage Pattern:** All errors exposed to clients use safe, sanitized messages. Internal error details are never leaked.
  - Go: `AuthError` struct with `Err` (internal), `StatusCode`, `SafeMessage`, `CorrelationID` (`services/backend/auth/errors.go`)
  - TS: `throw new Error("Failed to load patient")` — generic safe messages
- **Typed Errors:** Go uses sentinel errors (`ErrMissingToken`, `ErrExpiredToken`) and custom error structs.
- **Audit Fail-Safe:** Audit logging failures are caught and silently logged — they MUST NOT change the operation outcome (`apps/web-vite/app/lib/server-fns/middleware/audit.ts`).
- **Correlation IDs:** Every request carries a correlation ID for tracing across services.

## Logging

**Framework:**
- **Go:** `encore.dev/rlog` — structured logging with key-value pairs.
  ```go
  rlog.Warn("Invalid refresh token attempt", "error", err.Error())
  ```
- **TypeScript:** `console.log` with namespaced prefixes for debugging middleware.
  ```ts
  console.log("[jwt-interceptor] Running...");
  console.log("[e2e:setup] Creating test user...");
  ```

**Patterns:**
- Log security events (failed auth, token replay) at `Warn` level.
- Use namespaced prefixes for client-side debug output.
- Never log secrets, tokens, or PII.

## Comments

**When to Comment:**
- Every exported function/type in Go has a package-level or function-level comment.
- Complex middleware and security-critical code has detailed JSDoc explaining *why* it exists.
- Section dividers (`// ---------------------------------------------------------------------------`) used in long files to separate mocks, fixtures, and test suites.

**JSDoc/TSDoc:**
- JSDoc blocks for middleware explaining usage and ordering requirements.
  ```ts
  /**
   * Client-side middleware that injects the Supabase JWT token into server function requests.
   * This solves the cross-origin cookie issue by explicitly passing the JWT via Authorization header.
   * Usage: Add as the FIRST middleware in your server function chain.
   */
  ```
- Go package comments at the top of each file: `// Package auth provides authentication services...`

## Function Design

**Size:** Functions are small and single-purpose. Server functions delegate to data-layer helpers.

**Parameters:**
- Prefer object destructuring for React component props.
- Go methods take `ctx context.Context` as the first parameter.
- Middleware chains pass context objects with typed properties.

**Return Values:**
- Go: `(result, error)` tuple pattern — always check `err != nil` before using result.
- TS async: Return typed promises; use `Promise<void>` for fire-and-forget side effects.

## Module Design

**Exports:**
- Prefer named exports for components and utilities.
- Package index files use barrel exports.
  ```ts
  // packages/ui/src/index.ts
  export { cn } from "./lib/utils";
  export * from "./components/button";
  export * from "./hooks/use-mobile";
  ```

**Barrel Files:**
- Heavily used in `packages/ui/src/index.ts`, `packages/data-layer/src/contracts/index.ts`, and `packages/data-layer/src/index.ts`.
- Sub-path exports also configured in `package.json` for tree-shaking granularity:
  ```json
  "exports": {
    ".": "./src/index.ts",
    "./components/*": "./src/components/*.tsx",
    "./lib/*": "./src/lib/*.ts",
    "./hooks/*": "./src/hooks/*.ts"
  }
  ```

**Schema Contracts:**
- Data-layer uses Valibot for runtime validation.
  ```ts
  import * as v from "valibot";
  export const InsuranceClaimSchema = v.object({
    id: v.pipe(v.string(), v.uuid()),
    status: ClaimStatusSchema,
    claim_amount: v.number(),
  });
  export type InsuranceClaim = v.InferOutput<typeof InsuranceClaimSchema>;
  ```

---

*Convention analysis: 2026-04-22*
