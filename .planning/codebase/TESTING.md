# Khanect Omni Health - Testing Guide
Last Updated: 2026-02-26


## Current State

**Status**: No automated testing infrastructure is currently implemented.

```
# Root package.json scripts - NO TEST SCRIPT
{
  "scripts": {
    "dev": "bun run --filter @khanect/web dev",
    "build": "bun run --filter '*' build",
    "lint": "eslint",
    "typecheck": "bun run --filter '*' typecheck"
    // Missing: "test", "test:watch", "test:e2e"
  }
}
```

## Recommended Testing Stack

### Unit/Integration Tests

| Tool | Purpose | Installation |
|------|---------|--------------|
| **Vitest** | Test runner | `bun add -D vitest` |
| **@testing-library/react** | React component testing | `bun add -D @testing-library/react` |
| **@testing-library/jest-dom** | DOM assertions | `bun add -D @testing-library/jest-dom` |
| **happy-dom** or **jsdom** | DOM environment | `bun add -D happy-dom` |
| **@testing-library/user-event** | User interactions | `bun add -D @testing-library/user-event` |

### E2E Tests

| Tool | Purpose | Installation |
|------|---------|--------------|
| **Playwright** | End-to-end testing | `bun add -D @playwright/test` |

### API Testing

| Tool | Purpose | Notes |
|------|---------|-------|
| **Vitest** | API route testing | Test directly against route handlers |
| **supertest** | HTTP assertions | Alternative for API testing |

## Proposed Directory Structure

```
apps/web/
├── src/
│   ├── features/
│   │   └── auth/
│   │       ├── components/
│   │       │   └── LoginForm.tsx
│   │       ├── lib/
│   │       └── __tests__/              # Feature-level tests
│   │           ├── LoginForm.test.tsx
│   │           └── auth-helpers.test.ts
│   └── lib/
│       ├── utils.ts
│       └── utils.test.ts               # Co-located tests
├── __tests__/                          # Integration tests
│   ├── api/
│   │   ├── patients.test.ts
│   │   └── auth.test.ts
│   └── e2e/
│       ├── auth.spec.ts
│       └── patient-workflow.spec.ts
├── vitest.config.ts
├── playwright.config.ts
└── test-setup.ts

apps/mobile-patient/
└── src/
    └── components/
        └── __tests__/
            └── Button.test.tsx

packages/shared/
└── src/
    └── validators/
        └── validators.test.ts
```

## Testing Patterns

### 1. Component Testing

```typescript
// apps/web/src/components/ui/__tests__/Button.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '../button'

describe('Button', () => {
  it('renders with default variant', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument()
  })

  it('handles click events', async () => {
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Click me</Button>)
    
    await userEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('renders as child component when asChild is true', () => {
    render(
      <Button asChild>
        <a href="/link">Link Button</a>
      </Button>
    )
    expect(screen.getByRole('link')).toBeInTheDocument()
  })
})
```

### 2. Hook Testing

```typescript
// apps/web/src/features/auth/hooks/__tests__/useTenant.test.tsx
import { renderHook } from '@testing-library/react'
import { TenantProvider } from '../context/TenantContext'
import { useTenant } from '../hooks/useTenant'

const wrapper = ({ children }) => (
  <TenantProvider>{children}</TenantProvider>
)

describe('useTenant', () => {
  it('returns tenant context', () => {
    const { result } = renderHook(() => useTenant(), { wrapper })
    expect(result.current.isLoading).toBe(true)
  })

  it('throws when used outside provider', () => {
    expect(() => renderHook(() => useTenant())).toThrow(
      'useTenant must be used within a TenantProvider'
    )
  })
})
```

### 3. API Route Testing

```typescript
// apps/web/src/app/api/v1/mobile/patients/__tests__/route.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '../route'
import { createClient } from '@/lib/supabase/server'

vi.mock('@/lib/supabase/server')

describe('GET /api/v1/mobile/patients', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 401 when not authenticated', async () => {
    vi.mocked(createClient).mockResolvedValue({
      auth: { getUser: () => ({ data: { user: null }, error: new Error() }) }
    } as any)

    const response = await GET(new Request('http://localhost'))
    expect(response.status).toBe(401)
  })

  it('returns paginated patients for authenticated user', async () => {
    const mockPatients = [{ id: '1', first_name: 'John' }]
    
    vi.mocked(createClient).mockResolvedValue({
      auth: { getUser: () => ({ data: { user: { id: 'user-1' } }, error: null }) },
      from: () => ({
        select: () => ({
          eq: () => ({
            order: () => ({
              range: () => Promise.resolve({ data: mockPatients, count: 1 })
            })
          })
        })
      })
    } as any)

    const response = await GET(new Request('http://localhost?limit=10'))
    const data = await response.json()
    
    expect(response.status).toBe(200)
    expect(data.data).toEqual(mockPatients)
    expect(data.total).toBe(1)
  })
})
```

### 4. Zod Schema Testing

```typescript
// packages/shared/src/validators/__tests__/index.test.ts
import { describe, it, expect } from 'vitest'
import { createPatientSchema, loginSchema } from '../index'

describe('createPatientSchema', () => {
  it('validates valid patient data', () => {
    const validData = {
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com'
    }
    expect(() => createPatientSchema.parse(validData)).not.toThrow()
  })

  it('rejects missing required fields', () => {
    const invalidData = { first_name: '', last_name: '' }
    expect(() => createPatientSchema.parse(invalidData)).toThrow()
  })

  it('validates email format', () => {
    const invalidEmail = {
      first_name: 'John',
      last_name: 'Doe',
      email: 'not-an-email'
    }
    expect(() => createPatientSchema.parse(invalidEmail)).toThrow('email')
  })
})
```

### 5. E2E Testing with Playwright

```typescript
// apps/web/__tests__/e2e/auth.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('user can log in', async ({ page }) => {
    await page.goto('/login')
    
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    
    await expect(page).toHaveURL('/dashboard')
    await expect(page.locator('text=Welcome')).toBeVisible()
  })

  test('shows error for invalid credentials', async ({ page }) => {
    await page.goto('/login')
    
    await page.fill('input[name="email"]', 'wrong@example.com')
    await page.fill('input[name="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')
    
    await expect(page.locator('text=Invalid credentials')).toBeVisible()
  })
})

test.describe('Patient Workflow', () => {
  test('provider can view patient list', async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.fill('input[name="email"]', 'provider@hospital.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    
    // Navigate to patients
    await page.click('text=Patients')
    await expect(page).toHaveURL('/patients')
    await expect(page.locator('[data-testid="patient-list"]')).toBeVisible()
  })
})
```

## Configuration Templates

### Vitest Configuration

```typescript
// apps/web/vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', '__tests__/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        '**/*.d.ts',
        '**/*.config.*',
      ]
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@khanect/shared': path.resolve(__dirname, '../../packages/shared/dist')
    }
  }
})
```

### Test Setup File

```typescript
// apps/web/test-setup.ts
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn()
  }),
  useSearchParams: () => new URLSearchParams()
}))

// Mock next/headers for server components
vi.mock('next/headers', () => ({
  cookies: () => ({
    getAll: () => [],
    set: vi.fn()
  })
}))
```

### Playwright Configuration

```typescript
// apps/web/playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './__tests__/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] }
    }
  ],
  webServer: {
    command: 'bun run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI
  }
})
```

## Testing Scripts

Add to root `package.json`:

```json
{
  "scripts": {
    "test": "bun run --filter '*' test",
    "test:watch": "bun run --filter '*' test:watch",
    "test:e2e": "bun run --filter @khanect/web test:e2e",
    "test:coverage": "bun run --filter '*' test:coverage"
  }
}
```

Add to `apps/web/package.json`:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test"
  }
}
```

## Critical Test Paths

### Priority 1: Patient Safety
1. **Patient data access** - Verify RLS policies
2. **Consent verification** - Ensure consent checks
3. **Audit logging** - Verify all actions logged
4. **Authentication** - Secure session handling

### Priority 2: Core Workflows
1. **Appointment booking** - End-to-end flow
2. **Patient registration** - Form validation, data storage
3. **Provider rounds** - Scan-to-chart workflow
4. **Task management** - CRUD operations

### Priority 3: Compliance
1. **ABDM integration** - Consent flows
2. **Data export** - Patient data portability
3. **Audit trail** - Immutable logging
4. **DPDP compliance** - Purpose limitation

## Testing Checklist

### Before First Release
- [ ] Unit tests for all Zod validators
- [ ] Component tests for critical UI components
- [ ] API route tests for all `/api/v1/*` endpoints
- [ ] E2E tests for login flow
- [ ] E2E tests for patient registration
- [ ] E2E tests for appointment booking
- [ ] Mock Supabase for tests
- [ ] CI pipeline with test execution

### Ongoing
- [ ] Maintain >70% code coverage
- [ ] Test all new features
- [ ] Update tests for changed features
- [ ] Regular E2E test runs

