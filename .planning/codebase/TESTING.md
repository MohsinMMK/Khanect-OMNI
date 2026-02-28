# Testing Patterns

**Analysis Date:** 2026-02-28

## Test Framework

**Runner:**
- Vitest v3.0.0
- Config: `vitest.config.ts` in workspace root and per-app (`apps/web/vitest.config.ts`, `apps/mobile-staff/vitest.config.ts`)
- Global test utilities enabled (`globals: true`)

**Assertion Library:**
- Vitest's built-in expect() assertion library
- Optional: `@testing-library/jest-dom` for DOM matchers

**Run Commands:**
```bash
npm run test              # Run all tests
npm run test:run          # Run tests once (CI mode)
vitest watch             # Watch mode (auto-rerun on changes)
vitest --coverage        # Generate coverage report
```

## Test File Organization

**Location:**
- Co-located with source: `src/lib/auth/token-manager.test.ts` next to `src/lib/auth/token-manager.ts`
- Alternative pattern: `src/__tests__/` directory for grouped tests (e.g., `src/__tests__/lib/auth/token-manager.test.ts`)
- Integration tests: `src/test/integration/` directory (e.g., `src/test/integration/auth.test.ts`)
- Security tests: `src/test/security/` directory (e.g., `src/test/security/phase22-security.test.ts`)

**Naming:**
- Test file suffix: `.test.ts` or `.test.tsx`
- One test file per source file; don't split test files
- Use feature/module name in filename: `board-domain.test.ts`, `token-manager.test.ts`

**Structure:**
```
apps/web/
├── src/
│   ├── lib/
│   │   ├── auth/
│   │   │   ├── token-manager.ts
│   │   │   └── token-manager.test.ts     # Co-located test
│   │   └── utils.ts
│   │   └── utils.test.ts
│   ├── __tests__/                        # Grouped tests (alternative pattern)
│   │   └── lib/auth/
│   │       └── token-manager.test.ts
│   ├── test/
│   │   ├── setup.ts                      # Global test setup
│   │   ├── integration/
│   │   │   ├── auth.test.ts
│   │   │   ├── api.test.ts
│   │   │   └── routing.test.ts
│   │   └── security/
│   │       └── phase22-security.test.ts
```

## Test Structure

**Suite Organization:**
```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('TokenManager', () => {
  let tokenManager: TokenManager;

  beforeEach(() => {
    tokenManager = new TokenManager();
    vi.useFakeTimers(); // For time-based tests
  });

  afterEach(() => {
    tokenManager.destroy();
    vi.useRealTimers();
  });

  describe('Initialization', () => {
    it('should initialize with null session', () => {
      expect(tokenManager.getSession()).toBeNull();
    });
  });

  describe('Session Management', () => {
    it('should set session and update tokens', () => {
      const session = createMockSession();
      tokenManager.setSession(session);
      expect(tokenManager.getSession()).toEqual(session);
    });
  });
});
```

**Patterns:**
- `describe()` blocks for grouping related tests (e.g., "Initialization", "Session Management", "Token Expiration")
- `beforeEach()` to initialize fresh state before each test
- `afterEach()` for cleanup (destroy objects, clear timers, clear mocks)
- Use `vi.useFakeTimers()` for time-based logic testing (e.g., token expiration, auto-refresh)
- Use `vi.useRealTimers()` to restore normal timing

## Mocking

**Framework:** Vitest's `vi` module

**Patterns:**

```typescript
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

// Mock module functions
vi.mock('@/lib/auth/token', () => ({
  getValidAccessToken: vi.fn(),
  refreshAccessToken: vi.fn(),
  getTenantId: vi.fn(),
}));

// Mock fetch globally
global.fetch = vi.fn();

// Create spies on functions
const listener = vi.fn();
tokenManager.subscribe(listener);

// Assert function was called
expect(listener).toHaveBeenCalledWith(expect.objectContaining({
  type: 'token_refreshed',
}));

// Clear mocks between tests
afterEach(() => {
  vi.clearAllMocks();
});
```

**What to Mock:**
- External modules (Next.js navigation, Supabase, network libraries)
- Browser APIs (fetch, localStorage, timers)
- Supabase Auth objects and sessions
- Network calls (use mock responses)

**What NOT to Mock:**
- Pure utility functions (mappers, validators, computations)
- Business logic functions (unless testing dependency behavior)
- DOM APIs in component tests (use @testing-library/react instead)
- Custom error classes (test actual behavior)

## Fixtures and Factories

**Test Data:**
```typescript
// Mock session factory from token-manager.test.ts
function createMockSession(overrides: Partial<Session> = {}): Session {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: 'test-access-token',
    refresh_token: 'test-refresh-token',
    expires_at: now + 3600, // 1 hour from now
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: 'test-user-id',
      email: 'test@example.com',
      app_metadata: {},
      user_metadata: {},
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    },
    ...overrides,
  } as Session;
}

// Base data object (board-domain.test.ts)
const baseTask: FulfillmentTaskViewModel = {
  id: 'task-1',
  tenantId: 'tenant-1',
  title: 'Prepare IV set',
  patientLabel: 'ER Bed 2',
  type: 'supply',
  priority: 'high',
  status: 'pending',
  assignedTo: 'staff-1',
  dueAt: '2026-02-24T10:15:00.000Z',
  createdAt: '2026-02-24T09:00:00.000Z',
  updatedAt: '2026-02-24T09:30:00.000Z',
};

// Mock token creation
function createMockToken(payload: Record<string, unknown>, exp?: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({
    ...payload,
    exp: exp || Math.floor(Date.now() / 1000) + 3600,
    iat: Math.floor(Date.now() / 1000),
  }));
  const signature = btoa('mock-signature');
  return `${header}.${body}.${signature}`;
}
```

**Location:**
- Define factories at top of test file or in shared test utilities
- For large fixtures shared across multiple tests, create `test/fixtures/` directory
- Prefer factories over static fixtures (easier to customize)

## Coverage

**Requirements:** Not enforced globally; coverage reports generated

**View Coverage:**
```bash
npm run test:run -- --coverage    # Generate coverage report
# Output: coverage/index.html     # HTML coverage report
```

**Provider:** v8 (built-in V8 coverage)

**Configuration (vitest.config.ts):**
```typescript
coverage: {
  provider: 'v8',
  reporter: ['text', 'json', 'html'],
  exclude: [
    '**/node_modules/**',
    '**/.next/**',
    '**/*.config.*',
    '**/types/**',
    '**/test/**',
  ],
}
```

## Test Types

**Unit Tests:**
- Scope: Individual functions, classes, pure utilities
- Approach: Test in isolation with mocked dependencies
- Files: Co-located `.test.ts` files (e.g., `token-manager.test.ts`)
- Example: Testing TokenManager methods individually with mocked sessions

```typescript
describe('Token Expiration', () => {
  it('should detect expiring token with default buffer', () => {
    const expiresAt = Math.floor(Date.now() / 1000) + 4 * 60;
    const session = createMockSession({ expires_at: expiresAt });
    tokenManager.setSession(session);
    expect(tokenManager.isTokenExpiringSoon()).toBe(true);
  });
});
```

**Integration Tests:**
- Scope: Multiple components/modules working together
- Approach: Test real interactions, mock external services
- Files: `src/test/integration/` directory
- Example: Auth flow from JWT parsing through token manager to API client

```typescript
describe('Auth Integration', () => {
  describe('Token Manager', () => {
    it('should manage token lifecycle', () => {
      const tokenManager = getClientTokenManager();
      const token = createMockToken({ sub: 'user_123' });

      expect(tokenManager.getAccessToken()).toBeNull();

      const mockSession = { /* ... */ };
      tokenManager.setSession(mockSession);
      expect(tokenManager.getAccessToken()).toBe(token);

      tokenManager.clearSession();
      expect(tokenManager.getAccessToken()).toBeNull();
    });
  });
});
```

**E2E Tests:**
- Framework: Not used in current codebase
- Would test: Full user workflows through UI
- Current approach: Integration tests cover cross-module behavior

## Common Patterns

**Async Testing:**
```typescript
// Using async/await
it('should resolve queued requests after successful refresh', async () => {
  tokenManager.beginRefresh();
  const promise1 = tokenManager.getValidToken();
  const promise2 = tokenManager.getValidToken();

  const newSession = createMockSession({ access_token: 'new-token' });
  tokenManager.completeRefresh(newSession);

  const [token1, token2] = await Promise.all([promise1, promise2]);
  expect(token1).toBe('new-token');
  expect(token2).toBe('new-token');
});

// Testing rejected promises
it('should reject queued requests on refresh failure', async () => {
  const promise = tokenManager.getValidToken();
  const error = new Error('Refresh failed');
  tokenManager.failRefresh(error, false);

  await expect(promise).rejects.toThrow('Refresh failed');
});
```

**Error Testing:**
```typescript
// Testing thrown errors
it('should throw when updating tokens without session', () => {
  expect(() => {
    tokenManager.updateTokens('token', 'refresh', 1234567890);
  }).toThrow('Cannot update tokens: no active session');
});

// Testing error handling gracefully
it('should handle listener errors gracefully', () => {
  const errorListener = vi.fn(() => { throw new Error('Listener error'); });
  const goodListener = vi.fn();

  tokenManager.subscribe(errorListener);
  tokenManager.subscribe(goodListener);

  expect(() => {
    tokenManager.setSession(createMockSession());
  }).not.toThrow();

  expect(goodListener).toHaveBeenCalled();
});
```

**Time-based Testing (with fake timers):**
```typescript
describe('Auto-refresh Scheduling', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should schedule refresh before token expires', () => {
    const listener = vi.fn();
    tokenManager.subscribe(listener);

    const expiresAt = Math.floor(Date.now() / 1000) + 10 * 60; // 10 minutes
    const session = createMockSession({ expires_at: expiresAt });
    tokenManager.setSession(session);

    // Advance time to 5 minutes + 100ms (should trigger)
    vi.advanceTimersByTime(5 * 60 * 1000 + 100);

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'token_expired' })
    );
  });
});
```

**Object Equality Assertions:**
```typescript
// Exact object match
expect(tokenManager.getSession()).toEqual(session);

// Partial object match
expect(listener).toHaveBeenCalledWith(
  expect.objectContaining({
    type: 'token_refreshed',
    session,
  })
);

// Array contains
expect(result).toContain('px-4');
expect(result).not.toContain('px-2');

// Type assertions
expect(payload).not.toBeNull();
expect(payload?.sub).toBe('user_123');
```

## Test Setup and Configuration

**Global Setup File:** `apps/web/src/test/setup.ts`

```typescript
import '@testing-library/jest-dom';
import { vi, afterEach } from 'vitest';

// Mock Next.js navigation globally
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

// Mock Next.js headers
vi.mock('next/headers', () => ({
  headers: () => new Headers(),
  cookies: () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Clean up after each test
afterEach(() => {
  vi.clearAllMocks();
});
```

**Configuration:** `apps/web/vitest.config.ts`

```typescript
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,                    // Use describe/it without imports
    environment: 'jsdom',             // DOM environment for React testing
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    exclude: ['**/node_modules/**', '**/.next/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [/* ... */],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

---

*Testing analysis: 2026-02-28*
