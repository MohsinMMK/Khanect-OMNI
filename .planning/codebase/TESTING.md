# Testing Practices - Khanect OMNI

> **Testing frameworks, patterns, and strategies** for the Khanect OMNI hospital management platform.

---

## Table of Contents

- [Test Frameworks](#test-frameworks)
- [Test File Locations](#test-file-locations)
- [Test Patterns & Structure](#test-patterns--structure)
- [Mocking Strategies](#mocking-strategies)
- [Coverage Approach](#coverage-approach)
- [Known Coverage Gaps](#known-coverage-gaps)

---

## Test Frameworks

### Frontend (Web)

| Framework | Purpose | Version |
|-----------|---------|---------|
| **Vitest** | Unit/integration tests | ^4.0.18 |
| **@testing-library/react** | React component testing | ^16.0.0 |
| **@testing-library/jest-dom** | DOM assertions | ^6.6.0 |
| **Playwright** | E2E testing | ^1.58.2 |

**Configuration:**
```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './apps/web/src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['packages/**/*.test.ts', 'apps/**/*.test.ts', 'tests/**/*.test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/.next/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        '**/node_modules/**',
        '**/dist/**',
        '**/.next/**',
        '**/*.config.*',
        '**/types/**',
      ],
    },
  },
});
```

**Test Setup:**
```typescript
// apps/web/src/test/setup.ts
import '@testing-library/jest-dom';
import { vi, afterEach } from 'vitest';

// Mock Next.js navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Clean up after each test
afterEach(() => {
  vi.clearAllMocks();
});
```

### Backend (Go)

| Framework | Purpose | Usage |
|-----------|---------|-------|
| **testing** (stdlib) | Core testing | All Go tests |
| **stretchr/testify** | Assertions, suites | `assert`, `require` |
| **google/uuid** | Test UUIDs | Fixture generation |

**Example:**
```go
import (
    "testing"
    "github.com/google/uuid"
    "github.com/stretchr/testify/assert"
)

func TestPatient_Validate(t *testing.T) {
    patient := Patient{FirstName: "John", LastName: "Doe"}
    err := patient.Validate()
    assert.NoError(t, err)
}
```

### Mobile

| Framework | Purpose | Location |
|-----------|---------|----------|
| **Vitest** | Unit tests | `apps/mobile-*/src/lib/__tests__/` |
| **Jest** (via Expo) | Component tests | Mobile app directories |

---

## Test File Locations

### Web App (`apps/web/`)

| Pattern | Location | Example |
|---------|----------|---------|
| Co-located tests | Next to source files | `lib/utils.test.ts` |
| Component tests | `__tests__/` subdirs | `components/shared/layout/__tests__/layout-spacing.test.tsx` |
| Integration tests | `src/test/integration/` | `test/integration/auth.test.ts` |
| Security tests | `src/test/security/` | `test/security/phase22-security.test.ts` |
| Route tests | `src/test/` root | `test/billing-route-boundaries.test.ts` |
| Feature lib tests | Feature directories | `features/dashboard/lib/dashboard-control-tower.test.ts` |

**Current Test File Count:** ~40 test files in web app

### Backend (`services/backend/`)

| Pattern | Location | Example |
|---------|----------|---------|
| Co-located tests | Same package | `billing/billing_test.go` |
| Integration tests | `test/integration/` | `test/integration/auth/auth_flow_test.go` |
| Test fixtures | `test/integration/fixtures/` | `test/integration/fixtures/tokens.go` |

**Current Test File Count:** ~30+ test files in Go backend

### File Naming Conventions

| Language | Pattern | Example |
|----------|---------|---------|
| TypeScript | `*.test.ts` | `token-manager.test.ts` |
| TypeScript React | `*.test.tsx` | `DashboardPageClient.test.tsx` |
| Go | `*_test.go` | `patient_test.go` |

---

## Test Patterns & Structure

### Vitest Test Structure

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('FeatureName', () => {
  // Setup/teardown
  beforeEach(() => {
    // Reset state before each test
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('SubFeature', () => {
    it('should do something specific', () => {
      // Arrange
      const input = { value: 42 };
      
      // Act
      const result = processInput(input);
      
      // Assert
      expect(result).toBe(84);
    });

    it('handles edge case', () => {
      // Edge case test
    });
  });
});
```

### Table-Driven Tests (TypeScript)

```typescript
describe('cn utility', () => {
  const testCases = [
    { name: 'merges classes', input: ['class1', 'class2'], expected: 'class1 class2' },
    { name: 'handles conditionals', input: ['base', true && 'active'], expected: 'base active' },
    { name: 'filters falsy', input: ['class1', null, undefined, 'class2'], expected: 'class1 class2' },
  ];

  testCases.forEach(({ name, input, expected }) => {
    it(name, () => {
      expect(cn(...input)).toBe(expected);
    });
  });
});
```

### Table-Driven Tests (Go)

```go
func TestInvoice_Validate(t *testing.T) {
    valid := Invoice{
        PatientID:   uuid.New(),
        InvoiceDate: "2026-02-28",
        Status:      InvoiceStatusDraft,
    }

    tests := []struct {
        name    string
        mod     func(*Invoice)
        wantErr bool
    }{
        {"valid invoice", func(inv *Invoice) {}, false},
        {"missing patient_id", func(inv *Invoice) { inv.PatientID = uuid.Nil }, true},
        {"negative total", func(inv *Invoice) { inv.TotalAmount = -1 }, true},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            inv := valid
            tt.mod(&inv)
            err := inv.Validate()
            if (err != nil) != tt.wantErr {
                t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
            }
        })
    }
}
```

### React Component Testing

```typescript
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { StatsBentoCards } from './StatsBentoCards';

describe('StatsBentoCards', () => {
  it('uses themed chart tokens for dashboard fills', () => {
    const { container } = render(<StatsBentoCards />);

    expect(container.innerHTML).toContain('bg-chart-1/85');
    expect(container.innerHTML).not.toContain('bg-foreground/75');
  });
});

// With mocking
describe('ProviderDashboard', () => {
  vi.mock('@/features/auth/context/TenantContext', () => ({
    useTenant: () => ({
      profile: { full_name: 'Dr. Asha Rao' },
      isLoading: false,
    }),
  }));

  it('renders clinical worklist', () => {
    render(<ProviderDashboard />);
    expect(screen.getByRole('heading', { name: 'Clinical worklist' })).toBeInTheDocument();
  });
});
```

### Integration Test Pattern

```typescript
// apps/web/src/test/integration/auth.test.ts
describe('Auth Integration', () => {
  describe('JWT Token Parsing', () => {
    it('should parse valid JWT payload', () => {
      const token = createMockToken({ sub: 'user_123' });
      const payload = parseJwtPayload(token);
      
      expect(payload?.sub).toBe('user_123');
    });

    it('should handle malformed tokens gracefully', () => {
      const malformedTokens = ['not.a.token', 'Bearer ', 'header.only'];
      
      malformedTokens.forEach(token => {
        expect(() => parseJwtPayload(token)).not.toThrow();
        expect(parseJwtPayload(token)).toBeNull();
      });
    });
  });
});
```

---

## Mocking Strategies

### Vitest Mocks

**Module Mocking (vi.mock):**
```typescript
// Hoisted mocks - declared at module level
const createSupabaseClientMock = vi.hoisted(() => vi.fn());

vi.mock('@supabase/supabase-js', () => ({
  createClient: createSupabaseClientMock,
}));

describe('auth tests', () => {
  beforeEach(() => {
    vi.resetModules();
    createSupabaseClientMock.mockReset();
  });

  it('handles session errors', async () => {
    createSupabaseClientMock.mockReturnValue({
      auth: { getSession: vi.fn().mockResolvedValue({ error: { code: 'refresh_token_not_found' } }) },
    });

    const { supabase } = await import('./token');
    const result = await supabase.auth.getSession();
    expect(result.error).toBeNull();
  });
});
```

**Function/Spy Mocking:**
```typescript
const listener = vi.fn();
tokenManager.subscribe(listener);
tokenManager.setSession(mockSession);

expect(listener).toHaveBeenCalledWith(expect.objectContaining({
  type: 'token_refreshed',
}));

// Cleanup
const unsubscribe = tokenManager.subscribe(listener);
unsubscribe();
```

**Timer Mocking:**
```typescript
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it('schedules refresh before token expires', () => {
  tokenManager.setSession(session);
  vi.advanceTimersByTime(5 * 60 * 1000 + 100);
  
  expect(listener).toHaveBeenCalledWith(expect.objectContaining({
    type: 'token_expired',
  }));
});
```

**Window/DOM Mocking:**
```typescript
// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })),
});

// Simulate client/server environment
const originalWindow = global.window;
global.window = {} as Window & typeof globalThis;  // Client
global.window = undefined;  // Server
```

### Go Mocks

**Interface-based Mocking:**
```go
// Create mock implementations
mockRepo := &mockPatientRepository{
    patients: map[string]*Patient{
        "patient-1": {ID: uuid.New(), FirstName: "John"},
    },
}

// Inject into service
service := &Service{repo: mockRepo}
```

**Test Fixtures:**
```go
// services/backend/test/integration/fixtures/tokens.go
func CreateTestToken(userID string, tenantID string) string {
    // Generate test JWT
}

func CreateTestPatient() *patients.Patient {
    return &patients.Patient{
        ID:        uuid.New(),
        FirstName: "Test",
        LastName:  "Patient",
    }
}
```

---

## Coverage Approach

### Current Test Coverage

| Area | Files | Tests | Notes |
|------|-------|-------|-------|
| Web Unit Tests | ~40 files | ~218 tests | Vitest |
| Go Unit Tests | ~30 files | ~200+ tests | Go test |
| Integration Tests | 5 files | ~50 tests | Auth, routing, security |
| E2E Tests | Minimal | N/A | Playwright configured |

### Coverage Priorities

**High Priority (Business Critical):**
- Authentication/authorization flows
- Patient data operations
- Billing calculations (GST, amounts)
- Multi-tenant isolation
- Appointment scheduling logic

**Medium Priority:**
- UI component rendering
- Dashboard data transformations
- Form validation
- API response mapping

**Lower Priority:**
- Styling/snapshot tests
- Third-party integration wrappers
- Configuration parsing

### Running Tests

```bash
# Web app tests
pnpm --filter @khanect/web exec vitest run

# Web with coverage
pnpm --filter @khanect/web exec vitest run --coverage

# Specific test file
pnpm --filter @khanect/web exec vitest run src/lib/auth/token-manager.test.ts

# Go backend tests
cd services/backend && go test ./...

# Go with coverage
go test -cover ./...
go test -coverprofile=coverage.out ./...
go tool cover -html=coverage.out

# Full test suite
pnpm test:run
```

### Coverage Configuration

```typescript
// vitest.config.ts
coverage: {
  provider: 'v8',
  reporter: ['text', 'json', 'html'],
  exclude: [
    '**/node_modules/**',
    '**/dist/**',
    '**/.next/**',
    '**/*.config.*',
    '**/types/**',
    '**/test/**',        // Exclude test helpers
    '**/*.d.ts',         // Exclude type definitions
  ],
}
```

---

## Known Coverage Gaps

### Current Gaps (As of 2026-03-18)

| Area | Gap | Priority | Tracking |
|------|-----|----------|----------|
| **Mobile apps** | Limited test coverage | High | `apps/mobile-*/` |
| **tRPC routers** | Router integration tests | High | `server/trpc/routers/` |
| **OpenFGA authorization** | Policy enforcement tests | High | `lib/auth/openfga.ts` |
| **Database layer** | Repository tests | Medium | Supabase RLS policies |
| **Real-time features** | WebSocket/Supabase Realtime | Medium | Live updates |
| **File uploads** | Chunked upload logic | Medium | `lib/mobile/upload/` |
| **AI/Agent features** | Voice pipeline, STT/TTS | Low | `services/backend/agent/` |
| **E2E flows** | Critical user journeys | High | Playwright needed |

### Specific Untested Modules

```
# Web app - needs tests
apps/web/src/server/trpc/routers/*.ts    # tRPC procedures
apps/web/src/lib/abdm/adapter.ts         # ABDM integration
apps/web/src/lib/compliance/             # Audit logging, consent
apps/web/src/lib/jobs/                   # Background jobs
apps/web/src/lib/notifications/          # Push notifications

# Backend - needs tests
services/backend/abdm/*.go               # ABDM FHIR mapping
services/backend/reports/*.go            # Reporting service
services/backend/observability/          # Metrics, alerts
```

### Testing TODOs

**Priority 1 (Security/Compliance):**
- [ ] OpenFGA authorization decision coverage
- [ ] Tenant isolation verification tests
- [ ] PII masking in error messages
- [ ] Audit log emission verification

**Priority 2 (Business Logic):**
- [ ] Complete billing calculation edge cases
- [ ] Appointment conflict resolution
- [ ] Inventory stock management
- [ ] Insurance claim status transitions

**Priority 3 (Integration):**
- [ ] Supabase RLS policy testing
- [ ] tRPC error handling paths
- [ ] Redis caching layer
- [ ] Webhook handlers

---

## Test Quality Guidelines

### Good Test Characteristics

1. **Fast**: Unit tests < 100ms
2. **Isolated**: No dependencies on other tests
3. **Repeatable**: Same result every run
4. **Self-verifying**: Clear pass/fail
5. **Timely**: Written with or before code

### Anti-Patterns to Avoid

```typescript
// ❌ Don't test implementation details
it('sets internal state', () => {
  component.setState({ count: 5 });  // Bad
});

// ✅ Test behavior
it('increments count when clicked', () => {
  fireEvent.click(button);
  expect(screen.getByText('Count: 1')).toBeInTheDocument();
});

// ❌ Don't mock what you don't own (without caution)
vi.mock('some-library', ...);  // Can hide real bugs

// ❌ Don't have conditional assertions
if (condition) {
  expect(result).toBe('a');
} else {
  expect(result).toBe('b');
}

// ✅ Use separate tests or table-driven
test.each([
  [true, 'a'],
  [false, 'b'],
])('handles condition %s', (condition, expected) => { });
```

### Assertion Style

```typescript
// Prefer specific assertions
expect(element).toBeInTheDocument();
expect(element).toHaveTextContent('Expected');
expect(element).toHaveClass('active');
expect(mockFn).toHaveBeenCalledWith(expectedArg);

// Avoid generic truthy checks
expect(element).toBeTruthy();  // Less informative
```

---

## CI/CD Integration

### Pre-commit Checks

```bash
# Run before committing
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web run lint
```

### Nx Affected Tests

```bash
# Run tests for affected projects
pnpm nx affected -t test

# Run all tests
pnpm nx run-many -t test --all
```

---

*Last updated: 2026-03-18*
*Total web tests: 218+
*Total Go tests: 200+*
