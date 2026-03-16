# Khanect OMNI - Testing Standards

> **Comprehensive testing guidelines for the Khanect OMNI Health platform.**
> This document defines testing frameworks, organization patterns, test structure, mocking strategies, and coverage requirements.

---

## Table of Contents

1. [Framework Overview](#1-framework-overview)
2. [Test Organization](#2-test-organization)
3. [Test Commands](#3-test-commands)
4. [Test Structure](#4-test-structure)
5. [Mocking Patterns](#5-mocking-patterns)
6. [Coverage Requirements](#6-coverage-requirements)
7. [Test Types by Location](#7-test-types-by-location)
8. [Writing Effective Tests](#8-writing-effective-tests)
9. [Examples by Type](#9-examples-by-type)

---

## 1. Framework Overview

### Vitest (Frontend)

**Version:** 4.x

**Configuration:** `vitest.config.ts` (root)

```typescript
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

### Go Testing (Backend)

**Location:** `services/backend/`

Standard Go testing with `testing` package:

```bash
# Run all Go tests
cd services/backend && go test ./...

# Run specific package tests
cd services/backend && go test ./patients/...

# Run with verbose output
cd services/backend && go test -v ./appointments/...
```

### Test Summary (Current State)

| Component | Files | Tests | Status |
|-----------|-------|-------|--------|
| Web (Vitest) | 39 files | 218 tests | ✅ Passing |
| Mobile Patient | 2 files | - | ⚠️ Gaps |
| Mobile Staff | 4 files | - | ⚠️ Gaps |
| Shared Package | 4 files | - | ✅ Passing |
| Backend Go | 37 files | - | ✅ Passing |
| Agent Service | 22 files + 14 test files | - | ✅ Passing |

---

## 2. Test Organization

### Test File Locations

```
apps/web/src/
├── __tests__/                    # Integration tests
│   ├── lib/
│   │   └── auth/
│   │       └── token-manager.test.ts
│   └── integration/
│       ├── auth.test.ts
│       └── routing.test.ts
├── components/
│   └── ui/
│       ├── color-migration-scope.test.ts
│       └── responsive-chart-container.test.tsx
├── features/
│   ├── dashboard/
│   │   └── hooks/
│   │       ├── useDashboardControlTowerData.test.ts
│   │       └── useTimelineEvents.test.ts
│   │   └── lib/
│   │       ├── dashboard-control-tower.test.ts
│   │       └── timeline-events.test.ts
│   ├── fulfillment/
│   │   └── lib/
│   │       ├── board-adapter.test.ts
│   │       └── board-domain.test.ts
│   ├── settings/
│   │   └── hooks/
│   │       └── useColorTheme.test.ts
│   └── statistics/
│       └── lib/
│           └── statistics-route-state.test.ts
├── lib/
│   ├── abdm/
│   │   └── fhir-mapper.test.ts
│   ├── auth/
│   │   ├── openfga.test.ts
│   │   └── token.test.ts
│   ├── mobile/
│   │   ├── openfga-caller-context.test.ts
│   │   └── rate-limit.test.ts
│   ├── schedule/
│   │   ├── authorization.test.ts
│   │   └── mapper.test.ts
│   ├── supabase/
│   │   └── client.test.ts
│   └── utils.test.ts
└── test/                        # Cross-cutting tests
    ├── billing-route-boundaries.test.ts
    ├── icon-migration.test.ts
    ├── next-config.test.ts
    ├── recharts-container-usage.test.ts
    ├── security/
    │   └── phase22-security.test.ts
    └── statistics-route-boundaries.test.ts

services/backend/
├── agent/                       # AI agent service
│   ├── api_test.go
│   ├── audio/
│   │   └── encoder_test.go
│   ├── booking_test.go
│   ├── booking_confirmation_service_test.go
│   ├── circuit_breaker_test.go
│   ├── confirmation_test.go
│   ├── context_manager_test.go
│   ├── genkit_test.go
│   ├── language_detector_test.go
│   ├── notification_test.go
│   ├── notification_queue_test.go
│   ├── query_test.go
│   ├── query_api_test.go
│   ├── safety_test.go
│   ├── stt_client_test.go
│   ├── tools_test.go
│   ├── triage_test.go
│   ├── tts_client_test.go
│   ├── types_test.go
│   ├── voice_gateway_test.go
│   └── voice_session_test.go
├── appointments/
│   └── appointment_test.go
├── auth/
│   ├── middleware_test.go
│   ├── security_test.go
│   └── validation_test.go
├── billing/
│   └── billing_test.go
├── inventory/
│   └── inventory_test.go
├── jobs/
│   ├── repository_test.go
│   └── worker_test.go
├── patients/
│   └── patient_test.go
├── rbac/
│   └── rbac_test.go
├── reports/
│   └── reports_test.go
├── security/
│   └── redis_client_test.go
├── tenant/
│   ├── security_test.go
│   └── tenant_test.go
└── test/
    └── integration/
        └── auth/
            └── auth_flow_test.go
```

### Naming Conventions

| Type | Pattern | Example |
|------|---------|---------|
| Unit test file | `*.test.ts` | `utils.test.ts` |
| Go test file | `*_test.go` | `patient_test.go` |
| Test suite | `describe('ModuleName', ...)` | `describe('cn utility', ...)` |
| Test case | `it('should ...', ...)` | `it('should merge class names', ...)` |
| Test group | `describe('Feature', ...)` | `describe('JWT Token Parsing', ...)` |

---

## 3. Test Commands

### Root-Level Commands

```bash
# Run all tests
pnpm test

# Run tests once (CI mode)
pnpm test:run

# Run tests with coverage
pnpm test:coverage

# Run full verification gate
pnpm nx run-many -t lint,typecheck,test,build --all
```

### Web-Specific Commands

```bash
# Web unit tests (39 files, 218 tests)
pnpm --filter @khanect/web exec vitest run

# Web tests with watch mode (development)
pnpm --filter @khanect/web exec vitest

# Web tests with coverage
pnpm --filter @khanect/web exec vitest run --coverage
```

### Backend Commands

```bash
# All Go tests
cd services/backend && go test ./...

# Specific package
cd services/backend && go test ./agent/...

# With coverage
cd services/backend && go test -cover ./...

# Verbose output
cd services/backend && go test -v ./patients/...
```

### Mobile Commands

```bash
# Mobile patient tests
pnpm nx run mobile-patient:test

# Mobile staff tests
pnpm nx run mobile-staff:test
```

---

## 4. Test Structure

### AAA Pattern (Arrange-Act-Assert)

```typescript
// apps/web/src/lib/utils.test.ts
describe('cn (className utility)', () => {
  it('should merge class names correctly', () => {
    // Arrange
    const classNames = ['class1', 'class2']
    
    // Act
    const result = cn(...classNames)
    
    // Assert
    expect(result).toBe('class1 class2')
  })

  it('should handle conditional class names', () => {
    // Arrange
    const isActive = true
    const isDisabled = false
    
    // Act
    const result = cn(
      'base-class',
      isActive && 'active',
      isDisabled && 'disabled'
    )
    
    // Assert
    expect(result).toBe('base-class active')
  })
})
```

### Test Hooks

```typescript
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

describe('Token Manager', () => {
  beforeEach(() => {
    // Setup before each test
    getClientTokenManager().clearSession()
  })

  afterEach(() => {
    // Cleanup after each test
    getClientTokenManager().clearSession()
    vi.restoreAllMocks()
  })

  it('should manage token lifecycle', () => {
    // Test implementation
  })
})
```

### Table-Driven Tests

```typescript
// TypeScript equivalent of Go's table-driven tests
describe('Error categorization', () => {
  const testCases = [
    { status: 401, expected: 'auth' },
    { status: 403, expected: 'auth' },
    { status: 400, expected: 'validation' },
    { status: 422, expected: 'validation' },
    { status: 500, expected: 'api' },
    { status: 408, expected: 'timeout' },
  ]

  testCases.forEach(({ status, expected }) => {
    it(`should categorize status ${status} as ${expected}`, () => {
      const result = determineErrorCategory({ status })
      expect(result).toBe(expected)
    })
  })
})
```

---

## 5. Mocking Patterns

### Vitest Mocking

#### Function Mocks

```typescript
import { describe, it, expect, vi } from 'vitest'

// Basic mock
const mockFn = vi.fn()
mockFn.mockReturnValue('mocked value')

// Mock with implementation
const mockFn = vi.fn((x: number) => x * 2)

// Mock resolved/rejected values
const asyncMock = vi.fn().mockResolvedValue('success')
const asyncMock = vi.fn().mockRejectedValue(new Error('failed'))
```

#### Module Mocks

```typescript
// apps/web/src/lib/auth/openfga.test.ts
import { vi } from 'vitest'

// Hoisted mocks (executed before imports)
const logAuditEventMock = vi.hoisted(() => vi.fn().mockResolvedValue(undefined))
const getCorrelationIdMock = vi.hoisted(() => vi.fn(() => 'corr_test123'))

vi.mock('@/lib/compliance/audit/audit-logger', () => ({
  logAuditEvent: logAuditEventMock,
}))

vi.mock('@/lib/errors/correlation', () => ({
  getCorrelationId: getCorrelationIdMock,
}))

import { authorizeAccess } from '@/lib/auth/openfga'

describe('authorizeAccess', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    logAuditEventMock.mockClear()
  })
})
```

#### Global Fetch Mock

```typescript
// Mock fetch API
function mockOpenFgaCheck(allowed: boolean) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ allowed }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  )
}

// Usage
it('should handle OpenFGA response', async () => {
  mockOpenFgaCheck(true)
  const result = await authorizeAccess(input)
  expect(result.allowed).toBe(true)
})
```

### Go Mocking

#### Interface-Based Mocks

```go
// Define interface for testability
type TenantProvider interface {
	GetTenant(ctx context.Context, id string) (*Tenant, error)
}

// Production implementation
type DBTenantProvider struct {
	db *sql.DB
}

// Mock implementation for tests
type MockTenantProvider struct {
	GetTenantFunc func(ctx context.Context, id string) (*Tenant, error)
}

func (m *MockTenantProvider) GetTenant(ctx context.Context, id string) (*Tenant, error) {
	return m.GetTenantFunc(ctx, id)
}
```

---

## 6. Coverage Requirements

### Current Coverage (2026-03-16)

| Area | Coverage | Target | Status |
|------|----------|--------|--------|
| Web - Unit Tests | ~75% | 80% | ⚠️ Near target |
| Web - Integration | ~60% | 70% | ⚠️ Gaps |
| Backend - Core Services | ~70% | 75% | ⚠️ Near target |
| Backend - Agent Service | ~65% | 75% | ⚠️ Gaps |
| Mobile Patient | ~30% | 60% | ❌ Major gaps |
| Mobile Staff | ~40% | 60% | ❌ Major gaps |
| Shared Package | ~80% | 80% | ✅ At target |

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
    '**/test/**',        // Test utilities
    '**/*.d.ts',         // Type definitions
  ],
  thresholds: {
    lines: 70,
    functions: 70,
    branches: 60,
    statements: 70,
  },
}
```

### Priority Areas for Coverage

1. **Critical Business Logic:**
   - `apps/web/src/lib/auth/openfga.ts`
   - `apps/web/src/lib/schedule/service.ts`
   - `services/backend/patients/patient.go`
   - `services/backend/appointments/appointment.go`

2. **Security-Critical:**
   - `apps/web/src/lib/auth/jwt.ts`
   - `apps/web/src/lib/auth/token-manager.ts`
   - `services/backend/auth/middleware.go`

3. **Error Handling:**
   - `apps/web/src/lib/errors/*.ts`
   - Circuit breaker patterns
   - Retry logic

---

## 7. Test Types by Location

### Unit Tests (Alongside Source)

```typescript
// apps/web/src/lib/utils.ts
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// apps/web/src/lib/utils.test.ts
import { describe, it, expect } from 'vitest'
import { cn } from './utils'

describe('cn (className utility)', () => {
  it('should merge class names correctly', () => {
    const result = cn('class1', 'class2')
    expect(result).toBe('class1 class2')
  })
})
```

### Integration Tests (`__tests__/`)

```typescript
// apps/web/src/__tests__/lib/auth/token-manager.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { getClientTokenManager } from '@/lib/auth/token-manager'

describe('Token Manager Integration', () => {
  beforeEach(() => {
    getClientTokenManager().clearSession()
  })

  afterEach(() => {
    getClientTokenManager().clearSession()
  })

  it('should persist tokens across operations', () => {
    const tokenManager = getClientTokenManager()
    const mockSession = createMockSession()
    
    tokenManager.setSession(mockSession)
    expect(tokenManager.getAccessToken()).toBe(mockSession.access_token)
  })
})
```

### E2E Tests (Playwright)

```typescript
// apps/web/e2e/auth.spec.ts
import { test, expect } from '@playwright/test'

test('user can sign in', async ({ page }) => {
  await page.goto('/login')
  await page.fill('[name="email"]', 'test@example.com')
  await page.fill('[name="password"]', 'password123')
  await page.click('button[type="submit"]')
  
  await expect(page).toHaveURL('/dashboard')
  await expect(page.locator('h1')).toContainText('Dashboard')
})
```

### Go Tests (`*_test.go`)

```go
// services/backend/patients/patient_test.go
package patients

import (
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestPatient_Validate(t *testing.T) {
	tests := []struct {
		name    string
		patient Patient
		wantErr bool
	}{
		{
			name: "Valid patient",
			patient: Patient{
				FirstName: "John",
				LastName:  "Doe",
				Phone:     "+911234567890",
				Gender:    "male",
			},
			wantErr: false,
		},
		{
			name: "Missing first name",
			patient: Patient{
				LastName: "Doe",
				Phone:    "+911234567890",
				Gender:   "male",
			},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.patient.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}
```

---

## 8. Writing Effective Tests

### Test Independence

```typescript
// ✅ Good - Each test is independent
describe('Schedule Service', () => {
  beforeEach(() => {
    // Reset state before each test
    resetScheduleStore()
  })

  it('should create appointment', async () => {
    // Test implementation
  })

  it('should update appointment', async () => {
    // Test implementation - fresh state
  })
})
```

### Test Descriptions

```typescript
// ✅ Good - Clear, descriptive names
describe('Appointment scheduling', () => {
  it('should create a new appointment when slot is available', () => { })
  it('should reject appointment creation when slot is occupied', () => { })
  it('should send notification to patient after booking', () => { })
})

// ❌ Bad - Vague names
describe('Schedule', () => {
  it('works', () => { })
  it('handles errors', () => { })
})
```

### Testing Edge Cases

```typescript
describe('JWT Token Parsing', () => {
  it('should parse valid JWT payload', () => {
    const token = createMockToken({ sub: 'user_123' })
    expect(parseJwtPayload(token)).toHaveProperty('sub', 'user_123')
  })

  it('should return null for invalid token format', () => {
    expect(parseJwtPayload('invalid')).toBeNull()
    expect(parseJwtPayload('')).toBeNull()
    expect(parseJwtPayload('one.two')).toBeNull()
  })

  it('should handle tokens with special characters', () => {
    const token = createMockToken({ 
      email: 'test+special@example.com',
      name: 'User with "quotes"'
    })
    const payload = parseJwtPayload(token)
    expect(payload?.email).toBe('test+special@example.com')
  })
})
```

### Avoid Testing Implementation Details

```typescript
// ❌ Bad - Testing implementation
it('should call setState with correct arguments', () => {
  const setState = vi.fn()
  useCustomHook({ setState })
  expect(setState).toHaveBeenCalledWith({ loading: true })
})

// ✅ Good - Testing behavior
it('should show loading state while fetching', () => {
  const { result } = renderHook(() => useCustomHook())
  expect(result.current.isLoading).toBe(true)
})
```

---

## 9. Examples by Type

### Component Test Example

```typescript
// apps/web/src/components/ui/button.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from './button'

describe('Button', () => {
  it('should render with default variant', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button')).toHaveTextContent('Click me')
  })

  it('should apply variant classes', () => {
    render(<Button variant="destructive">Delete</Button>)
    const button = screen.getByRole('button')
    expect(button.className).toContain('destructive')
  })

  it('should handle click events', () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Click</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledOnce()
  })

  it('should be disabled when loading', () => {
    render(<Button disabled>Loading</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })
})
```

### Hook Test Example

```typescript
// apps/web/src/features/dashboard/hooks/useColorTheme.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useColorTheme } from './useColorTheme'

describe('useColorTheme', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('should default to emerald theme', () => {
    const { result } = renderHook(() => useColorTheme())
    expect(result.current.theme).toBe('emerald')
  })

  it('should set theme', () => {
    const { result } = renderHook(() => useColorTheme())
    
    act(() => {
      result.current.setTheme('sky')
    })
    
    expect(result.current.theme).toBe('sky')
    expect(localStorage.getItem('theme')).toBe('sky')
  })
})
```

### Service Test Example

```typescript
// apps/web/src/lib/auth/openfga.test.ts
describe('authorizeAccess', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    restoreOpenFgaEnv()
  })

  it('returns fallback allow when mode is disabled', async () => {
    clearOpenFgaEnv()
    process.env.OPENFGA_ENFORCEMENT_MODE = 'disabled'
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    const decision = await authorizeAccess(createInput())

    expect(decision).toEqual({
      allowed: true,
      mode: 'disabled',
      source: 'fallback',
      reason: 'openfga_disabled',
    })
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('denies in enforce mode when OpenFGA denies', async () => {
    configureOpenFga('enforce')
    mockOpenFgaCheck(false)

    const decision = await authorizeAccess(createInput())

    expect(decision).toEqual({
      allowed: false,
      mode: 'enforce',
      source: 'openfga',
      reason: 'openfga_denied',
    })
  })
})
```

### Go Domain Model Test

```go
// services/backend/appointments/appointment_test.go
package appointments

import (
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestAppointment_Validate(t *testing.T) {
	valid := Appointment{
		PatientID:       uuid.New(),
		ProviderID:      uuid.New(),
		ScheduledAt:     time.Now().Add(time.Hour),
		DurationMinutes: 30,
		Status:          StatusScheduled,
	}

	tests := []struct {
		name    string
		mod     func(*Appointment)
		wantErr bool
	}{
		{"valid appointment", func(a *Appointment) {}, false},
		{"missing patient_id", func(a *Appointment) { a.PatientID = uuid.Nil }, true},
		{"duration too short", func(a *Appointment) { a.DurationMinutes = 2 }, true},
		{"invalid status", func(a *Appointment) { a.Status = "invalid" }, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			a := valid
			tt.mod(&a)
			err := a.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestIsValidTransition(t *testing.T) {
	tests := []struct {
		from, to AppointmentStatus
		valid    bool
	}{
		{StatusScheduled, StatusConfirmed, true},
		{StatusScheduled, StatusCancelled, true},
		{StatusScheduled, StatusCompleted, false},
		{StatusCompleted, StatusScheduled, false},
	}

	for _, tt := range tests {
		name := string(tt.from) + "->" + string(tt.to)
		t.Run(name, func(t *testing.T) {
			if got := IsValidTransition(tt.from, tt.to); got != tt.valid {
				t.Errorf("IsValidTransition(%s, %s) = %v, want %v", tt.from, tt.to, got, tt.valid)
			}
		})
	}
}

func TestAppointment_IsConflicting(t *testing.T) {
	provider := uuid.New()
	base := time.Date(2026, 2, 28, 10, 0, 0, 0, time.UTC)

	a1 := &Appointment{
		ProviderID:  provider,
		ScheduledAt: base,
		EndsAt:      base.Add(30 * time.Minute),
	}

	tests := []struct {
		name     string
		other    *Appointment
		conflict bool
	}{
		{"overlapping", &Appointment{ProviderID: provider, ScheduledAt: base.Add(15 * time.Minute), EndsAt: base.Add(45 * time.Minute)}, true},
		{"adjacent non-overlapping", &Appointment{ProviderID: provider, ScheduledAt: base.Add(30 * time.Minute), EndsAt: base.Add(60 * time.Minute)}, false},
		{"different provider", &Appointment{ProviderID: uuid.New(), ScheduledAt: base, EndsAt: base.Add(30 * time.Minute)}, false},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := a1.IsConflicting(tt.other); got != tt.conflict {
				t.Errorf("IsConflicting() = %v, want %v", got, tt.conflict)
			}
		})
	}
}
```

---

## Verification Checklist

Before committing tests:

- [ ] All new code has corresponding tests
- [ ] Tests follow AAA pattern (Arrange-Act-Assert)
- [ ] Test names are descriptive and specific
- [ ] Mocks are properly cleaned up (afterEach)
- [ ] Tests are independent and don't rely on execution order
- [ ] Edge cases are covered (null, empty, invalid input)
- [ ] Error scenarios are tested
- [ ] `pnpm test:run` passes
- [ ] `pnpm test:coverage` meets thresholds
- [ ] Go tests pass: `cd services/backend && go test ./...`
- [ ] No test.only or describe.only left in code

---

## Troubleshooting

### Common Issues

**1. Tests failing with "Cannot find module"**
```bash
# Solution: Ensure tsconfig paths are set
# Check vitest.config.ts resolve.alias matches tsconfig.json paths
```

**2. Async tests timing out**
```typescript
// Increase timeout for slow operations
it('should fetch large dataset', async () => {
  // test
}, 10000) // 10 second timeout
```

**3. Go tests failing with "no test files"**
```bash
# Ensure files follow *_test.go naming
# Ensure package declaration matches source files
```

---

*Last updated: 2026-03-16*
