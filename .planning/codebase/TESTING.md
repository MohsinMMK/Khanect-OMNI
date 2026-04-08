# Testing Patterns

**Analysis Date:** 2026-04-08 (v0.1 Fresh Start)

## Test Framework

**Runner:**
- **Vitest** 4.1.3 - Primary test runner for all TypeScript/JavaScript projects
- Config: `apps/web-vite/vitest.config.mjs` for the web app
- Environment: `happy-dom` for the web app test project
- Globals: Enabled (no need to import `describe`, `it`, `expect`)
- Pool: `threads` to avoid Windows fork/spawn failures

**Assertion Library:**
- Vitest built-in assertions (`expect`)
- `@testing-library/jest-dom` 6.9.1 - DOM matchers (imported in setup file)

**Run Commands:**
```bash
# Web app (preferred for web-only changes)
pnpm --filter @khanect/web-vite run test:run                # Run all web tests once
pnpm --filter @khanect/web-vite run test                     # Watch mode
pnpm --dir apps/web-vite exec vp test --configLoader native --config vitest.config.mjs --run  # VP CLI

# Root-level (all projects)
pnpm vitest run                    # Run all tests once
pnpm vitest                        # Watch mode
pnpm test:run                      # Alias via package.json
pnpm test:coverage                 # Coverage report

# Go backend
cd services/backend && go test ./...
```

## Test File Organization

**Location:**
- Co-located with source files (preferred)
- `app/routes/__tests__/` for route-level source-contract tests
- `src/test/` for test infrastructure (setup, mocks, utils)
- `packages/*/src/__tests__/` for package tests

**Naming:**
- TypeScript: `*.test.ts` or `*.test.tsx`
- Go: `*_test.go` (co-located)

**Structure:**
```
apps/web-vite/
├── app/
│   ├── components/
│   │   ├── dashboard/InpatientOverviewCard.test.tsx    # Co-located component test
│   │   ├── icons/phosphor.test.tsx                     # Icon system test
│   │   ├── shell/AppShell.test.tsx                     # Shell component test
│   │   └── statistics/StatisticsReportsDashboard.test.tsx
│   ├── lib/
│   │   ├── auth/check.test.ts                          # Co-located utility test
│   │   ├── server-fns/schedule.test.ts                 # Server function test
│   │   └── server/statistics-data.test.ts              # Server data test
│   └── routes/__tests__/                               # Route source-contract tests
│       ├── phase-30-admin-provider-tables.test.ts
│       ├── settings-form.test.tsx
│       └── statistics-routes.test.ts
└── src/test/
    ├── setup.ts                                         # Global test setup (MSW)
    ├── utils.tsx                                        # renderWithProviders helper
    └── mocks/
        ├── server.ts                                    # MSW server instance
        ├── handlers.ts                                  # Default request handlers
        ├── auth.ts, tenant.ts, data-layer.ts            # Domain mock modules
        └── index.ts
```

## Test Counts

**Web App (`apps/web-vite/`):**
- 39 test files across components, lib, routes, and server functions

**Packages:**
- `packages/data-layer/`: 4 test files (contracts, hooks, mobile runtime, mutation contracts)
- `packages/shared/`: 7 test files (env loading, mobile UI, navigation, validators)

**Mobile:**
- `apps/mobile-patient/`: 8 test files (analytics, sync, clinical summary, push, signup)
- `apps/mobile-staff/`: 8 test files (auth, sync, stores, shell)

**Backend Go:**
- 58 total test files across all services
- `services/backend/agent/`: 32 test files for 41 source files
- Domain services: `appointments/`, `patients/`, `billing/`, `auth/`, `tenant/`, `rbac/`, `abdm/`, `jobs/`, `inventory/`, `reports/`
- Infrastructure: `auditlog/`, `idempotency/`, `observability/agent/`, `security/`
- Integration tests: `test/integration/auth/auth_flow_test.go`

## Test Structure

**Suite Organization:**
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('featureName', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should do something specific', () => {
    // Arrange
    const input = { id: 'test' }

    // Act
    const result = process(input)

    // Assert
    expect(result).toBe(expected)
  })
})
```

**Patterns:**
- `beforeEach` for mock cleanup
- Group related tests with `describe`
- Descriptive test names: "should [expected behavior]" or plain present-tense descriptions

## Mocking

**Framework:** Vitest built-in mocking (`vi`) + MSW 2.12.14 for HTTP interception

**MSW Setup (global):**
```typescript
// src/test/setup.ts
import '@testing-library/jest-dom'
import { server } from './mocks/server'

beforeAll(() => { server.listen({ onUnhandledRequest: 'warn' }) })
afterEach(() => { server.resetHandlers() })
afterAll(() => { server.close() })
```

**Module Mocking:**
```typescript
// Mock server-side modules for unit tests
vi.mock('../supabase/request.server', () => ({
  createRequestSupabaseServerClient: vi.fn(),
}))

vi.mock('./middleware/tenant-context', () => ({
  tenantFunctionMiddleware: {},
}))

vi.mock('./middleware/audit', () => ({
  auditMutationMiddleware: {},
  logAuditEvent: vi.fn().mockResolvedValue(undefined),
}))
```

**Router Mocking:**
```typescript
vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual('@tanstack/react-router')
  return {
    ...actual,
    useRouterState: () => ({ location: { pathname: '/dashboard' } }),
    Outlet: () => <div data-testid="outlet">Outlet Content</div>,
  }
})
```

**Recharts Mocking (for dashboard tests):**
```typescript
vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts')
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactNode }) => {
      if (isValidElement(children)) {
        return <div>{cloneElement(children as ReactElement<any>, { width: 640, height: 320 })}</div>
      }
      return <div>{children}</div>
    },
  }
})
```

**What to Mock:**
- External API calls (Supabase client, HTTP endpoints)
- Middleware chains (tenant-context, audit, authorization)
- Router state and navigation
- Chart containers (ResponsiveContainer) for deterministic rendering
- UI package utilities (`@khanect/ui`)

**What NOT to Mock:**
- Internal utility functions
- Valibot schema validation (test the real schemas)
- Data transformations and pure functions

## Fixtures and Factories

**Test Data:**
- Inline fixtures in test files (preferred for simple cases)
- Mock Supabase query chains for server data tests

**Supabase Query Chain Mock Pattern:**
```typescript
function makeQueryChain(response: QueryResponse, calls: string[]) {
  const chain: Record<string, unknown> = {}
  const methods = ['select', 'eq', 'gte', 'lt', 'in', 'order', 'limit', 'range', 'ilike']

  for (const method of methods) {
    chain[method] = vi.fn((...args: unknown[]) => {
      calls.push(`${method}:${JSON.stringify(args)}`)
      return chain
    })
  }

  chain.then = (resolve) => Promise.resolve(response).then(resolve)
  return chain
}
```

**Test Render Helper:**
```typescript
// src/test/utils.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity, staleTime: 0, refetchOnWindowFocus: false },
    },
  })
}

export function renderWithProviders(ui: ReactElement, options?: RenderOptions): RenderResult {
  const queryClient = createTestQueryClient()
  return render(ui, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
    ...options,
  })
}
```

## Source-Contract Tests

A distinctive pattern in this codebase: route tests read source files and assert on string contents rather than rendering components. This validates structural contracts without requiring full rendering.

**Pattern:**
```typescript
// apps/web-vite/app/routes/__tests__/settings-form.test.tsx
function readRouteSource(filename: string) {
  return readFileSync(path.resolve(__dirname, '..', filename), 'utf8')
}

describe('settings page source contracts', () => {
  it('settings form uses useAppForm with UpdateProfileInputSchema', () => {
    const source = readRouteSource('_authenticated._admin.settings.tsx')
    expect(source).toContain('useAppForm')
    expect(source).toContain('UpdateProfileInputSchema')
    expect(source).toContain('form.AppField')
    expect(source).toContain('updateProfileServerFn')
  })
})
```

**Where used:**
- `apps/web-vite/app/routes/__tests__/phase-30-admin-provider-tables.test.ts` - Table responsiveness contracts
- `apps/web-vite/app/routes/__tests__/phase-30-facilities-fulfillment-tables.test.ts` - Fulfillment table contracts
- `apps/web-vite/app/routes/__tests__/phase-30-platform-tables.test.ts` - Platform admin contracts
- `apps/web-vite/app/routes/__tests__/statistics-routes.test.ts` - Statistics route contracts
- `apps/web-vite/app/routes/__tests__/public-root-route.test.tsx` - Landing page contracts
- `apps/web-vite/app/routes/__tests__/settings-form.test.tsx` - Form contracts

**Purpose:** Ensures routes maintain expected imports, component references, and structural patterns without heavy rendering infrastructure. Catches accidental removals of key integration points.

## Coverage

**Requirements:** None explicitly enforced in CI

**View Coverage:**
```bash
pnpm vitest run --coverage
```

**Report Formats:**
- text (terminal output)
- json (for CI)
- html (visual report)

**Coverage Config:**
```typescript
// apps/web-vite/vitest.config.mjs
coverage: {
  provider: 'v8',
  reporter: ['text', 'json', 'html'],
  include: ['src/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}'],
  exclude: [
    'src/test/**',
    'src/**/*.d.ts',
    'src/routeTree.gen.ts',
    'app/routeTree.gen.ts',
    '**/*.test.{ts,tsx}',
    'node_modules/**',
  ],
}
```

## Test Types

**Unit Tests:**
- Scope: Single function/component
- Location: Co-located with source
- Tools: Vitest + @testing-library/react + @testing-library/user-event

**Server Function Tests:**
- Scope: Server function behavior with mocked middleware and Supabase
- Location: `apps/web-vite/app/lib/server-fns/*.test.ts`
- Pattern: Mock middleware and Supabase client, test data fetching logic
- Example: `apps/web-vite/app/lib/server-fns/schedule.test.ts`

**Source-Contract Tests:**
- Scope: Route and component structural integrity
- Location: `apps/web-vite/app/routes/__tests__/`
- Pattern: Read source files, assert string contents
- Example: `apps/web-vite/app/routes/__tests__/phase-30-admin-provider-tables.test.ts`

**Component Tests:**
- Scope: React component rendering and interaction
- Location: Co-located with components
- Tools: @testing-library/react, renderWithProviders helper
- Example: `apps/web-vite/app/components/dashboard/InpatientOverviewCard.test.tsx`

**Contract Tests (data-layer):**
- Scope: Valibot schema validation
- Location: `packages/data-layer/src/__tests__/contracts.test.ts`
- Pattern: `safeParse` against valid/invalid data

**Integration Tests:**
- Scope: Cross-service flows
- Location: `services/backend/test/integration/`
- Example: `services/backend/test/integration/auth/auth_flow_test.go`

**E2E Tests:**
- Framework: Playwright 1.58.2 (dependency present)
- Status: No active Playwright config or spec suite checked in
- When specs are added: `pnpm --filter @khanect/web-vite exec playwright test`

**Go Tests:**
- Framework: Go standard testing
- Location: Co-located as `*_test.go`
- Command: `cd services/backend && go test ./...`

## Common Patterns

**Async Testing:**
```typescript
it('fetches data asynchronously', async () => {
  const result = await fetchData()
  expect(result).toEqual(expected)
})
```

**Error Testing:**
```typescript
it('throws on invalid input', async () => {
  await expect(asyncFn(invalidInput)).rejects.toThrow('Expected error')
})
```

**Component Testing:**
```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

it('renders and interacts', async () => {
  render(<Component />)
  await userEvent.click(screen.getByRole('button'))
  expect(screen.getByText('Result')).toBeInTheDocument()
})
```

**Component with Providers:**
```typescript
import { renderWithProviders } from '../../../src/test/utils'

it('renders within query provider', () => {
  renderWithProviders(<AppShell persona="admin" />)
  expect(screen.getByTestId('admin-sidebar')).toBeInTheDocument()
})
```

**Query Options Testing:**
```typescript
it('keeps the stable overview query key', () => {
  expect(statisticsKeys.overview()).toEqual(['statistics', 'overview'])
  expect(statisticsOverviewQueryOptions.queryKey).toEqual(['statistics', 'overview'])
  expect(statisticsOverviewQueryOptions.staleTime).toBe(30_000)
})
```

**Go Testing:**
```go
func TestSpecificBehavior(t *testing.T) {
    mock := &MockDependency{}
    service := NewService(mock)

    result, err := service.Method(ctx, input)

    if err != nil {
        t.Fatalf("unexpected error: %v", err)
    }
    if result.Field != expected {
        t.Errorf("Field = %v, want %v", result.Field, expected)
    }
}
```

## CI/CD Integration

**Web CI Pipeline:** `.github/workflows/web-vite-ci.yml`

**Jobs (sequential after parallel gate):**
1. `test` - Runs `pnpm test` with coverage upload
2. `typecheck` - Runs `pnpm typecheck` (tsc --noEmit)
3. `lint` - Runs `pnpm lint` (VP lint)
4. `build` - Runs after test+typecheck+lint pass (production build)
5. `verify` - Migration verification script

**Coverage artifacts:** Uploaded via `actions/upload-artifact@v4`, retained 7 days

**Anti-Regression Guardrail:** `scripts/check-migrated-stack-validators.mjs` enforces no-Zod usage and middleware coverage in the migrated stack

## Test Configuration

**Setup Files:**
- `apps/web-vite/src/test/setup.ts` - Global setup (MSW server lifecycle, jest-dom matchers)
- `apps/web-vite/src/test/utils.tsx` - `renderWithProviders`, `createTestQueryClient`

**Mock Modules:**
- `apps/web-vite/src/test/mocks/server.ts` - MSW server instance
- `apps/web-vite/src/test/mocks/handlers.ts` - Default HTTP handlers (health check, fallback 404)
- `apps/web-vite/src/test/mocks/auth.ts` - Auth mock helpers
- `apps/web-vite/src/test/mocks/tenant.ts` - Tenant context mocks
- `apps/web-vite/src/test/mocks/data-layer.ts` - Data layer mocks

**Vitest Config (`apps/web-vite/vitest.config.mjs`):**
- Plugin: `@vitejs/plugin-react`
- Aliases: `@/` -> `./src`, `~/` -> `./app`, `@khanect/data-layer` -> source
- Include: `app/**/*.test.{ts,tsx}`, `src/**/*.test.{ts,tsx}`
- Exclude: `node_modules`, `dist`, `.vinxi`, `build`

---

*Testing analysis: 2026-04-08*
