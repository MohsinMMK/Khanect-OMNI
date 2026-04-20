# TESTING.md — Khanect OMNI Test Patterns & Infrastructure

> **Last updated:** 2026-04-16  
> **Scope:** Web (`apps/web-vite/`), Mobile (`apps/mobile-patient/`, `apps/mobile-staff/`), Packages (`packages/*`), Backend (`services/backend/`), and Root integration/audit tests.

---

## 1. Test Frameworks

| Surface | Primary Framework | Supporting Libraries | Notes |
|---------|-------------------|----------------------|-------|
| **Web** | **Vitest via vite-plus/test** (`vp` CLI) | `@testing-library/react@^16.3.2`, `@testing-library/jest-dom@^6.9.1`, `@testing-library/user-event@^14.6.1`, `happy-dom@^20.8.9`, `msw@^2.12.14` | Component + utility + server-function tests. |
| **Web E2E** | **Playwright** (`playwright@^1.58.2`, `@playwright/test@^1.58.2`) | `@axe-core/playwright@^4.11.1` | Minimal committed suite; mostly debug specs today. |
| **Mobile (Patient & Staff)** | **Vitest** (`vitest@^4.1.3`) | None (no React Native Testing Library in active use) | Node environment with `react-native-web` alias. Component tests are lightweight function-level assertions. |
| **Packages** | **Vitest** (`vitest@^4.1.3`) | — | `packages/shared/`, `packages/data-layer/`, etc. |
| **Backend** | **Go standard testing** (`testing`) | `jwt/v5`, Encore test harness | Encore-specific integration tests run via `encore test`. |
| **Root / Audit** | **Vitest** (`vitest@^4.1.3`) | — | Cross-cutting preflight and integration tests in `tests/`. |

**Note on Jest:** Jest is **not** used as a test runner in this codebase. `@testing-library/jest-dom` is installed in `apps/web-vite/` purely for DOM matchers (e.g. `toBeInTheDocument()`), and `@types/jest` appears in `apps/mobile-staff/package.json` for type compatibility only.

---

## 2. Test Structure & Organization

### Naming Patterns
- **TypeScript / React:** `*.test.ts` and `*.test.tsx`
- **Go:** `*_test.go`
- **Playwright:** `*.spec.ts`

### Where Tests Live

| Location | Pattern | File Count (approx.) |
|----------|---------|----------------------|
| `apps/web-vite/app/**/*.test.ts` | Utility / server-fn / hook tests | 33 |
| `apps/web-vite/app/**/*.test.tsx` | Component / route tests | 29 |
| `apps/mobile-patient/src/**/*.test.{ts,tsx}` | Patient mobile unit tests | 8 |
| `apps/mobile-staff/src/**/*.test.{ts,tsx}` | Staff mobile unit tests | 10 |
| `packages/*/src/**/*.test.ts` | Shared package tests | 13 |
| `tests/**/*.test.ts` | Root integration / audit tests | 11 |
| `services/backend/**/*_test.go` | Go backend tests | 62 |

### Example Paths by Surface

**Web-Vite**
- `apps/web-vite/app/components/shell/AppShell.test.tsx`
- `apps/web-vite/app/lib/auth/browser-session.test.ts`
- `apps/web-vite/app/lib/server-fns/tenant.test.ts`
- `apps/web-vite/app/routes/__tests__/route-guards.test.ts`

**Mobile**
- `apps/mobile-patient/src/components/__tests__/patient-screen-shell.test.tsx`
- `apps/mobile-patient/src/lib/signup.test.ts`
- `apps/mobile-staff/app/lib/auth/route-guard.test.ts`
- `apps/mobile-staff/src/stores/authStore.test.ts`

**Packages**
- `packages/data-layer/src/__tests__/hooks.test.ts`
- `packages/shared/src/navigation/__tests__/routes.test.ts`

**Root / Integration**
- `tests/integration/auth-flow.test.ts`
- `tests/frontend-audit-scripts.test.ts`
- `tests/shadcn-audit-compliance-spacing.test.ts`

**Backend**
- `services/backend/agent/access_test.go`
- `services/backend/auditlog/auditlog_test.go`
- `services/backend/test/integration/auth/auth_flow_test.go`

---

## 3. Mocking Patterns

### Web-Vite
**Module mocking with `vi.mock()`**
Tests heavily use Vitest's `vi.mock()` to stub dependencies before import:

```ts
// apps/web-vite/app/lib/auth/browser-session.test.ts
vi.mock("../supabase/client", () => ({
  createSupabaseBrowserClient: () => mockCreateSupabaseBrowserClient(),
}));
```

**UI / Router mocking**
Components mock external UI primitives and TanStack Router:

```ts
// apps/web-vite/app/components/shell/AppShell.test.tsx
vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual("@tanstack/react-router");
  return {
    ...actual,
    useRouterState: () => ({ location: { pathname: "/dashboard" } }),
    Outlet: () => <div data-testid="outlet">Outlet Content</div>,
  };
});
vi.mock("@khanect/ui", () => ({ cn: (...classes) => classes.filter(Boolean).join(" ") }));
```

**MSW (Mock Service Worker)**
Network-layer mocking is set up globally for the web surface:

- Server: `apps/web-vite/app/test/mocks/server.ts`
- Handlers: `apps/web-vite/app/test/mocks/handlers.ts`
- Setup: `apps/web-vite/app/test/setup.ts`

```ts
// apps/web-vite/app/test/setup.ts
import { server } from "./mocks/server";
beforeAll(() => server.listen({ onUnhandledRequest: "warn" }));
afterEach(() => { cleanup(); server.resetHandlers(); vi.unstubAllGlobals(); });
afterAll(() => server.close());
```

**Custom render wrapper**
`apps/web-vite/app/test/utils.tsx` exports `renderWithProviders()`, which wraps components in a test-scoped `QueryClientProvider` with retries disabled:

```ts
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity, staleTime: 0, refetchOnWindowFocus: false },
    },
  });
}
```

### Mobile
**`react-native-web` alias**
Both mobile apps alias `react-native` → `react-native-web` in their Vitest configs so tests run in Node without a native emulator.

**Global fetch mock**
`apps/mobile-staff/src/lib/__tests__/setup.ts` stubs `global.fetch` and sets required `EXPO_PUBLIC_*` env vars:

```ts
global.fetch = vi.fn();
process.env.EXPO_PUBLIC_API_URL = 'http://localhost:3000/api/v1/mobile';
```

**Component tests are function-level**
Mobile component tests do not mount React Native trees. They import components and assert on the returned element:

```ts
// apps/mobile-patient/src/components/__tests__/patient-screen-shell.test.tsx
describe('PatientScreenShell', () => {
  it('returns a renderable element for patient-facing screens', () => {
    const element = PatientScreenShell({ title: 'Home', subtitle: 'Welcome back', children: null });
    expect(element).toBeTruthy();
  });
});
```

### Backend (Go)
Tests use the standard library with `httptest` and a shared fixture package:

- `services/backend/test/integration/fixtures/tokens.go` — JWT key builders and test users
- `services/backend/test/integration/auth/auth_flow_test.go` — middleware shim + table-driven tests

Example pattern:
```go
func TestAuthFlow_HappyPath(t *testing.T) {
    keys, _ := fixtures.NewTestKeys()
    builder := fixtures.NewTestTokenBuilder(keys)
    // table-driven subtests per role
}
```

---

## 4. Coverage Approach

Coverage is **configured but has no enforcement thresholds**.

| Config | Provider | Reporters | Inclusions / Exclusions |
|--------|----------|-----------|------------------------|
| `vitest.config.ts` (root) | `v8` | `text`, `json`, `html` | Includes `packages/**/*.test.ts`, `apps/**/*.test.ts`, `tests/**/*.test.ts`; excludes `node_modules`, `dist`, `.next`, `types/**` |
| `apps/web-vite/vite.config.ts` (unified test config) | `v8` | `text`, `json`, `html` | Includes `app/**/*.{ts,tsx}`; excludes `app/test/**`, `app/routeTree.gen.ts`, `**/*.test.{ts,tsx}` |

**No coverage thresholds** (lines/functions/branches/statements) are defined in any Vitest configuration. Coverage is run on-demand via:

```bash
pnpm run test:coverage   # root: vp test --run --coverage
```

---

## 5. CI/CD Test Pipeline

File: `.github/workflows/ci.yaml`

The CI job uses a **change-detection gate** to avoid running unrelated test suites:

1. **Changes job**
   - `typescript=true` if anything outside `infra/`, `.github/workflows/deploy-*`, `services/backend/`, or `.env` changed.
   - `backend=true` if `services/backend/` changed.

2. **TypeScript job** (`self-hosted` runner, Node 25)
   - Installs dependencies with `pnpm install --frozen-lockfile`
   - Builds shared packages (`@khanect/shared`, `@khanect/api-client`)
   - Runs sequentially:
     ```bash
     pnpm exec nx run-many -t lint --all --exclude=backend --parallel=2
     pnpm exec nx run-many -t typecheck --all --exclude=backend --parallel=2
     pnpm exec nx run-many -t test --all --exclude=backend --parallel=2
     pnpm exec nx run-many -t build --all --exclude=backend --parallel=2
     ```

3. **Backend job** (`ubuntu-latest`, Go 1.26)
   - Installs Encore CLI
   - Runs:
     ```bash
     encore check --tests
     encore test ./...   # skipped if ENCORE_AUTH_KEY is missing
     ```
   - Requires Docker socket availability for Encore integration tests.

---

## 6. Test Commands

### Run everything
```bash
# All TypeScript tests (root vitest)
pnpm run test:run

# All TypeScript tests with coverage
pnpm run test:coverage
```

### Web-Vite
```bash
# Watch mode
pnpm --filter @khanect/web-vite run test

# CI / single run
pnpm --filter @khanect/web-vite run test:run

# Via nx
pnpm exec nx run web-vite:test
```

### Mobile — Patient
```bash
# Watch mode
pnpm --dir apps/mobile-patient run test

# CI / single run
pnpm --dir apps/mobile-patient run test:run

# Via nx
pnpm exec nx run mobile-patient:test
```

### Mobile — Staff
```bash
# Watch mode
pnpm --dir apps/mobile-staff run test

# CI / single run
pnpm --dir apps/mobile-staff run test:run

# Via nx
pnpm exec nx run mobile-staff:test
```

### Packages
```bash
# shared
pnpm --dir packages/shared exec vp test --run
# or
pnpm exec nx run shared:test

# data-layer (narrow subset in package script)
pnpm --dir packages/data-layer run test
```

### Root / Integration / Audit
These are picked up automatically by the root `vitest.config.ts`:
```bash
pnpm run test:run
```

### Backend (Go / Encore)
```bash
cd services/backend

# Encore schema + compile check
encore check --tests

# Run all Go tests (requires Docker for integration tests)
encore test ./...

# Standard go test (bypasses Encore harness — not recommended for integration tests)
go test ./...
```

### Playwright (Web E2E)
```bash
cd apps/web-vite

# Run committed specs (minimal suite currently)
pnpm exec playwright test

# Chromium only
pnpm exec playwright test --project=chromium
```

---

## Quick Reference: Test File Counts

| Surface | Test Files | Framework |
|---------|-----------|-----------|
| Web-Vite | 62 (33 `.test.ts` + 29 `.test.tsx`) | Vitest + Playwright |
| Mobile-Patient | 8 | Vitest |
| Mobile-Staff | 10 | Vitest |
| Packages | 13 | Vitest |
| Root / Integration / Audit | 11 | Vitest |
| Backend Go | 62 `*_test.go` | Go standard + Encore |
