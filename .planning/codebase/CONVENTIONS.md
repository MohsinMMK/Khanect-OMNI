# Coding Conventions

**Analysis Date:** 2026-03-31

## Naming Patterns

**Files:**
- Components: PascalCase (e.g., `AdminSidebar.tsx`, `ChatMessage.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useLiveKit.ts`, `useQuery.ts`)
- Utilities: camelCase (e.g., `runtime.ts`, `check.ts`)
- Tests: Co-located with `.test.ts` / `.test.tsx` suffixes and nested `__tests__/` directories
- Server functions: camelCase (e.g., `patients.ts`, `billing.ts`)
- Go files: snake_case (e.g., `booking_test.go`, `service.go`)

**Functions:**
- React components: PascalCase (e.g., `function AdminSidebar()`)
- Regular functions: camelCase (e.g., `function getPatients()`)
- Server functions: camelCase (e.g., `const getPatients = createServerFn()`)
- Go functions: PascalCase for exported, camelCase for private

**Variables:**
- camelCase for variables (e.g., `const tenantId`)
- UPPER_SNAKE_CASE for constants (e.g., `const MAX_RETRY_COUNT`)
- Boolean prefixes: `is`, `has`, `can` (e.g., `isSuperAdmin`, `hasPermission`)

**Types:**
- TypeScript interfaces/types: PascalCase (e.g., `interface TenantContext`)
- Go structs: PascalCase for exported (e.g., `type Patient struct`)
- Props interfaces: Component name + `Props` (e.g., `ButtonProps`)

## Code Style

**Formatting:**
- No explicit Prettier config detected
- Uses `cn()` for className composition (shared UI helper)
- Indentation: 2 spaces
- Line length: ~100 characters (inferred)

**Linting:**
- ESLint 10.0.3 configured
- Command: `pnpm nx run-many -t lint`
- NX caching for lint tasks

**TypeScript:**
- Strict mode enabled
- Path aliases via `tsconfig.base.json`:
  - `@khanect/shared/*` → `packages/shared/src/*`
  - `@khanect/api-client/*` → `packages/api-client/src/*`
  - `@khanect/data-layer/*` → `packages/data-layer/src/*`

**Tailwind CSS:**
- v4.2.2 for web, v3.4.19 for mobile
- Semantic tokens: `bg-card`, `text-foreground`, `border-input`
- Utility composition: `cn()` shared helper

## Import Organization

**Order:**
1. React/ framework imports
2. External library imports
3. Workspace package imports (`@khanect/*`)
4. Relative imports (sibling, parent)

**Example:**
```typescript
import { useState } from 'react'
import { createServerFn } from '@tanstack/react-start'
import { createDataLayerQueryClient } from '@khanect/data-layer'
import { createSupabaseServerClient } from '../../supabase/server'
```

**Path Aliases:**
- `@khanect/shared` - Shared utilities
- `@khanect/api-client` - tRPC types
- `@khanect/data-layer` - Query hooks and contracts
- `@/` - Relative to `apps/web-vite/src` via the `@/*` alias

## Error Handling

**Patterns:**
- TypeScript: Use safe, user-facing messages with `ErrorBoundary` / `RouteErrorComponent` and `createLogger`
- Never expose internal errors to users
- Go: Use Encore's `errs.Error` codes and backend-local sanitized logging helpers such as `safeError()`

**Safe Error Pattern:**
```typescript
import { RouteErrorComponent } from '@/lib/observability'

export const Route = createFileRoute('/patients')({
  errorComponent: RouteErrorComponent,
})
```

**Server Functions:**
```typescript
export const getPatients = createServerFn({ method: 'GET' })
  .handler(async () => {
    try {
      // ... logic
    } catch (error) {
      throw new Error('Failed to fetch patients')
    }
  })
```

## Logging

**Framework:** Structured logging and Sentry where configured

**Patterns:**
- Web: `createLogger()` and `observeWebVitals()` for observability
- Go: Structured logging with Encore plus Sentry in the backend agent service
- Mobile: local error logging hooks; no repo-level Sentry SDK dependency detected

**When to Log:**
- Unhandled errors
- Performance metrics
- Critical user actions (with audit context)

## Comments

**When to Comment:**
- Complex business logic
- Workarounds with context
- TODOs with phase references (e.g., `// TODO(Phase 22): ...`)

**JSDoc/TSDoc:**
- Minimal usage
- Focus on public API functions
- Include parameter types in docstrings

**TODO Format:**
```typescript
// TODO(Phase 22): Implement cross-service call to appointments service
// TODO(Billing-v2): Implement PDF generation
```

## Function Design

**Size:**
- Keep functions focused (single responsibility)
- Component functions: ~50-100 lines
- Utility functions: ~20-50 lines

**Parameters:**
- Prefer objects for >2 parameters
- Use destructuring for config objects

**Return Values:**
- Explicit return types on exported functions
- Use Result/Either patterns for error handling

## Module Design

**Exports:**
- Named exports preferred over default
- Barrel files for clean imports (`index.ts`)

**Example:**
```typescript
// packages/data-layer/src/index.ts
export * from './client/query-client.js'
export * from './contracts/ai.js'
export * from './contracts/schedule.js'
```

**Barrel Files:**
- Used in packages for clean API surface
- Not used in app routes (file-based routing)

## Go Conventions

**Package Structure:**
- One package per service directory
- `service.go` - API definitions
- `types.go` - Domain types
- `*_test.go` - Tests

**Error Handling:**
```go
if err != nil {
    return nil, fmt.Errorf("failed to get patient: %w", err)
}
```

**Encore API:**
```go
//encore:api public path=/agent/query
func QueryAgent(ctx context.Context, req *QueryRequest) (*QueryResponse, error) {
    // ...
}
```

## React Patterns

**Components:**
- Function components only (no class components)
- Props interface defined inline or above component
- `data-slot` attributes for styling hooks

**Hooks:**
- Custom hooks for reusable logic
- Data hooks from `@khanect/data-layer`

**Server Functions:**
- Use `createServerFn` from `@tanstack/react-start`
- Middleware chain: tenant → auth → audit

---

*Convention analysis: 2026-03-31*
