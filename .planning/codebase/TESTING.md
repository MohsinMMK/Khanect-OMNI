# Testing Patterns

**Analysis Date:** 2026-04-16

## Test Framework

**Runner:**
- Vitest 4.1.3 across all TypeScript surfaces.
- Config: root `vitest.config.ts`, per-app configs in `apps/*/vitest.config.*`, per-package configs in `packages/*/vitest.config.ts`.

**Assertion Library:**
- Vitest built-in assertions (`expect`) plus `@testing-library/jest-dom` matchers in web-vite.

**Run Commands:**
```bash
# Root — all TS tests
pnpm test:run                 # Run all tests once
pnpm test:coverage            # Run with coverage

# Web-vite only
pnpm --filter @khanect/web-vite run test:run
# or from apps/web-vite/
pnpm exec vp test --configLoader native --run --config vitest.config.mjs

# Mobile packages
pnpm --filter @khanect/mobile-patient run test:run
pnpm --filter @khanect/mobile-staff run test:run

# Backend Go
cd services/backend && go test ./...
```

## Test File Organization

**Location:**
- Co-located with source files: `src/lib/auth/token.test.ts`
- Or grouped in `__tests__` directories: `src/lib/sync/__tests__/worker.test.ts`

**Naming:**
- `*.test.ts` for logic/utilities
- `*.test.tsx` for React components
- Go: `*_test.go` co-located with source

**Structure:**
```
apps/web-vite/src/
  lib/server-fns/schedule.test.ts
  lib/auth/browser-session.test.ts
  components/forms/__tests__/form-hook.test.ts
  test/
    setup.ts
    mocks/
      server.ts
      handlers.ts

apps/mobile-staff/src/
  lib/auth/token.test.ts
  lib/sync/__tests__/worker.test.ts
  stores/authStore.test.ts

tests/
  setup.ts              # Root global setup + factories
  frontend-audit-scripts.test.ts
```

## Test Environments

**Web-vite (`apps/web-vite/vitest.config.mjs`):**
- Environment: `happy-dom`
- Pool: `threads`, `maxWorkers: 4`
- Setup: `src/test/setup.ts`
- Includes MSW server for API mocking.

**Mobile (`apps/mobile-patient/vitest.config.ts`, `apps/mobile-staff/vitest.config.ts`):**
- Environment: `node`
- Alias: `react-native` → `react-native-web`
- Setup: `src/lib/__tests__/setup.ts`

**Packages (`packages/shared/vitest.config.ts`, `packages/data-layer/vitest.config.ts`):**
- Environment: `node`
- Globals enabled.

**Root (`vitest.config.ts`):**
- Environment: `jsdom`
- Includes: `packages/**/*.test.ts`, `apps/**/*.test.ts`, `tests/**/*.test.ts`
- Setup: `tests/setup.ts`

## Test Structure

**Suite Organization:**
```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";

describe("fetchTenantScheduleWindow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when tenantId is missing", async () => {
    await expect(
      fetchTenantScheduleWindow({ tenantId: "", ... })
    ).rejects.toThrow();
  });

  it("returns schedule events scoped to the given tenantId", async () => {
    // arrange + act + assert
  });
});
```

**Patterns:**
- Use `beforeEach(() => { vi.clearAllMocks(); })` in nearly every suite.
- Use `vi.mock()` at the top of the file, before imports of mocked modules.
- Prefer `it("does X when Y", ...)` over vague descriptions.

## Mocking

**Framework:** Vitest `vi` API (`vi.fn`, `vi.mock`, `vi.hoisted`).

**Patterns:**
```typescript
// Module-level mock with hoisted state
const clearTokensBaseMock = vi.hoisted(() => vi.fn());
vi.mock('./token-storage', () => ({
  clearTokens: clearTokensBaseMock,
  getAccessToken: vi.fn(),
}));

// Function mock chains for Supabase query builders
function makeChain(result: { data: unknown; error: Error | null }) {
  return {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue(result),
  };
}
```

**What to Mock:**
- External SDKs: `expo-secure-store`, Supabase clients, `react-native` modules.
- Data-layer dependencies in server-function tests (`createRequestSupabaseServerClient`).
- Network requests via MSW in web-vite component tests.

**What NOT to Mock:**
- Pure utility functions under test (test the real implementation).
- Valibot schemas (parse real inputs through schemas).

## MSW (Mock Service Worker)

**Setup:**
- MSW server defined in `apps/web-vite/src/test/mocks/server.ts`.
- Default handlers in `apps/web-vite/src/test/mocks/handlers.ts`.
- Integrated in `apps/web-vite/src/test/setup.ts`:
  ```ts
  beforeAll(() => server.listen({ onUnhandledRequest: "warn" }));
  afterEach(() => { cleanup(); server.resetHandlers(); vi.unstubAllGlobals(); });
  afterAll(() => server.close());
  ```

**Per-test override:**
```ts
import { server } from '@/test/mocks/server';
import { http, HttpResponse } from 'msw';

it('handles error state', () => {
  server.use(
    http.get('/api/patients', () => new HttpResponse(null, { status: 500 }))
  );
  // ...test code
});
```

## Fixtures and Factories

**Test Data:**
- Factory functions live in root `tests/setup.ts`:
  ```ts
  export function createMockTenant(overrides = {}) {
    return {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Test Hospital',
      slug: 'test-hospital',
      ...overrides,
    };
  }
  ```
- Similar factories: `createMockUser()`, `createMockPatient()`, `createMockSession()`.

**Usage:**
```ts
import { createMockPatient } from "../../../../tests/setup";
const patient = createMockPatient({ first_name: "Special" });
```

## Coverage

**Requirements:**
- No enforced global coverage target.
- Configured in each Vitest config with v8 provider.

**View Coverage:**
```bash
pnpm test:coverage           # HTML + JSON + text reports
```

**Exclusions:**
- `src/test/**`, `**/*.config.*`, `**/types/**`, `**/*.d.ts`, `src/routeTree.gen.ts`

## Test Types

**Unit Tests:**
- Scope: Pure functions, hooks, stores, auth logic, data-layer transformers.
- Location: Co-located with source.
- Example: `apps/web-vite/src/lib/auth/browser-session.test.ts`

**Integration Tests:**
- Scope: Server functions + data layer with mocked Supabase clients.
- Location: `apps/web-vite/src/lib/server-fns/*.test.ts`
- Pattern: Mock `createRequestSupabaseServerClient`, verify query builder chains and tenant scoping.

**Component Tests:**
- Scope: React component contract tests (export shapes, conditional renders) in `node`/`happy-dom`.
- Example: `apps/web-vite/src/components/forms/__tests__/form-hook.test.ts`
- Full render integration belongs in e2e or browser tests.

**E2E Tests:**
- Playwright dependency present (`playwright`, `@playwright/test`).
- No committed spec suite in the repo currently.
- Axe-core accessibility integration available (`@axe-core/playwright`).

**Go Tests:**
- Standard `testing` package.
- Assertion style: direct `if` + `t.Fatalf` or `github.com/stretchr/testify`.
- Co-located as `*_test.go`.
- Example: `services/backend/agent/api_test.go`

## Common Patterns

**Async Testing:**
```ts
await expect(fetchTenantPatientById({ tenantId: "", id })).rejects.toThrow("tenantId is required");
await expect(getBrowserTenantSession()).resolves.toBeNull();
```

**Error Testing:**
```ts
it("throws when tenantId is missing", async () => {
  await expect(fn({ tenantId: "" })).rejects.toThrow();
});
```

**Go Test Pattern:**
```go
func TestBuildTenantResponse(t *testing.T) {
  identity := &Identity{ TenantID: "...", Role: "provider" }
  response := buildTenantResponse(identity)
  if response.Role != "provider" {
    t.Fatalf("Role = %q, want provider", response.Role)
  }
}
```

## Test Utilities

**Web-vite test utilities:**
- `apps/web-vite/src/test/mocks/server.ts` — MSW server instance
- `apps/web-vite/src/test/mocks/handlers.ts` — default handlers
- `apps/web-vite/src/test/setup.ts` — global setup/cleanup

**Root test utilities:**
- `tests/setup.ts` — global factories, `mockFetch`, `mockErrorFetch`, `withTimeout`

**Mobile test utilities:**
- `apps/mobile-patient/src/lib/__tests__/setup.ts` — simple `vi.clearAllMocks()` afterEach
- `apps/mobile-staff/src/lib/__tests__/setup.ts` — same pattern

---

*Testing analysis: 2026-04-16*
