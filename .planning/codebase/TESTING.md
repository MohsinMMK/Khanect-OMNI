# Testing Patterns

**Analysis Date:** 2026-04-22

## Test Framework

**Runner:**
- **Vitest** (bundled via `vite-plus` / `@voidzero-dev/vite-plus-test`) — unified across all TypeScript packages.
- **Config:**
  - Web: `apps/web-vite/vite.config.ts` (test config embedded; no separate `vitest.config.*`)
  - Mobile patient: `apps/mobile-patient/vitest.config.ts`
  - Mobile staff: `apps/mobile-staff/vitest.config.ts`
- **E2E:** Playwright (`apps/web-vite/playwright.config.ts`)
- **Backend:** Encore.go test runner (`encore test`) — required because plain `go test` fails on Encore apps due to `sqldb.NewDatabase` runtime dependency.

**Assertion Library:**
- Vitest built-in assertions (`expect`, `toBe`, `toEqual`, etc.)
- `@testing-library/jest-dom` for DOM matchers (`toBeInTheDocument()`, `toBeVisible()`)
- Go: Standard `testing` package with `t.Errorf`, `t.Fatalf`

**Run Commands:**
```bash
# All TypeScript tests (root)
pnpm test:run              # vp test --run
pnpm test:coverage         # vp test --run --coverage
pnpm test:changed          # vp test --run --changed

# Web-vite specifically
cd apps/web-vite && pnpm test:run        # shard-aware via VITEST_SHARD
cd apps/web-vite && pnpm test:e2e        # Playwright

# Backend (MUST use encore, not go test)
./scripts/test-backend.sh                # wrapper for encore test
encore test ./...                        # from services/backend/
encore check --tests                     # schema + compile check

# Full monorepo verification
pnpm nx run-many -t lint,typecheck,test,build --all
```

## Test File Organization

**Location:**
- **Co-located** with source code — `*.test.ts` / `*.test.tsx` sits next to the implementation file.
- Go: `*_test.go` in the same package directory.
- Some web tests grouped in `__tests__/` subdirectories (e.g. `app/routes/__tests__/`, `app/lib/auth/__tests__/`).

**Naming:**
- TypeScript: `ComponentName.test.tsx`, `utility.test.ts`, `feature-routes.test.ts`
- Go: `package_test.go` or `feature_test.go` — e.g. `service_test.go`, `patient_test.go`, `security_test.go`

**Structure:**
```
apps/web-vite/app/
  components/
    claims/
      ClaimsTable.tsx
      ClaimsTable.test.tsx
  lib/
    server-fns/
      middleware/
        jwt-interceptor.ts
        jwt-interceptor.test.ts
    auth/
      __tests__/
        cache.test.ts
e2e/
  auth/
    login-flow.spec.ts
  patient/
    patient-registration.spec.ts
services/backend/
  auth/
    service.go
    service_test.go
packages/data-layer/src/
  contracts/
    __tests__/
      mutation-contracts.test.ts
```

## Test Structure

**Suite Organization (TypeScript):**
```typescript
import { describe, expect, it, vi, beforeEach } from "vite-plus/test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

describe("ClaimsTable", () => {
  it("renders claim rows with formatted data", () => {
    render(<ClaimsTable claims={mockClaims} />);
    expect(screen.getByText("CLM-2026-0001")).toBeInTheDocument();
  });

  it("calls onViewClaim when view button is clicked", async () => {
    const user = userEvent.setup();
    const onViewClaim = vi.fn();
    render(<ClaimsTable claims={mockClaims} onViewClaim={onViewClaim} />);
    await user.click(screen.getAllByRole("button", { name: "View claim" })[0]);
    expect(onViewClaim).toHaveBeenCalledWith(mockClaims[0]);
  });
});
```

**Suite Organization (Go):**
```go
func TestTokenService_RefreshToken_Success(t *testing.T) {
    svc := setupTestTokenService()
    ctx := context.Background()

    token, err := svc.CreateTestRefreshToken("user-1", "tenant-1", "admin", time.Now().Add(24*time.Hour))
    if err != nil {
        t.Fatalf("setup error: %v", err)
    }

    resp, err := svc.RefreshToken(ctx, &RefreshRequest{RefreshToken: token})
    if err != nil {
        t.Fatalf("RefreshToken() error = %v", err)
    }
    if resp.AccessToken == "" {
        t.Error("AccessToken is empty")
    }
}
```

**Patterns:**
- **Setup:** `beforeAll` / `beforeEach` for MSW server start and mock reset.
- **Teardown:** `afterEach` calls `cleanup()`, `server.resetHandlers()`, `vi.unstubAllGlobals()`.
- **Go table-driven tests:** Extensively used with `[]struct{name string; ...}` and `t.Run(tt.name, func(t *testing.T){...})`.

## Mocking

**Framework:**
- **TypeScript:** Vitest built-in mocking (`vi.fn()`, `vi.mock()`)
- **API Mocking:** MSW (Mock Service Worker) — `apps/web-vite/app/test/mocks/server.ts`
- **Go:** Manual stubs and test doubles (in-memory maps, shim structs)

**Patterns:**
```typescript
// Module-level mock (must be declared before imports)
vi.mock("../supabase/request.server", () => ({
  createRequestSupabaseServerClient: vi.fn(),
}));

// Function mock
const onViewClaim = vi.fn();
render(<ClaimsTable claims={mockClaims} onViewClaim={onViewClaim} />);
expect(onViewClaim).toHaveBeenCalledWith(mockClaims[0]);

// MSW handler override in a test
server.use(
  http.get("/api/patients", () => {
    return new HttpResponse(null, { status: 500 });
  })
);
```

**What to Mock:**
- External API calls (Supabase, tRPC, fetch)
- Server-side database clients in unit tests
- Browser APIs (`fetch`, `localStorage`, `matchMedia`) via `vi.stubGlobal`
- Third-party React hooks and query options

**What NOT to Mock:**
- UI primitives from `@khanect/ui` (render them in component tests)
- Internal pure utility functions (test them directly)
- Encore runtime infrastructure in Go integration tests (use `encore test` which spins up real test DBs)

## Fixtures and Factories

**Test Data:**
```typescript
// Root test utilities: tests/setup.ts
export function createMockTenant(overrides = {}) {
  return {
    id: "550e8400-e29b-41d4-a716-446655440000",
    name: "Test Hospital",
    slug: "test-hospital",
    ...overrides,
  };
}

export function createMockUser(overrides = {}) {
  return {
    id: "550e8400-e29b-41d4-a716-446655440001",
    email: "test@example.com",
    tenant_id: "550e8400-e29b-41d4-a716-446655440000",
    role: "staff",
    ...overrides,
  };
}

export function createMockPatient(overrides = {}) {
  return {
    id: "550e8400-e29b-41d4-a716-446655440002",
    first_name: "John",
    last_name: "Doe",
    phone: "+91-9876543210",
    ...overrides,
  };
}
```

**Go Fixtures:**
```go
func setupTestTokenService() *TokenService {
  return NewTokenService(&Middleware{
    config: &AuthGatewayConfig{
      SupabaseURL:     "https://test.supabase.co",
      SupabaseAnonKey: "test-anon-key",
    },
  })
}
```

**Location:**
- TypeScript: `tests/setup.ts` (root-level), `apps/web-vite/app/test/setup.ts` (web-specific), `apps/mobile-*/src/lib/__tests__/setup.ts` (mobile)
- Go: `services/backend/test/integration/fixtures/` (integration fixtures), inline setup helpers in `*_test.go`

## Coverage

**Requirements:** None explicitly enforced in CI, but coverage config present.

**View Coverage:**
```bash
cd apps/web-vite && pnpm exec vp test --run --coverage
```

**Config:** v8 provider with text, json, and html reporters (`vite.config.ts`):
```ts
coverage: {
  provider: "v8",
  reporter: ["text", "json", "html"],
  include: ["app/**/*.{ts,tsx}"],
  exclude: ["app/test/**", "app/**/*.d.ts", "app/routeTree.gen.ts", "**/*.test.{ts,tsx}"],
}
```

## Test Types

**Unit Tests:**
- **Scope:** Pure functions, Valibot schema validation, hook behavior, component rendering.
- **Location:** Co-located `*.test.ts` files across `apps/web-vite`, `packages/*`, `apps/mobile-*`.
- **Count:** ~82 web-vite files (~379 tests), 29 package test files, 8 mobile-patient, 10 mobile-staff.

**Integration Tests:**
- **Scope:** Server functions with mocked Supabase, auth middleware chain, JWT validation logic, data-layer runtime.
- **Location:** `tests/integration/`, `apps/web-vite/app/lib/server-fns/*.test.ts`, `services/backend/test/integration/`.
- **Backend:** 72 `*_test.go` files across 21 Go packages.

**E2E Tests:**
- **Framework:** Playwright (`@playwright/test`)
- **Count:** 12 spec files covering auth, patients, schedule, billing, facilities, staff roles, security, a11y, tenant isolation.
- **Location:** `apps/web-vite/e2e/`
- **Setup:** `global-setup.ts` seeds a test user via Supabase admin API; `global-teardown.ts` cleans up.
- **Config:** Single project (Chromium), 2 retries in CI, 1 worker in CI, HTML reporter.

## Common Patterns

**Async Testing:**
```typescript
// React component with user events
const user = userEvent.setup();
await user.click(screen.getByRole("button"));
expect(onViewClaim).toHaveBeenCalledWith(mockClaims[0]);

// Async server function
await expect(fetchTenantScheduleWindow({})).rejects.toThrow();
```

**Error Testing:**
```typescript
// TypeScript
expect(() => riskyOperation()).toThrow("safe error message");
await expect(asyncRisky()).rejects.toThrow();

// Go
_, err := svc.RefreshToken(ctx, &RefreshRequest{RefreshToken: ""})
if err == nil {
  t.Fatal("RefreshToken() error = nil, want error")
}
authErr, ok := err.(*AuthError)
if !ok {
  t.Fatalf("error type = %T, want *AuthError", err)
}
if authErr.StatusCode != 400 {
  t.Errorf("StatusCode = %d, want 400", authErr.StatusCode)
}
```

**Table-Driven Tests (Go):**
```go
tests := []struct {
  name    string
  patient Patient
  wantErr bool
}{
  {"Valid patient", Patient{FirstName: "John", ...}, false},
  {"Missing first name", Patient{LastName: "Doe"}, true},
}
for _, tt := range tests {
  t.Run(tt.name, func(t *testing.T) {
    err := tt.patient.Validate()
    if (err != nil) != tt.wantErr {
      t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
    }
  })
}
```

**CI Sharding:**
- Web-vite unit tests split into 4 parallel shards via `VITEST_SHARD` / `VITEST_SHARD_TOTAL` env vars.
- CI matrix runs shards 1–4 in separate jobs to keep feedback under ~70s per shard.

**Test Environment:**
- Web: `happy-dom` (Vitest), `jsdom` for `@khanect/ui` package tests.
- Mobile: `node` environment with `react-native` aliased to `react-native-web`.
- Go: Docker-required (`encore test` spins up PostgreSQL test databases automatically).

---

*Testing analysis: 2026-04-22*
