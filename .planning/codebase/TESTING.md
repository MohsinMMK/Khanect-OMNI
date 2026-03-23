# Testing Infrastructure

**Analysis Date:** 2026-03-23

## Test Framework Setup

### Vitest (Web)

**Runner:** Vitest 4.x
**Config:** `apps/web/vitest.config.ts`
**Environment:** jsdom (browser simulation)
**Globals:** enabled (`describe`, `it`, `expect` available without import, but most files import explicitly from `vitest`)
**Setup file:** `apps/web/src/test/setup.ts`
**Plugin:** `@vitejs/plugin-react` for JSX/TSX support
**Path alias:** `@` resolves to `apps/web/src/`

```typescript
// apps/web/vitest.config.ts
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    exclude: ['**/node_modules/**', '**/.next/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
});
```

**Setup file** (`apps/web/src/test/setup.ts`):
```typescript
import '@testing-library/jest-dom';
import { vi, afterEach } from 'vitest';

// Global mocks for Next.js
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('next/headers', () => ({
  headers: () => new Headers(),
  cookies: () => ({ get: vi.fn(), set: vi.fn(), delete: vi.fn() }),
}));

afterEach(() => { vi.clearAllMocks(); });
```

### Playwright (Web E2E)

**Runner:** Playwright 1.58.2
**Config:** `apps/web/playwright.config.ts`
**Spec directory:** `apps/web/e2e/`
**Projects:** `chromium`, `firefox`, `webkit`, `Mobile Chrome`, `Mobile Safari`
**Web server:** launches `pnpm dev` locally unless a server is already running

Current browser specs:
- `apps/web/e2e/auth.spec.ts`
- `apps/web/e2e/navigation.spec.ts`
- `apps/web/e2e/critical-paths.spec.ts`
- `apps/web/e2e/abdm-intake.spec.ts`
- `apps/web/e2e/abdm-consent-approval.spec.ts`

### Vitest (Mobile)

**Config:** `apps/mobile-patient/vitest.config.ts` and `apps/mobile-staff/vitest.config.ts`
**Environment:** node (not jsdom -- mobile tests don't need DOM)
**Setup file:** `apps/mobile-{app}/src/lib/__tests__/setup.ts`
**Alias:** `react-native` mapped to `react-native-web` for test compatibility

```typescript
// apps/mobile-patient/vitest.config.ts
export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/lib/__tests__/setup.ts'],
    include: ['src/**/*.test.ts'],
    exclude: ['node_modules', 'dist'],
  },
  resolve: { alias: { 'react-native': 'react-native-web' } },
});
```

### Go Testing (Backend)

**Runner:** `encore test ./...` (wraps `go test` with Encore service context)
**Libraries:**
- Standard `testing` package (primary)
- `github.com/stretchr/testify/assert` and `require` (agent service tests)
- Custom helper functions (`assertContainsTool`, `assertNotContainsTool`)
**No setup files** -- each test file is self-contained

### Shared Package Tests

**Config:** inherits from root Vitest config
**Location:** `packages/shared/src/*.test.ts` and `packages/shared/src/validators/*.test.ts`
**Test count:** 4 test files (validators, env loading, release readiness, web command env)

## Run Commands

```bash
# Web tests
pnpm --filter @khanect/web exec vitest run           # All web tests
pnpm --filter @khanect/web exec vitest run --coverage # With coverage
pnpm --filter @khanect/web exec vitest                # Watch mode
pnpm --filter @khanect/web exec playwright test       # Web E2E
pnpm --filter @khanect/web exec playwright test --project=chromium

# Mobile tests
pnpm --filter @khanect/mobile-patient exec vitest run
pnpm --filter @khanect/mobile-staff exec vitest run

# All TypeScript tests
pnpm nx run-many -t test --all --exclude=backend

# Go backend tests
cd services/backend && encore test ./...
cd services/backend && go test ./...                   # Without Encore context

# Full gate (lint + typecheck + test + build)
pnpm nx run-many -t lint,typecheck,test,build --all
```

## Test File Organization

### Web Test Locations

Tests are co-located with source files. Two patterns:

1. **Adjacent** (preferred): `Component.test.tsx` next to `Component.tsx`
2. **`__tests__` directory**: for grouped tests (e.g., `__tests__/layout-spacing.test.tsx`)
3. **Top-level `test/` directory**: for cross-cutting guard/integration tests at `apps/web/src/test/`

### Web Test File Count: 54 files

**Feature component tests** (co-located):
- `apps/web/src/features/dashboard/components/ClinicalWorklistPanel.test.tsx`
- `apps/web/src/features/dashboard/components/DashboardPageClient.test.tsx`
- `apps/web/src/features/dashboard/components/RightSidebar.test.tsx`
- `apps/web/src/features/dashboard/components/StatsBentoCards.test.tsx`
- `apps/web/src/features/dashboard/components/VisitDetails.test.tsx`
- `apps/web/src/features/fulfillment/lib/board-adapter.test.ts`
- `apps/web/src/features/fulfillment/lib/board-domain.test.ts`
- `apps/web/src/features/marketing/components/landing-page.test.tsx`
- `apps/web/src/features/patients/components/abdm/PatientAbdmCard.test.tsx`
- `apps/web/src/features/patients/components/abdm/PatientConsentApprovalPage.test.tsx`
- `apps/web/src/features/patients/pages/PatientDetailsPageContent.test.tsx`
- `apps/web/src/features/provider/components/ProviderClinicalCopilotSidebar.test.tsx`
- `apps/web/src/features/settings/hooks/useColorTheme.test.ts`
- `apps/web/src/features/staff/components/StaffBillingCopilotSidebar.test.tsx`
- `apps/web/src/features/statistics/components/StatisticsActiveTab.test.tsx`
- `apps/web/src/features/statistics/components/StatisticsControls.test.tsx`
- `apps/web/src/features/statistics/lib/statistics-route-state.test.ts`

**Hook tests** (co-located):
- `apps/web/src/features/dashboard/hooks/useDashboardControlTowerData.test.ts`
- `apps/web/src/features/dashboard/hooks/useTimelineEvents.test.ts`

**Library module tests:**
- `apps/web/src/lib/auth/openfga.test.ts` (11 tests, OpenFGA enforcement modes)
- `apps/web/src/lib/auth/openfga-admin-client.test.ts`
- `apps/web/src/lib/auth/openfga-tuple-sync.test.ts`
- `apps/web/src/lib/auth/openfga-tuple-sync-failure.test.ts`
- `apps/web/src/lib/auth/token.test.ts`
- `apps/web/src/lib/abdm/fhir-mapper.test.ts`
- `apps/web/src/lib/compliance/consent/consent-manager.test.ts`
- `apps/web/src/lib/mobile/billing/service.test.ts`
- `apps/web/src/lib/mobile/openfga-caller-context.test.ts`
- `apps/web/src/lib/mobile/patients/service.test.ts`
- `apps/web/src/lib/mobile/rate-limit.test.ts`
- `apps/web/src/lib/schedule/authorization.test.ts`
- `apps/web/src/lib/schedule/mapper.test.ts`
- `apps/web/src/lib/supabase/client.test.ts`
- `apps/web/src/lib/utils.test.ts`
- `apps/web/src/features/auth/services/clientTenantService.test.ts`
- `apps/web/src/features/dashboard/lib/dashboard-control-tower.test.ts`
- `apps/web/src/features/dashboard/lib/timeline-events.test.ts`

**tRPC router tests:**
- `apps/web/src/server/trpc/routers/abdm.test.ts`

**Guard/integration tests** (`apps/web/src/test/`):
- `apps/web/src/test/icon-migration.test.ts` -- ensures no `lucide-react` imports in web source
- `apps/web/src/test/recharts-container-usage.test.ts` -- ensures charts use `ResponsiveChartContainer`
- `apps/web/src/test/next-config.test.ts` -- validates Next.js config
- `apps/web/src/test/billing-route-boundaries.test.ts`
- `apps/web/src/test/statistics-route-boundaries.test.ts`
- `apps/web/src/test/integration/auth.test.ts` -- JWT parsing, token expiration, auth context
- `apps/web/src/test/integration/routing.test.ts`
- `apps/web/src/test/security/phase22-security.test.ts` -- RBAC, tenant isolation, input validation
- `apps/web/src/test/supabase-auth-compat.test.ts`
- `apps/web/src/test/web-package-scripts.test.ts`

**Other:**
- `apps/web/src/proxy.test.ts`
- `apps/web/src/__tests__/lib/auth/token-manager.test.ts`
- `apps/web/src/components/shared/layout/__tests__/layout-spacing.test.tsx`
- `apps/web/src/components/ui/color-migration-scope.test.ts`
- `apps/web/src/components/ui/responsive-chart-container.test.tsx`
- `apps/web/src/app/(provider)/provider/page.test.tsx`

### Mobile Test Files

**Patient app (6 files):**
- `apps/mobile-patient/src/lib/analytics/__tests__/voice.test.ts`
- `apps/mobile-patient/src/lib/billing/service.test.ts`
- `apps/mobile-patient/src/lib/clinical-summary.test.ts`
- `apps/mobile-patient/src/lib/compliance/service.test.ts`
- `apps/mobile-patient/src/lib/sync/reconciliationTelemetry.command.test.ts`
- `apps/mobile-patient/src/lib/sync/__tests__/worker.replay.test.ts`

**Staff app (4 files):**
- `apps/mobile-staff/src/lib/sync/__tests__/reconciliationTelemetry.command.test.ts`
- `apps/mobile-staff/src/lib/sync/__tests__/worker.replay.test.ts`
- `apps/mobile-staff/src/lib/sync/__tests__/worker.test.ts`
- `apps/mobile-staff/src/lib/__tests__/token-storage.test.ts`

### Go Backend Test Files (54 files)

**Agent service (32 files):**
- `services/backend/agent/access_test.go` -- role-based tool access matrix
- `services/backend/agent/abdm_access_test.go`
- `services/backend/agent/api_test.go`
- `services/backend/agent/audio/encoder_test.go`
- `services/backend/agent/billing_access_test.go`
- `services/backend/agent/booking_test.go`
- `services/backend/agent/booking_confirmation_service_test.go`
- `services/backend/agent/circuit_breaker_test.go`
- `services/backend/agent/compliance_access_test.go`
- `services/backend/agent/compliance_alerts_test.go`
- `services/backend/agent/compliance_scheduler_test.go`
- `services/backend/agent/confirmation_test.go`
- `services/backend/agent/context_manager_test.go`
- `services/backend/agent/escalation_test.go`
- `services/backend/agent/feature_flags_test.go`
- `services/backend/agent/genkit_test.go`
- `services/backend/agent/language_detector_test.go`
- `services/backend/agent/notification_queue_test.go`
- `services/backend/agent/notification_test.go`
- `services/backend/agent/pricing_test.go`
- `services/backend/agent/query_api_test.go`
- `services/backend/agent/query_test.go`
- `services/backend/agent/safety_enhanced_test.go`
- `services/backend/agent/safety_test.go`
- `services/backend/agent/sentry_test.go`
- `services/backend/agent/stt_client_test.go`
- `services/backend/agent/tools_test.go`
- `services/backend/agent/triage_test.go`
- `services/backend/agent/tts_client_test.go`
- `services/backend/agent/types_test.go`
- `services/backend/agent/voice_gateway_test.go`
- `services/backend/agent/voice_session_test.go`

**Domain services (19 files):**
- `services/backend/abdm/callback_integration_test.go`
- `services/backend/abdm/exchange_test.go`
- `services/backend/abdm/service_test.go`
- `services/backend/appointments/agent_adapter_test.go`
- `services/backend/appointments/appointment_test.go`
- `services/backend/auth/middleware_test.go`
- `services/backend/auth/security_test.go`
- `services/backend/auth/validation_test.go`
- `services/backend/billing/billing_test.go`
- `services/backend/inventory/inventory_test.go`
- `services/backend/jobs/repository_test.go`
- `services/backend/jobs/worker_test.go`
- `services/backend/observability/agent/logging_test.go`
- `services/backend/observability/agent/metrics_test.go`
- `services/backend/patients/agent_adapter_test.go`
- `services/backend/patients/patient_test.go`
- `services/backend/rbac/rbac_test.go`
- `services/backend/reports/reports_test.go`
- `services/backend/security/redis_client_test.go`
- `services/backend/tenant/security_test.go`
- `services/backend/tenant/tenant_test.go`

**Integration tests:**
- `services/backend/test/integration/auth/auth_flow_test.go`

## Test Patterns

### Web Component Testing

Use `@testing-library/react` with `@testing-library/jest-dom` matchers:

```typescript
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatsBentoCards } from './StatsBentoCards'

describe('StatsBentoCards', () => {
  it('uses themed chart tokens for dashboard fills', () => {
    const { container } = render(<StatsBentoCards />)
    expect(container.innerHTML).toContain('bg-chart-1/85')
    expect(container.innerHTML).not.toContain('bg-foreground/75')
  })
})
```

### Web Hook Testing

Use `renderHook` from `@testing-library/react`:

```typescript
import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const controlTowerQuery = vi.fn()
vi.mock('@/lib/trpc/client', () => ({
  getWebTrpcClient: () => ({
    dashboard: { controlTower: { query: controlTowerQuery } },
  }),
}))

describe('useDashboardControlTowerData', () => {
  beforeEach(() => { controlTowerQuery.mockReset() })

  it('loads control-tower data from tRPC', async () => {
    controlTowerQuery.mockResolvedValue({ metrics: [...], attentionItems: [...] })
    const { result } = renderHook(() => useDashboardControlTowerData())
    expect(result.current.state).toBe('loading')
    await waitFor(() => { expect(result.current.state).toBe('ready') })
    expect(controlTowerQuery).toHaveBeenCalledTimes(1)
  })
})
```

### Mocking Strategy (Web)

**`vi.mock()` for module mocking:**
```typescript
vi.mock('@/lib/supabase/client', () => ({
  createClient: createClientMock,
}))
```

**`vi.hoisted()` for mocks needed before imports:**
```typescript
const logAuditEventMock = vi.hoisted(() => vi.fn().mockResolvedValue(undefined))
vi.mock('@/lib/compliance/audit/audit-logger', () => ({
  logAuditEvent: logAuditEventMock,
}))
```

**`vi.spyOn(globalThis, 'fetch')` for HTTP mocking:**
```typescript
function mockOpenFgaCheck(allowed: boolean) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ allowed }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  )
}
```

**Environment variable manipulation:**
```typescript
afterEach(() => { restoreOpenFgaEnv() })

function configureOpenFga(mode: 'disabled' | 'shadow' | 'enforce') {
  process.env.OPENFGA_ENFORCEMENT_MODE = mode
  process.env.OPENFGA_API_URL = 'http://openfga.local'
  // ...
}
```

**Fake timers for timeout tests:**
```typescript
vi.useFakeTimers()
const decisionPromise = authorizeAccess(createInput())
await vi.advanceTimersByTimeAsync(25)
const decision = await decisionPromise
```

### tRPC Router Testing

Use `router.createCaller()` for direct router invocation:
```typescript
import { abdmRouter } from './abdm'

const baseContext = {
  userId: '2f3c5f0e-...',
  tenantId: 'b123c86e-...',
  role: 'staff',
  isSuperAdmin: false,
  supabase: {},
}

describe('abdmRouter contract', () => {
  it('exposes staged staff-only actions', async () => {
    const caller = abdmRouter.createCaller(baseContext as never)
    expect(caller.linking.discoverAuthModes).toBeTypeOf('function')
  })

  it('rejects patient-side consent creation', async () => {
    const caller = abdmRouter.createCaller({ ...baseContext, role: 'patient' } as never)
    await expect(caller.consent.create({ ... })).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })
})
```

### Guard Tests (Codebase Invariants)

Tests in `apps/web/src/test/` enforce codebase-wide rules by scanning source files:

**Icon migration guard** (`apps/web/src/test/icon-migration.test.ts`):
```typescript
it('does not import lucide-react anywhere in web source', () => {
  const sourceFiles = collectSourceFiles(path.join(process.cwd(), 'src'))
  const lucideImports = sourceFiles
    .filter((f) => fs.readFileSync(f, 'utf8').includes('lucide-react'))
    .map((f) => path.relative(process.cwd(), f))
  expect(lucideImports).toEqual([])
})
```

**Recharts container guard** (`apps/web/src/test/recharts-container-usage.test.ts`): ensures all charts use `ResponsiveChartContainer`.

**Security validation** (`apps/web/src/test/security/phase22-security.test.ts`): validates RBAC enforcement, tenant isolation, input validation, token security.
**Theme contract validation** (`apps/web/src/features/settings/hooks/useColorTheme.test.ts`): enforces the curated `emerald` / `sky` / `teal` theme set and bans hardcoded accent palette utilities in app source.

### Mobile Test Patterns

Same Vitest API as web but in node environment. Mock tRPC clients:

```typescript
vi.mock('../trpc/client', () => ({
  mobilePatientTrpcClient: {
    mobile: {
      patients: { billingSummary: { query: vi.fn() } },
    },
  },
}))

describe('getPatientBillingSummary', () => {
  it('throws an error if patientId is not provided', async () => {
    await expect(getPatientBillingSummary('')).rejects.toThrow('Patient ID is required')
  })
})
```

### Sync Worker Testing (Mobile)

Tests conflict resolution and retry logic with dependency injection:

```typescript
describe('resolveTaskStatusConflict', () => {
  it('prefers remote terminal status over local update', () => {
    const resolution = resolveTaskStatusConflict('in_progress', 'completed')
    expect(resolution.winner).toBe('remote')
    expect(resolution.reason).toBe('remote_terminal_state')
  })
})

describe('calculateRetryDelayMs', () => {
  it('uses exponential backoff with deterministic jitter hook', () => {
    const delay = calculateRetryDelayMs(3, {
      baseDelayMs: 1_000, maxDelayMs: 60_000, random: () => 0.5,
    })
    expect(delay).toBe(4_000)
  })
})

describe('drainStaffSyncQueue', () => {
  it('marks queue item failed when attempt limit reached', async () => {
    const deps = {
      listPendingSyncItems: vi.fn().mockResolvedValue([{ /* ... */ attempts: 4 }]),
      markSyncItemFailed: vi.fn(),
      // ... dependency injection
    }
    await drainStaffSyncQueue(deps)
    expect(deps.markSyncItemFailed).toHaveBeenCalled()
  })
})
```

### Go Test Patterns

**Table-driven tests** (standard Go pattern):
```go
func TestAppointment_Validate(t *testing.T) {
    valid := Appointment{ PatientID: uuid.New(), /* ... */ }
    tests := []struct {
        name    string
        mod     func(*Appointment)
        wantErr bool
    }{
        {"valid appointment", func(a *Appointment) {}, false},
        {"missing patient_id", func(a *Appointment) { a.PatientID = uuid.Nil }, true},
        // ...
    }
    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            a := valid // copy
            tt.mod(&a)
            err := a.Validate()
            if (err != nil) != tt.wantErr { t.Fatalf("...") }
        })
    }
}
```

**Direct assertion (agent tests):**
```go
func TestMapAvailabilityToSlots(t *testing.T) {
    availability := &appointments.AvailabilityResponse{ /* ... */ }
    slots := mapAvailabilityToSlots(availability, "cardiology", 30)
    if len(slots) != 1 {
        t.Fatalf("len(slots) = %d, want 1", len(slots))
    }
}
```

**Testify assertions (circuit breaker, complex agent tests):**
```go
import (
    "github.com/stretchr/testify/assert"
    "github.com/stretchr/testify/require"
)

func TestCircuitBreaker_Configuration(t *testing.T) {
    t.Run("default config values", func(t *testing.T) {
        cfg := DefaultCircuitBreakerConfig()
        assert.Equal(t, uint32(3), cfg.MaxRequests)
        assert.Equal(t, 60*time.Second, cfg.Interval)
    })
}
```

**Environment variable testing:**
```go
func TestNewDefaultQueryRuntime(t *testing.T) {
    t.Setenv("AI_PROVIDER_MODE", "")
    t.Setenv("ANTHROPIC_API_KEY", "")
    runtime := NewDefaultQueryRuntime(context.Background())
    if _, ok := runtime.(*DeterministicQueryRuntime); !ok {
        t.Fatalf("runtime type = %T, want *DeterministicQueryRuntime", runtime)
    }
}
```

**Role-based access matrix testing:**
```go
func TestClinicalToolAccessMatrix(t *testing.T) {
    catalog := NewToolCatalog(FeatureFlags{ClinicalEnabled: true})
    patientTools := catalog.List(CompatRolePatient, "", nil)
    assertContainsTool(t, patientTools, "view_clinical_summary")
    assertNotContainsTool(t, patientTools, "record_care_note")
}
```

## CI Integration

### CI Workflow

Defined in `.github/workflows/ci.yaml`. Runs on PR to `master` and manual dispatch.

**Jobs:**
1. **`changes`** -- Detects what changed (TypeScript vs backend vs infra-only)
2. **`typescript`** -- Runs lint, typecheck, test, build sequentially (skipped for infra-only changes)
3. **`backend`** -- Runs `encore check --tests` and `encore test ./...` (skipped when no backend changes)

**NX Affected:**
```bash
# Runs only on changed projects
pnpm exec nx affected -t test --base=$BASE --head=HEAD --parallel=2
# Falls back to all if affected detection fails
pnpm exec nx run-many -t test --all --exclude=backend --parallel=2
```

**Backend CI notes:**
- `encore test` requires `ENCORE_AUTH_KEY` secret
- `continue-on-error: true` on test step (graceful degradation if key missing)
- Go 1.24, Encore CLI installed fresh each run

### Test Counts (Expected)

| Target | Files | Tests |
|--------|-------|-------|
| Web (Vitest) | 54 | ~263 |
| Mobile Patient (Vitest) | 6 | ~6 |
| Mobile Staff (Vitest) | 4 | ~35 |
| Shared (Vitest) | 4 | varies |
| Backend Go | 54 | 30+ |

### Coverage

**Provider:** V8 (Vitest)
**Reporters:** text, json, html
**Thresholds:** None enforced (no minimum coverage gate in CI)
**Run:** `pnpm --filter @khanect/web exec vitest run --coverage`
**Exclusions:** node_modules, .next, config files, types directories, test directories

### Self-Hosted Runner Configuration

- 2 runners on Hostinger VPS: `hostinger-khanect-omni`, `hostinger-khanect-omni-2`
- 3GB RAM each
- Node.js 22
- Persistent pnpm store at `/root/.local/share/pnpm/store`
- NX cache at `/tmp/nx-cache`
- `NODE_OPTIONS: "--max-old-space-size=2560"`
- `NEXT_BUILD_WORKERS: "2"` (memory constrained)

### Concurrency

```yaml
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```

## Test Categories

### Unit Tests

- Pure domain logic: `board-domain.test.ts`, `mapper.test.ts`, `statistics-route-state.test.ts`
- Service functions: `clientTenantService.test.ts`, `billing/service.test.ts`
- Utility functions: `utils.test.ts`, `fhir-mapper.test.ts`
- Hooks: `useDashboardControlTowerData.test.ts`, `useTimelineEvents.test.ts`
- Go domain validation: `patient_test.go`, `appointment_test.go`, `billing_test.go`

### Integration Tests

- Auth flow: `apps/web/src/test/integration/auth.test.ts`
- Routing: `apps/web/src/test/integration/routing.test.ts`
- OpenFGA enforcement: `apps/web/src/lib/auth/openfga.test.ts` (mocks fetch, tests full decision flow)
- tRPC router contracts: `apps/web/src/server/trpc/routers/abdm.test.ts`
- Go auth integration: `services/backend/test/integration/auth/auth_flow_test.go`
- ABDM callback: `services/backend/abdm/callback_integration_test.go`

### Guard Tests (Codebase Invariants)

- Icon migration: `apps/web/src/test/icon-migration.test.ts`
- Recharts containers: `apps/web/src/test/recharts-container-usage.test.ts`
- Security validation: `apps/web/src/test/security/phase22-security.test.ts`
- Billing route boundaries: `apps/web/src/test/billing-route-boundaries.test.ts`
- Statistics route boundaries: `apps/web/src/test/statistics-route-boundaries.test.ts`
- Config validation: `apps/web/src/test/next-config.test.ts`
- Package scripts: `apps/web/src/test/web-package-scripts.test.ts`
- Color migration: `apps/web/src/components/ui/color-migration-scope.test.ts`

### E2E Tests

- Playwright is configured in `apps/web/playwright.config.ts`
- Five browser specs live under `apps/web/e2e/`
- Desktop and mobile browser targets are configured: Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari
- No E2E tests running in CI

## Fixture and Test Data Patterns

### Web Fixtures

Inline fixture objects at the top of test files:

```typescript
const baseTask: FulfillmentTaskViewModel = {
  id: "task-1",
  tenantId: "tenant-1",
  title: "Prepare IV set",
  patientLabel: "ER Bed 2",
  type: "supply",
  priority: "high",
  status: "pending",
  // ...
};

const baseRow: AppointmentRow = {
  id: 'appointment-1',
  tenant_id: 'tenant-1',
  // ...
};
```

Dashboard components use `dashboard-fixtures.ts` for shared fixture data.

### tRPC Test Context

```typescript
const baseContext = {
  userId: '2f3c5f0e-0f52-4d2d-89f4-0e11389f2c75',
  tenantId: 'b123c86e-7251-43aa-b159-13d3c6e32f32',
  role: 'staff',
  isSuperAdmin: false,
  supabase: {},
}
```

### Go Test Fixtures

Inline struct construction with deterministic UUIDs:

```go
valid := Appointment{
    PatientID:       uuid.New(),
    ProviderID:      uuid.New(),
    ScheduledAt:     time.Now().Add(time.Hour),
    DurationMinutes: 30,
    Status:          StatusScheduled,
}
```

## What to Mock

**Always mock:**
- `next/navigation` (globally mocked in setup.ts)
- `next/headers` (globally mocked in setup.ts)
- Supabase client (`@/lib/supabase/client` or `@/lib/supabase/server`)
- tRPC client (`@/lib/trpc/client`)
- External HTTP calls (`vi.spyOn(globalThis, 'fetch')`)
- Audit logging (`@/lib/compliance/audit/audit-logger`)
- Mobile tRPC client (`../trpc/client`)

**Never mock:**
- Pure domain functions (test directly)
- Zod schemas (test parsing directly)
- Type-level validations (use `toBeTypeOf`)
- CSS class assertions (render and check `container.innerHTML`)

---

*Testing analysis: 2026-03-23*
