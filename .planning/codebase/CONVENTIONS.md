# Coding Conventions

**Analysis Date:** 2026-02-28

## Naming Patterns

**Files:**
- Components: PascalCase (e.g., `ErrorFallback.tsx`, `AppShell.tsx`)
- Utilities and modules: camelCase (e.g., `token-manager.ts`, `board-domain.ts`)
- Test files: match source name with `.test.ts` or `.test.tsx` suffix (e.g., `token-manager.test.ts`)
- API client files: descriptive camelCase (e.g., `api-client.ts`, `auth-fetch.ts`)
- Domain/business logic: descriptive camelCase (e.g., `board-domain.ts`, `schedule-mapper.ts`)

**Functions:**
- camelCase consistently throughout codebase
- Prefix functions with action verbs: `is*`, `get*`, `create*`, `apply*`, `compute*`, `find*`, `map*`
- Private/internal functions not prefixed with underscore; rely on module exports
- Event handlers: `handle*` prefix (e.g., `handleUnauthorizedError`, `handleTokenRefresh`)

**Variables:**
- camelCase for all variables and parameters
- Descriptive names over abbreviations (e.g., `tokenManager` not `tm`)
- Boolean variables prefixed with `is*` or `should*` (e.g., `isRefreshing`, `shouldRetry`, `isExpiring`)
- Constants in UPPER_SNAKE_CASE when truly constant (e.g., `TOKEN_REFRESH_BUFFER_MS`, `API_BASE_URL`)
- Temporary/loop variables acceptable in abbreviated form (e.g., `i`, `e` in catch blocks)

**Types:**
- PascalCase for interfaces and type aliases (e.g., `TokenEvent`, `ApiResponse<T>`, `TokenManager`)
- Suffix request/response types with `Request`/`Response` (e.g., `CreatePatientRequest`, `LoginResponse`)
- Suffix summary/detail types appropriately (e.g., `PatientSummary`, `PatientDetail`)
- Type unions suffixed with "Status" when representing state (e.g., `AppointmentStatus`, `PaymentStatus`)

## Code Style

**Formatting:**
- ESLint with Next.js core config and TypeScript support
- Config: `/d/Khanect OMNI/apps/web/eslint.config.mjs`
- Enforces Next.js best practices and TypeScript strictness
- No custom .prettierrc found; relies on ESLint defaults

**Linting:**
- ESLint v9 with `eslint-config-next` core-web-vitals preset
- TypeScript support via `eslint-config-next/typescript`
- Ignores: `.next/**`, `out/**`, `build/**`, `next-env.d.ts`
- Run: `npm run lint`

## Import Organization

**Order:**
1. External packages (`import { ... } from 'react'`, `import { describe } from 'vitest'`)
2. Built-in Node modules (`import path from 'path'`, `import { readFile } from 'fs'`)
3. Type imports from external packages (`import type { Session } from '@supabase/supabase-js'`)
4. Absolute imports with @ alias (`import { cn } from '@/lib/utils'`, `import type { ApiResponse } from '@/lib/api/types'`)
5. Relative imports as last resort

**Path Aliases:**
- `@/*` → `./src/*` (configured in `tsconfig.json`)
- `@khanect/shared` → `../../packages/shared/dist` (workspace import)
- Use absolute `@/` imports throughout; relative imports only within tightly coupled modules

**Type Imports:**
- Use `import type { ... }` for TypeScript-only imports to avoid unnecessary runtime overhead
- Common in test files: `import type { Session, SupabaseClient } from '@supabase/supabase-js'`
- Separate type imports from value imports on different lines

## Error Handling

**Patterns:**
- Use try-catch blocks for async operations with specific error types
- Create custom error classes extending Error (e.g., `AuthFetchError extends Error`)
- Custom errors include additional context properties (status, response, cause)
- Error logging without exposing sensitive information: `{ name: error.name, message: error.message }`
- Throw errors with descriptive messages including context

**Examples:**
```typescript
// From token-manager.ts
throw new Error('Cannot update tokens: no active session');

// From api/client.ts
export class AuthFetchError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly response?: Response,
    public readonly cause?: Error
  ) {
    super(message);
    this.name = 'AuthFetchError';
  }
}

// From components
useEffect(() => {
  console.error('Component error:', {
    name: error.name,
    message: error.message,
  });
}, [error]);
```

## Logging

**Framework:** console methods (console.error, console.log)

**Patterns:**
- Use console.error for errors with sanitized data only
- Log error metadata without sensitive tokens or credentials
- Structured logging with objects preferred over string concatenation
- Client-side error logging for debugging; exclude PII
- No console.log in production code paths

**Examples:**
```typescript
console.error('Component error:', {
  name: error.name,
  message: error.message,
});

// From token-manager.ts: Events system for state changes instead of logging
const event: TokenEvent = {
  type: 'token_expired',
  timestamp: Date.now(),
  session: null,
};
listeners.forEach(listener => {
  try {
    listener(event);
  } catch (e) {
    // Gracefully handle listener errors
  }
});
```

## Comments

**When to Comment:**
- Document complex business logic in domain modules (e.g., `board-domain.ts`, `schedule-mapper.ts`)
- Explain WHY, not WHAT; code should be self-documenting for WHAT
- Add comments for non-obvious algorithm decisions
- Security notes where applicable (token handling, auth logic)

**JSDoc/TSDoc:**
- Module-level JSDoc comments required for public exports
- @module tag for file identity
- @example tag for complex utilities
- Parameter and return type documentation for public functions
- @see and @link for cross-references

**Examples from codebase:**
```typescript
/**
 * Token Manager - JWT Token Lifecycle Management
 *
 * Handles token storage, refresh scheduling, expiration tracking,
 * and secure token rotation for the Khanect Omni Health platform.
 *
 * Features:
 * - In-memory secure token storage (no localStorage for sensitive tokens)
 * - Automatic token refresh before expiry (5-minute buffer)
 * - Request queueing during refresh to prevent race conditions
 *
 * Security Notes:
 * - Access tokens are stored only in memory (never localStorage/sessionStorage)
 * - Refresh tokens are managed by Supabase Auth (httpOnly cookies)
 *
 * @module lib/auth/token-manager
 */

/**
 * Reusable error fallback component for use within components
 * Can be used with React Error Boundaries or as a standalone error display
 *
 * @example
 * ```tsx
 * <ErrorBoundary FallbackComponent={ErrorFallback}>
 *   <MyComponent />
 * </ErrorBoundary>
 * ```
 */
```

## Function Design

**Size:** Keep functions under 50 lines when possible; extract complex logic into smaller functions

**Parameters:**
- Prefer named objects over positional parameters for functions with 3+ params
- Use destructuring in function signatures: `({ error, reset, title }: ErrorFallbackProps)`
- Provide default values for optional parameters in signature
- Type parameters explicitly for generics

**Return Values:**
- Explicitly type return values: `function getName(): string { ... }`
- For async functions: `async function fetchData(): Promise<ApiResponse<T>> { ... }`
- Use union types for multiple return possibilities: `Promise<string | null>`
- Return early from functions to reduce nesting

**Example patterns:**
```typescript
// Multiple parameters as object
function mapAppointmentRowToScheduleContract({
  ...baseRow,
  notes: 'Needs follow-up',
}) { ... }

// Async with explicit typing
async function getValidToken(): Promise<string | null> { ... }

// Generic with constraints
function cn(...inputs: ClassValue[]): string { ... }

// Early returns
function isScheduleWindowOverlapping(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  if (touching) return false;
  return overlapping;
}
```

## Module Design

**Exports:**
- Use named exports for most cases; default exports only for components in Next.js app/page.tsx
- Export types alongside implementations: `export type TokenEvent = ...` and `export class TokenManager { ... }`
- Single responsibility per module; split large modules into focused modules

**Barrel Files:**
- Use in feature directories for convenient imports (e.g., `/api/clients/index.ts`)
- Re-export all public types and implementations from barrel
- Avoid circular dependencies

**Example from codebase (`/lib/api/clients/index.ts`):**
```typescript
export { patientClient } from './patients';
export { appointmentClient } from './appointments';
export { authClient } from './auth';
// ... other clients
```

## TypeScript

**Strict Mode:** Enabled globally
- `strict: true` in tsconfig.json
- All variables and parameters require explicit types or inference
- No implicit `any`
- `noEmit: true` for type checking without code generation

**Template Literals:**
- Prefer backticks for all strings, especially with interpolation
- Use string concatenation only for simple cases

**Type Assertions:**
- Minimize use of `as` assertions; use proper typing instead
- When necessary, add comment explaining why: `as Session /* mock test object */`
- Prefer type guards over assertions: `if (session && 'access_token' in session) { ... }`

---

*Convention analysis: 2026-02-28*
