# Testing Strategy

**Analysis Date:** 2026-04-30

## Overview

The project uses a unified Vitest runner (via `vite-plus`) for all TypeScript packages, Playwright for web E2E, and Encore.go's test runner for the backend. Tests are co-located with source code. CI runs web-vite unit tests across 4 shards and backend tests via `encore test`.

## Test Types

| Type | Framework | Location | Count | Command |
|---|---|---|---|---|
| Web unit / component | Vitest (`vite-plus/test`) | `apps/web-vite/app/**/*.test.ts(x)` | 82 files, ~379 tests | `cd apps/web-vite && pnpm test:run` |
| Web E2E | Playwright (`@playwright/test`) | `apps/web-vite/e2e/**/*.spec.ts` | 12 spec files | `cd apps/web-vite && pnpm test:e2e` |
| Mobile patient unit | Vitest (`vitest`) | `apps/mobile-patient/src/**/*.test.ts(x)` | 8 files | `pnpm --filter mobile-patient test` |
| Mobile staff unit | Vitest (`vitest`) | `apps/mobile-staff/src/**/*.test.ts(x)` | 10 files | `pnpm --filter mobile-staff test` |
| Package unit | Vitest (`vite-plus/test`) | `packages/**/*.test.ts(x)` | 15 files | `pnpm nx run-many -t test --all --exclude=backend,web-vite` |
| Root / integration | Vitest (`vite-plus/test`) | `tests/**/*.test.ts(x)` | 6 files, 57 tests | `pnpm test:run` |
| Backend unit / integration | Encore.go (`testing`) | `services/backend/**/*_test.go` | 72 files across 21 packages | `./scripts/test-backend.sh` or `encore test ./...` |

## Test Structure

| Project | Test Directory | Naming Pattern |
|---|---|---|
| web-vite | Co-located with source; some `__tests__/` subdirs | `*.test.ts`, `*.test.tsx` |
| mobile-patient | Co-located with source; some `__tests__/` subdirs | `*.test.ts`, `*.test.tsx` |
| mobile-staff | Co-located with source; some `__tests__/` subdirs | `*.test.ts`, `*.test.tsx` |
| packages | Co-located with source; some `__tests__/` subdirs | `*.test.ts`, `*.test.tsx` |
| backend (Go) | Same package directory as source | `*_test.go` |
| E2E | `apps/web-vite/e2e/` | `*.spec.ts` |

## Key Test Files

| File | What It Tests | Type |
|---|---|---|
| `apps/web-vite/app/test/setup.ts` | MSW server, happy-dom SVG warning suppression, global cleanup | Setup |
| `apps/web-vite/playwright.config.ts` | E2E config: Chromium, retries, global setup/teardown | Config |
| `apps/web-vite/e2e/global-setup.ts` | Seeds test user via Supabase admin API; skips gracefully if env missing | E2E setup |
| `tests/setup.ts` | Shared fixtures: `createMockTenant`, `createMockUser`, `createMockPatient`, `mockFetch` | Fixture |
| `apps/mobile-patient/src/lib/__tests__/setup.ts` | Mobile patient global mocks and cleanup | Setup |
| `apps/mobile-staff/src/lib/__tests__/setup.ts` | Mobile staff global mocks, env vars, fetch mock | Setup |
| `services/backend/test/integration/auth/auth_flow_test.go` | Backend auth integration flows | Integration |
| `apps/web-vite/app/components/claims/ClaimsTable.test.tsx` | Component rendering, user events, loading states | Component |
| `apps/web-vite/app/lib/server-fns/middleware/jwt-interceptor.test.ts` | Pure function unit tests | Unit |
| `services/backend/auth/service_test.go` | Token service, refresh, replay, revocation | Unit |
| `services/backend/appointments/service_test.go` | CRUD, validation, state machine, tenant isolation | Unit / Integration |
| `tests/integration/auth.test.ts` | JWT security adversarial tests (structure, expiry, tampering) | Integration |
| `tests/integration/api-contracts.test.ts` | Zod vs Valibot schema parity | Integration |

## Test Configuration

| Config File | Purpose | Applies To |
|---|---|---|
| `apps/web-vite/vite.config.ts` | Vitest embedded config: `happy-dom`, globals, 15s timeout, 4-shard support, v8 coverage | web-vite unit |
| `apps/web-vite/playwright.config.ts` | E2E: Chromium, 2 retries in CI, 1 worker CI, HTML reporter, global setup/teardown | web-vite E2E |
| `apps/mobile-patient/vitest.config.ts` | `node` env, `react-native` aliased to `react-native-web` | mobile-patient |
| `apps/mobile-staff/vitest.config.ts` | `node` env, `react-native` aliased to `react-native-web` | mobile-staff |
| `services/backend/go.mod` | Go 1.26, Encore.dev framework | backend |

## CI/CD Testing

| Stage | Command | Trigger |
|---|---|---|
| TypeScript lint | `pnpm exec nx run-many -t lint --all --exclude=backend --parallel=2` | PR / `workflow_dispatch` |
| TypeScript typecheck | `pnpm exec nx run-many -t typecheck --all --exclude=backend --parallel=2` | PR / `workflow_dispatch` |
| Package tests | `pnpm exec nx run-many -t test --all --exclude=backend,web-vite --parallel=2` | PR / `workflow_dispatch` |
| Web-vite tests (shard 1–4) | `pnpm exec nx run @khanect/web-vite test:run` with `VITEST_SHARD` / `VITEST_SHARD_TOTAL=4` | PR / `workflow_dispatch` |
| Backend compile check | `encore check --tests` | PR (backend changes) |
| Backend tests | `encore test ./...` | PR (backend changes) |
| E2E tests | `playwright test` — not currently in `ci.yaml`; run manually or via separate pipeline | Manual |

## Coverage

| Project | Coverage Tool | Current Status |
|---|---|---|
| web-vite | v8 (`text`, `json`, `html`) | Config present in `vite.config.ts`; no threshold enforced in CI [UNVERIFIED] |
| mobile-patient | — | Not configured [UNVERIFIED] |
| mobile-staff | — | Not configured [UNVERIFIED] |
| packages | — | Not configured [UNVERIFIED] |
| backend | — | Not configured [UNVERIFIED] |

## Testing Patterns

### General Patterns
| Pattern | Description | Example |
|---|---|---|
| `describe` / `it` blocks | Standard Vitest/Go test organization | All TS and Go test files |
| Component rendering | `render()` + `screen` from `@testing-library/react` | `ClaimsTable.test.tsx` |
| User events | `userEvent.setup()` then `await user.click(...)` | `ClaimsTable.test.tsx` |
| Async errors | `await expect(fn()).rejects.toThrow("...")` | `jwt-interceptor.test.ts` |
| Go table-driven | `cases := []struct{ name string; ... }` + `t.Run(tc.name, ...)` | `appointments/service_test.go` |
| Go error type check | `if e, ok := err.(*errs.Error); !ok \|\| e.Code != errs.NotFound { t.Errorf(...) }` | `appointments/service_test.go` |
| Go auth error check | `if authErr, ok := err.(*AuthError); !ok { t.Fatalf(...) }` | `auth/service_test.go` |
| Mocking (module) | `vi.mock("../supabase/request.server", () => ({ ... }))` | Web unit tests |
| Mocking (function) | `const onViewClaim = vi.fn()` | `ClaimsTable.test.tsx` |
| Mocking (API) | MSW handlers in `apps/web-vite/app/test/mocks/server.ts` | Global setup |
| Fixtures | `createMockTenant()`, `createMockUser()`, `createMockPatient()` in `tests/setup.ts` | Root tests |
| Global setup/teardown | `beforeAll(() => server.listen())`, `afterEach(() => { cleanup(); server.resetHandlers(); vi.unstubAllGlobals(); })`, `afterAll(() => server.close())` | `apps/web-vite/app/test/setup.ts` |
| E2E auth seeding | `global-setup.ts` creates Supabase user and profile; `global-teardown.ts` cleans up | `apps/web-vite/e2e/global-setup.ts` |
| Mobile mocks | `global.fetch = vi.fn()`; env vars injected in setup | `apps/mobile-staff/src/lib/__tests__/setup.ts` |

### Sidebar Component Mocking
| Pattern | Description | Example |
|---|---|---|
| Mock sidebar config | Provide minimal `items` array with flat and dropdown groups | Unit tests for shell components |
| Mock `useSidebar()` | Return collapsed/expanded state and mock toggle | `vi.mock("@/components/ui/sidebar", ...)` |
| Mock router context | Wrap with `MemoryRouter` or TanStack Router test utils | Sidebar link activation tests |

### shadcn/ui Component Mocking
| Pattern | Description | Example |
|---|---|---|
| Mock barrel import | `vi.mock("@khanect/ui", async () => ({ ... }))` with forwarded real implementations | Heavy component tests |
| Mock sub-path import | `vi.mock("@khanect/ui/components/dialog", () => ({ Dialog: ... }))` | Targeted mock of specific component |
| Mock hooks | `vi.mock("@khanect/ui/hooks/use-mobile", () => ({ useIsMobile: () => false }))` | Responsive layout tests |
| Partial mock | `vi.mock("@khanect/ui", async (importOriginal) => ({ ...(await importOriginal()), Button: vi.fn() }))` | Override single export |

## Known Testing Issues

| Issue | Severity | Notes |
|---|---|---|
| Import inconsistency: mobile uses `vitest`, web uses `vite-plus/test` | Low | Mobile packages (`mobile-patient`, `mobile-staff`) import `describe`/`it`/`vi` from `vitest`; all other TS packages import from `vite-plus/test`. Both runners work, but it introduces a minor inconsistency. |
| E2E not in CI `ci.yaml` | Medium | Playwright E2E specs exist (12 files) but `ci.yaml` does not currently include a Playwright job. May be run via a separate workflow or manually. |
| Backend tests require Docker | Low | `encore test` spins up PostgreSQL test databases automatically; Docker daemon must be available. CI job verifies Docker availability before running. |
| E2E depends on `.env.local` | Low | `global-setup.ts` warns and skips seeding if Supabase credentials are missing, allowing tests to run but authenticated flows may be skipped. |
| Coverage thresholds not enforced | Low | Coverage reporters are configured for web-vite, but no explicit pass/fail threshold is defined in CI. [UNVERIFIED] |

---

*Testing analysis: 2026-04-30*
