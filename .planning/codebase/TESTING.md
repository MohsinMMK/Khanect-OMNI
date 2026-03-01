# Testing and Verification

**Analysis Date:** 2026-03-02

## Test Layers

### 1. Web TypeScript (Vitest)

- **Config:** Root `vitest.config.ts` + `apps/web/vitest.config.ts`
- **Environment:** jsdom (web components), node (packages)
- **Libraries:** `@testing-library/react`, `@testing-library/jest-dom`
- **Test files:**
  - `src/__tests__/lib/auth/token-manager.test.ts` — token refresh/storage
  - `src/lib/abdm/fhir-mapper.test.ts` — FHIR resource mapping
  - `src/lib/mobile/rate-limit.test.ts` — mobile rate limiting
  - `src/lib/schedule/mapper.test.ts` — schedule event mapping
  - `src/lib/utils.test.ts` — utility functions
  - `src/features/fulfillment/lib/board-adapter.test.ts` — fulfillment board
  - `src/features/fulfillment/lib/board-domain.test.ts` — board domain logic
  - `src/server/trpc/legacy-proxy.test.ts` — tRPC-to-legacy bridge
  - `src/test/integration/auth.test.ts` — auth integration
  - `src/test/integration/routing.test.ts` — route middleware
  - `src/test/security/phase22-security.test.ts` — security validation

### 2. Shared Package (Vitest)

- **Config:** `packages/shared/vitest.config.ts`
- **Test files:**
  - `src/validators/example.test.ts` — Zod validator tests
  - `src/load-web-env.test.ts` — web env loading
  - `src/run-web-command-env.test.ts` — command env resolution

### 3. Mobile Staff (Vitest)

- **Test files:**
  - `src/lib/__tests__/api-client.test.ts` — API client behavior
  - `src/lib/__tests__/token-storage.test.ts` — secure token storage
- **Setup:** `src/lib/__tests__/setup.ts` (Vitest globals)

### 4. Backend Go (stdlib `testing`)

- **Run:** `go test ./...` from `services/backend/`
- **Pattern:** Table-driven tests with `[]struct{}`, co-located `*_test.go` files
- **Key test suites:**
  - `auth/middleware_test.go` — auth middleware chain
  - `auth/security_test.go` — security edge cases
  - `auth/validation_test.go` — JWT validation
  - `tenant/security_test.go` — tenant isolation
  - `tenant/tenant_test.go` — tenant context
  - `rbac/rbac_test.go` — role permissions
  - `abdm/service_test.go` — ABDM integration
  - `appointments/appointment_test.go` — booking logic
  - `billing/billing_test.go` — invoice logic
  - `inventory/inventory_test.go` — stock management
  - `reports/reports_test.go` — report generation
  - `test/integration/auth/auth_flow_test.go` — full auth flow

### 5. AI Python (pytest)

- **Config:** `services/ai/pytest.ini`
- **Mode:** `asyncio_mode = auto`
- **Coverage:** `app`, `tools`, `agents`, `models`
- **Markers:** `unit`, `integration`, `slow`, `auth`, `safety`
- **Test files:**
  - `tests/test_auth.py` — JWT verification
  - `tests/test_booking.py` — booking agent
  - `tests/test_safety.py` — safety guardrails
  - `tests/test_triage.py` — triage agent

## Nx Test Targets

Each project has a `test` target in its `project.json`:

| Project | Test command |
|---|---|
| `web` | `pnpm --dir apps/web run test:run` |
| `mobile-staff` | `pnpm --dir apps/mobile-staff run test:run` |
| `mobile-patient` | `pnpm --dir apps/mobile-patient run typecheck` (no tests yet) |
| `api-client` | `echo "No tests yet"` (placeholder) |
| `shared` | `vitest run` on 3 specific test files |
| `backend` | `go test ./...` via `scripts/run-go-command.mjs` |
| `ai` | `pytest` via `scripts/run-pytest-command.mjs` (exit code 5 = success) |

## Primary Verification Command

Strict full gate:

```bash
pnpm nx run-many -t lint,typecheck,test,build --all
```

## Helper Scripts

| Script | Purpose |
|---|---|
| `scripts/run-web-command.mjs` | Resolves pnpm for web app commands |
| `scripts/run-go-command.mjs` | Resolves Go command for backend targets |
| `scripts/run-pytest-command.mjs` | Runs pytest, treats exit code 5 (no tests collected) as success |

## Current Status

- Priority 2 verification passed with strict full gate green
- Non-blocking warnings remain in lint/build outputs (tracked for cleanup)
- All Nx targets pass: lint, typecheck, test, build

## Completion Standard

A batch is considered complete only when:
1. Relevant targets pass locally
2. Strict full gate passes
3. Status docs (`CLAUDE.md`, `FIXES_NEEDED.md`, plan notes) are updated
