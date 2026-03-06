# Testing and Verification

**Analysis Date:** 2026-03-07

## Test Layers

### 1. Web TypeScript (Vitest)

- **Config:** Root `vitest.config.ts` + `apps/web/vitest.config.ts`
- **Environment:** jsdom (web components), node (packages)
- **Libraries:** `@testing-library/react`, `@testing-library/jest-dom`
- **Test files:**
  - `src/__tests__/lib/auth/token-manager.test.ts`
  - `src/features/fulfillment/lib/board-adapter.test.ts`
  - `src/features/fulfillment/lib/board-domain.test.ts`
  - `src/lib/abdm/fhir-mapper.test.ts`
  - `src/lib/auth/openfga.test.ts`
  - `src/lib/mobile/openfga-caller-context.test.ts`
  - `src/lib/mobile/rate-limit.test.ts`
  - `src/lib/schedule/authorization.test.ts`
  - `src/lib/schedule/mapper.test.ts`
  - `src/lib/utils.test.ts`
  - `src/test/icon-migration.test.ts`
  - `src/test/integration/auth.test.ts`
  - `src/test/integration/routing.test.ts`
  - `src/test/security/phase22-security.test.ts`

Focused regression coverage:

- `src/test/icon-migration.test.ts` asserts that `apps/web/src` does not import `lucide-react` directly.

### 2. Shared Package (Vitest)

- **Config:** `packages/shared/vitest.config.ts`
- **Test files:**
  - `src/validators/example.test.ts`
  - `src/load-web-env.test.ts`
  - `src/run-web-command-env.test.ts`
  - `src/release-readiness.test.ts`

### 3. Mobile Staff (Vitest)

- `src/lib/__tests__/token-storage.test.ts`
- `src/lib/sync/__tests__/worker.test.ts`
- `src/lib/sync/__tests__/worker.replay.test.ts`
- `src/lib/sync/__tests__/reconciliationTelemetry.command.test.ts`

### 4. Mobile Patient (Vitest)

- `src/lib/sync/__tests__/worker.replay.test.ts`
- `src/lib/sync/reconciliationTelemetry.command.test.ts`

### 5. Backend Go (stdlib `testing`)

- **Run:** `go test ./...` from `services/backend/`
- **Pattern:** Table-driven tests with co-located `*_test.go` files
- **Key suites:**
  - `abdm/service_test.go`
  - `appointments/appointment_test.go`
  - `auth/middleware_test.go`
  - `auth/security_test.go`
  - `auth/validation_test.go`
  - `billing/billing_test.go`
  - `inventory/inventory_test.go`
  - `jobs/repository_test.go`
  - `jobs/worker_test.go`
  - `patients/patient_test.go`
  - `rbac/rbac_test.go`
  - `reports/reports_test.go`
  - `security/redis_client_test.go`
  - `tenant/security_test.go`
  - `tenant/tenant_test.go`
  - `test/integration/auth/auth_flow_test.go`

### 6. Agent Service (Go)

- **Location:** `services/backend/agent/`
- **Coverage:** API compatibility, query runtime routing, booking confirmations, safety, tools, Retell webhook flow, queued notifications, triage, types
- **Test files:**
  - `agent/api_test.go`
  - `agent/booking_test.go`
  - `agent/booking_confirmation_service_test.go`
  - `agent/confirmation_test.go`
  - `agent/genkit_test.go`
  - `agent/notification_queue_test.go`
  - `agent/notification_test.go`
  - `agent/query_api_test.go`
  - `agent/query_test.go`
  - `agent/retell_test.go`
  - `agent/safety_test.go`
  - `agent/tools_test.go`
  - `agent/triage_test.go`
  - `agent/types_test.go`

## CI/CD Integration

### GitHub Actions Workflows

| Workflow | Trigger | What it runs |
| --- | --- | --- |
| `ci.yaml` | PR + push to main | TS matrix (lint/typecheck/test/build), Go matrix (vet/test) |
| `deploy-staging.yaml` | Push to main | Backend image build/push + staging K8s apply |
| `deploy-production.yaml` | Manual (`workflow_dispatch`) | Backend image verification/re-tag + production K8s apply |

### Nx Test Targets

| Project | Test command |
| --- | --- |
| `web` | `pnpm --dir apps/web run test:run` |
| `mobile-staff` | `pnpm --dir apps/mobile-staff run test:run` |
| `mobile-patient` | `pnpm --dir apps/mobile-patient run test:run` |
| `api-client` | `pnpm --dir packages/api-client run typecheck` + `pnpm --dir packages/api-client run build` |
| `shared` | `vitest run` |
| `backend` | `go test ./...` via `scripts/run-go-command.mjs` |

Targeted web migration checks:

- `pnpm --dir apps/web exec vitest run src/test/icon-migration.test.ts`
- `pnpm --dir apps/web run typecheck`

## Primary Verification Command

```bash
pnpm nx run-many -t lint,typecheck,test,build --all
```

## Release Readiness Verification

```bash
pnpm run preflight:release
pnpm run preflight:release:strict
```

Use `preflight:release` for an operator-readable report and `preflight:release:strict` when blocked OpenFGA or mobile submission prerequisites should fail the shell.

## Helper Scripts

| Script | Purpose |
| --- | --- |
| `scripts/run-web-command.mjs` | Resolves pnpm for web app commands |
| `scripts/run-go-command.mjs` | Resolves Go command for backend targets |
| `scripts/preflight-release-readiness.mjs` | Validates repo-owned OpenFGA and mobile release prerequisites |
| `scripts/preflight-web-runtime.mjs` | Web runtime verification |

## Completion Standard

A batch is considered complete only when:
1. Relevant targets pass locally.
2. The touched deployment/config/docs state matches the actual runtime architecture.
3. Status docs (`CLAUDE.md`, `README.md`, plan notes when applicable) are updated.
