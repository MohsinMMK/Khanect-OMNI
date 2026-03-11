# Testing and Verification

**Analysis Date:** 2026-03-11

## Test Layers

### 1. Web TypeScript (Vitest)

- **Config:** Root `vitest.config.ts` + `apps/web/vitest.config.ts`
- **Environment:** jsdom (web components), node (packages)
- **Libraries:** `@testing-library/react`, `@testing-library/jest-dom`
- **Current verified run (2026-03-11):** `39` test files, `218` tests

### 2. Web E2E (Playwright)

- **Config:** `apps/web/playwright.config.ts`
- **Browsers:** Chromium, Firefox, WebKit
- **Mobile viewports:** Pixel 5, iPhone 12
- **Test files:**
  - `e2e/auth.spec.ts` - Authentication flows
  - `e2e/navigation.spec.ts` - Routing and navigation
  - `e2e/critical-paths.spec.ts` - Health checks and API tests
- **Run:** `pnpm exec playwright test` (requires `pnpm exec playwright install`)

Representative suites:

- `src/__tests__/lib/auth/token-manager.test.ts`
- `src/app/(provider)/provider/page.test.tsx`
- `src/components/ui/color-migration-scope.test.ts`
- `src/components/ui/responsive-chart-container.test.tsx`
- `src/features/dashboard/components/DashboardPageClient.test.tsx`
- `src/features/dashboard/components/RightSidebar.test.tsx`
- `src/features/dashboard/components/StatsBentoCards.test.tsx`
- `src/features/dashboard/components/VisitDetails.test.tsx`
- `src/features/dashboard/components/ClinicalWorklistPanel.test.tsx`
- `src/features/dashboard/hooks/useDashboardControlTowerData.test.ts`
- `src/features/settings/hooks/useColorTheme.test.ts`
- `src/features/statistics/components/StatisticsActiveTab.test.tsx`
- `src/features/statistics/components/StatisticsControls.test.tsx`
- `src/features/statistics/lib/statistics-route-state.test.ts`
- `src/features/fulfillment/lib/board-adapter.test.ts`
- `src/features/fulfillment/lib/board-domain.test.ts`
- `src/lib/abdm/fhir-mapper.test.ts`
- `src/lib/auth/openfga.test.ts`
- `src/lib/auth/token.test.ts`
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

- `src/test/icon-migration.test.ts` guards against reintroducing direct `lucide-react` usage in app code.
- `src/components/ui/color-migration-scope.test.ts` guards the semantic token migration surface.
- Dashboard date and theme migration coverage now lives in dedicated dashboard/settings tests.

### 3. Shared Package (Vitest)

- **Config:** `packages/shared/vitest.config.ts`
- **Test files:**
  - `src/validators/example.test.ts`
  - `src/load-web-env.test.ts`
  - `src/run-web-command-env.test.ts`
  - `src/release-readiness.test.ts`

### 4. Mobile Staff (Vitest)

- `src/lib/__tests__/token-storage.test.ts`
- `src/lib/sync/__tests__/worker.test.ts`
- `src/lib/sync/__tests__/worker.replay.test.ts`
- `src/lib/sync/__tests__/reconciliationTelemetry.command.test.ts`

### 5. Mobile Patient (Vitest)

- `src/lib/sync/__tests__/worker.replay.test.ts`
- `src/lib/sync/reconciliationTelemetry.command.test.ts`

### 6. Backend Go (stdlib `testing`)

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

### 7. Agent Service (Go)

- **Location:** `services/backend/agent/`
- **Coverage:** API compatibility, query runtime routing, booking confirmations, safety, tools, Retell webhook flow, queued notifications, triage, types
- **Test files (14):** `api_test.go`, `booking_test.go`, `booking_confirmation_service_test.go`, `confirmation_test.go`, `genkit_test.go`, `notification_queue_test.go`, `notification_test.go`, `query_api_test.go`, `query_test.go`, `retell_test.go`, `safety_test.go`, `tools_test.go`, `triage_test.go`, `types_test.go`

## CI/CD Integration

### GitHub Actions Workflows

| Workflow | Trigger | What it runs |
| --- | --- | --- |
| `ci.yaml` | PR + push to `main`/`master` + `workflow_call` | TS matrix (`lint`, `typecheck`, `test`, `build`) plus Encore checks |
| `deploy-staging.yaml` | Push to `main`/`master` | Reuses `ci.yaml` as `ci-gate`, then conditionally builds/pushes and deploys staging |
| `deploy-production.yaml` | Manual (`workflow_dispatch`) | Backend image verification/re-tag + production rollout |

Observed workflow behavior on 2026-03-10:

- Direct `CI` runs on `master` can be cancelled by workflow concurrency (`ci-${github.ref}`) when a newer push or a workflow caller supersedes them.
- `Deploy Staging` is the more reliable gate signal for `master` pushes because it runs the reusable `ci.yaml` checks under `CI gate / ...` jobs.
- Staging deploy steps are skipped when `DIGITALOCEAN_ACCESS_TOKEN` or `DOKS_CLUSTER_ID` is absent.

### Nx and Local Verification Targets

| Project | Verification command |
| --- | --- |
| `web` | `pnpm --filter @khanect/web run lint` |
| `web` | `pnpm --filter @khanect/web exec next typegen; pnpm --filter @khanect/web run typecheck` |
| `web` | `pnpm --filter @khanect/web exec vitest run` |
| `web` | `pnpm --filter @khanect/web run build` |
| `mobile-staff` | `pnpm --dir apps/mobile-staff run test:run` |
| `mobile-patient` | `pnpm --dir apps/mobile-patient run test:run` |
| `api-client` | `pnpm --dir packages/api-client run typecheck` + `pnpm --dir packages/api-client run build` |
| `shared` | `vitest run` |
| `backend` | `go test ./...` via `scripts/run-go-command.mjs` |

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
| `scripts/run-web-command.mjs` | Runs Next.js commands reliably, preferring the local Next CLI and falling back to package-manager execution |
| `scripts/run-go-command.mjs` | Resolves Go command for backend targets |
| `scripts/preflight-release-readiness.mjs` | Validates repo-owned OpenFGA and mobile release prerequisites |
| `scripts/preflight-web-runtime.mjs` | Web runtime verification |

## Completion Standard

A batch is considered complete only when:
1. Relevant targets pass locally.
2. If applicable, the corresponding GitHub workflow gates pass on the pushed commit.
3. The touched deployment/config/docs state matches the actual runtime architecture.
4. Status docs (`CLAUDE.md`, `README.md`, `.planning/codebase/*`, and plan notes when applicable) are updated.
