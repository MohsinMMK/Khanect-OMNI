# Testing and Verification

**Analysis Date:** 2026-03-03
**Post:** Priorities 1-7 completed (OpenFGA authorization coverage added)

## Test Layers

### 1. Web TypeScript (Vitest)

- **Config:** Root `vitest.config.ts` + `apps/web/vitest.config.ts`
- **Environment:** jsdom (web components), node (packages)
- **Libraries:** `@testing-library/react`, `@testing-library/jest-dom`
- **Test files:**
  - `src/__tests__/lib/auth/token-manager.test.ts` — token refresh/storage
  - `src/lib/auth/openfga.test.ts` — OpenFGA mode behavior + contextual tuple mapping
  - `src/lib/abdm/fhir-mapper.test.ts` — FHIR resource mapping
  - `src/lib/mobile/rate-limit.test.ts` — mobile rate limiting (ioredis mock)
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
  - `src/lib/sync/__tests__/worker.replay.test.ts` — offline replay network-flap coverage
- **Setup:** `src/lib/__tests__/setup.ts` (Vitest globals)

### 4. Mobile Patient (Vitest)

- **Test files:**
  - `src/lib/sync/__tests__/worker.replay.test.ts` — offline replay network-flap coverage

### 5. Backend Go (stdlib `testing`)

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
  - `security/redis_client_test.go` — Redis TCP client (unit + integration)
  - `test/integration/auth/auth_flow_test.go` — full auth flow
  - `jobs/` — **no test files yet** (compiles, needs tests)

### 6. AI Python (pytest)

- **Config:** `services/ai/pytest.ini`
- **Mode:** `asyncio_mode = auto`
- **Coverage:** `app`, `tools`, `agents`, `models`, `runtime`, `knowledge`, `mcp_servers`, `integrations`
- **Markers:** `unit`, `integration`, `slow`, `auth`, `safety`
- **Test count:** 116 tests passing
- **Test files:**
  - `tests/test_auth.py` — JWT verification
  - `tests/test_booking.py` — booking agent
  - `tests/test_safety.py` — safety guardrails
  - `tests/test_triage.py` — triage agent

## CI/CD Integration

### GitHub Actions Workflows

| Workflow | Trigger | What it runs |
|---|---|---|
| `ci.yaml` | PR + push to main | TS matrix (lint/typecheck/test/build), Go matrix (build/vet/test), Python (pytest) |
| `deploy-staging.yaml` | Push to main (after CI) | Docker build + push to DOCR, K8s apply staging overlay |
| `deploy-production.yaml` | Manual (`workflow_dispatch`) | Verify images, re-tag, K8s apply production overlay |

### Nx Test Targets

Each project has a `test` target in its `project.json`:

| Project | Test command |
|---|---|
| `web` | `pnpm --dir apps/web run test:run` |
| `mobile-staff` | `pnpm --dir apps/mobile-staff run test:run` |
| `mobile-patient` | `pnpm --dir apps/mobile-patient run typecheck` (limited tests) |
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

## Completion Standard

A batch is considered complete only when:
1. Relevant targets pass locally
2. Strict full gate passes
3. Status docs (`CLAUDE.md`, `FIXES_NEEDED.md`, plan notes) are updated
