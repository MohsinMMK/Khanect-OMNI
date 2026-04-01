# Testing Patterns

**Analysis Date:** 2026-03-31

## Test Framework

**Runner:**
- **Vitest** 4.1.2 - Primary test runner
- Config: `apps/web-vite/vitest.config.mjs` for the web app, with `vitest.config.ts` retained at the project root for repo-wide config
- Environment: `jsdom` for DOM testing, `happy-dom` for the web app test project
- Globals: Enabled (no need to import `describe`, `it`, `expect`)

**Assertion Library:**
- Vitest built-in assertions (`expect`)
- `@testing-library/jest-dom` 6.9.1 - DOM matchers

**Run Commands:**
```bash
pnpm vitest              # Run all tests in watch mode
pnpm vitest run          # Run all tests once
pnpm vitest run --coverage  # Run with coverage
pnpm test:run            # Alias via package.json
pnpm test:coverage       # Coverage report
pnpm --dir apps/web-vite exec vp test --configLoader native --config vitest.config.mjs --run  # Web Vite+ tests
```

## Test File Organization

**Location:**
- Co-located with source files
- Root `tests/` tree for cross-cutting, integration, and repo-wide checks
- App-local `src/**/__tests__/` and `app/**/__tests__/` directories where needed
- Naming: `*.test.ts` or `*.test.tsx`

**Examples:**
- `apps/web-vite/app/lib/auth/check.test.ts`
- `apps/web-vite/app/lib/config/runtime.test.ts`
- `services/backend/agent/booking_test.go`

**Structure:**
```
src/
├── utils.ts
├── utils.test.ts        # Co-located test
└── __tests__/           # Alternative: tests subdirectory
    └── complex.test.ts
```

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

  it('handles error case', () => {
    // Error test
  })
})
```

**Patterns:**
- `beforeEach` for mock cleanup
- Group related tests with `describe`
- Descriptive test names: "should [expected behavior]"

## Mocking

**Framework:** Vitest built-in mocking (`vi`)

**Patterns:**
```typescript
// Module mock
vi.mock('./openfga-client', () => ({
  getEffectiveMode: () => mockGetEffectiveMode(),
  isOpenFgaConfigured: () => mockIsOpenFgaConfigured(),
}))

// Function mock
const mockFn = vi.fn()
mockFn.mockReturnValue({ allowed: true })

// Mock reset
beforeEach(() => {
  vi.clearAllMocks()
})
```

**What to Mock:**
- External API calls
- Database queries in unit tests
- Auth/authorization checks
- Random generators for deterministic tests

**What NOT to Mock:**
- Internal utility functions (test the real thing)
- Simple data transformations

## Fixtures and Factories

**Test Data:**
- Inline fixtures in test files
- Minimal viable objects
- Use factories for complex objects

**Example:**
```typescript
const createMockPatient = (overrides = {}) => ({
  id: 'patient-123',
  name: 'Test Patient',
  tenantId: 'tenant-1',
  ...overrides,
})
```

**Location:**
- Inline in test file for simple cases
- Shared `fixtures/` directory for complex data

## Coverage

**Requirements:** None explicitly enforced

**View Coverage:**
```bash
pnpm vitest run --coverage
```

**Report Formats:**
- text (terminal output)
- json (for CI)
- html (visual report)

**Coverage Exclusions:**
- `node_modules/`
- `dist/`
- `.next/`
- `*.config.*`
- `types/` directories

## Test Types

**Unit Tests:**
- Scope: Single function/component
- Location: Co-located with source
- Tools: Vitest + @testing-library/react

**Integration Tests:**
- Scope: Multiple components/services
- Location: `apps/web-vite/app/lib/server-fns/*.test.ts`
- Tools: Vitest with actual service calls
- Web app test project uses `pool: 'threads'` to avoid Windows fork/spawn failures

**E2E Tests:**
- Framework: Playwright 1.58.2
- Status: no active Playwright config/spec suite is currently checked in
- Legacy references in the docs should be treated as historical until a `playwright.config.*` and `*.spec.ts` suite is added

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
import { userEvent } from '@testing-library/user-event'

it('renders and interacts', async () => {
  render(<Component />)
  await userEvent.click(screen.getByRole('button'))
  expect(screen.getByText('Result')).toBeInTheDocument()
})
```

**Go Testing:**
```go
func TestFunctionName(t *testing.T) {
    input := &Type{Field: "value"}
    result := Function(input)
    
    if result != expected {
        t.Fatalf("result = %v, want %v", result, expected)
    }
}
```

## Mobile Testing

**Framework:** Vitest (same as web)

**Test Files:**
- `apps/mobile-patient/src/**/*.test.ts` / `apps/mobile-patient/src/**/*.test.tsx`
- `apps/mobile-patient/src/**/__tests__/**`
- `apps/mobile-staff/src/**/*.test.ts` / `apps/mobile-staff/src/**/*.test.tsx`
- `apps/mobile-staff/src/**/__tests__/**`

**Coverage Areas:**
- Auth guards
- Token storage
- Sync workers
- Store logic

## Backend Testing

**Go Test Structure:**
```go
package service

import "testing"

func TestSpecificBehavior(t *testing.T) {
    // Arrange
    mock := &MockDependency{}
    service := NewService(mock)
    
    // Act
    result, err := service.Method(ctx, input)
    
    // Assert
    if err != nil {
        t.Fatalf("unexpected error: %v", err)
    }
    if result.Field != expected {
        t.Errorf("Field = %v, want %v", result.Field, expected)
    }
}
```

**Agent Tests:**
- Location: `services/backend/agent/*_test.go`
- Coverage: 32 test files for 40 source files
- Tests: Tools, safety, escalation, voice gateway, etc.

## Test Configuration

**Setup Files:**
- `apps/web-vite/src/test/setup.ts` - Global web-vite test setup

**Environment:**
- DOM: `jsdom` for DOM simulation
- Node: For server function tests

**Coverage Config:**
```typescript
// apps/web-vite/vitest.config.mjs
coverage: {
  provider: 'v8',
  reporter: ['text', 'json', 'html'],
  exclude: [
    '**/node_modules/**',
    '**/dist/**',
    // ...
  ],
}
```

---

*Testing analysis: 2026-03-31*
