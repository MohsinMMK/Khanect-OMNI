# Coding Conventions

**Analysis Date:** 2026-04-08 (v0.1 Fresh Start)

## Naming Patterns

**Files:**
- Components: PascalCase (e.g., `AdminSidebar.tsx`, `StatisticsReportsDashboard.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useLiveKit.ts`)
- Utilities: camelCase (e.g., `runtime.ts`, `check.ts`)
- Tests: Co-located with `.test.ts` / `.test.tsx` suffixes, or nested `__tests__/` directories
- Server functions: camelCase by domain (e.g., `patients.ts`, `billing.ts`, `statistics.ts`)
- Go files: snake_case (e.g., `booking_test.go`, `voice_gateway.go`)

**Functions:**
- React components: PascalCase (e.g., `function AdminSidebar()`)
- Regular functions: camelCase (e.g., `function getPatients()`)
- Server functions: camelCase (e.g., `const listPatientsServerFn = createServerFn()`)
- Go functions: PascalCase for exported, camelCase for private

**Variables:**
- camelCase for variables (e.g., `const tenantId`)
- UPPER_SNAKE_CASE for constants (e.g., `const MAX_RETRY_COUNT`)
- Boolean prefixes: `is`, `has`, `can` (e.g., `isSuperAdmin`, `hasPermission`)

**Types:**
- TypeScript interfaces/types: PascalCase (e.g., `interface TenantContext`)
- Go structs: PascalCase for exported (e.g., `type Patient struct`)
- Props interfaces: Component name + `Props` (e.g., `ButtonProps`)
- Valibot schemas: PascalCase + `Schema` suffix (e.g., `PatientListInputSchema`)

## Code Style

**Formatting:**
- **VP CLI** (`vp fmt`) for web-vite formatting: `pnpm --filter @khanect/web-vite run fmt`
- Staged file checking: `pnpm --filter @khanect/web-vite run staged`
- Uses `cn()` for className composition (from `@khanect/ui`)
- Indentation: 2 spaces
- Semicolons: not required (VP default)
- No explicit Prettier config in repo root

**Linting:**
- **VP CLI** (`vp lint`) for web-vite: `pnpm --filter @khanect/web-vite run lint`
- ESLint ^10.0.3 at root level
- Command: `pnpm nx run-many -t lint`
- NX caching for lint tasks
- VP check (lint without format): `pnpm --filter @khanect/web-vite run check`

**TypeScript:**
- Strict mode enabled
- TypeScript 6.0.2
- Path aliases via `tsconfig.base.json`:
  - `@khanect/shared/*` -> `packages/shared/src/*`
  - `@khanect/api-client/*` -> `packages/api-client/src/*`
  - `@khanect/data-layer/*` -> `packages/data-layer/src/*`

**Tailwind CSS:**
- v4.2.2 for web, v3.4.19 for mobile
- Semantic tokens: `bg-card`, `text-foreground`, `border-input`
- Utility composition: `cn()` shared helper from `@khanect/ui`
- PostCSS plugin: `@tailwindcss/postcss`
- Animation: `tw-animate-css`

## Icon System

**Library:** `@phosphor-icons/react` 2.1.10 (single icon library, unified)

**Central Registry:** `apps/web-vite/app/components/icons/phosphor.tsx`

**Pattern:** All icons go through `createIcon()` factory for a consistent interface:
```typescript
// apps/web-vite/app/components/icons/phosphor.tsx
export interface IconProps {
  size?: number | string
  weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone'
  className?: string
  color?: string
}

function createIcon(Icon: ComponentType<IconProps>): IconComponent {
  return function CompatIcon({ ...props }: IconProps) {
    return <Icon {...props} />
  }
}

export const Calendar = createIcon(CalendarIcon)
export const Check = createIcon(CheckIcon)
// ... 60+ icons registered
```

**Usage:** Import icons from the compatibility layer, never directly from `@phosphor-icons/react`:
```typescript
// Correct
import { Calendar, Check, Users } from '~/components/icons/phosphor'

// Incorrect - do not import directly
import { Calendar } from '@phosphor-icons/react'
```

**Adding New Icons:**
1. Import the Phosphor icon in `apps/web-vite/app/components/icons/phosphor.tsx`
2. Export via `createIcon()` factory
3. Use the exported name in components

## UI Component System

**Package:** `@khanect/ui` (`packages/ui/`)

**Primitives:** Base UI (`@base-ui/react` 1.3.0) only. No Radix UI primitives.

**Components:** `packages/ui/src/components/` contains 25 shadcn/ui components:
- Layout: `card`, `separator`, `sidebar`, `sheet`, `scroll-area`
- Form: `button`, `input`, `textarea`, `select`, `checkbox`, `label`
- Data: `table`, `badge`, `avatar`, `progress`, `skeleton`
- Overlay: `dialog`, `dropdown-menu`, `tooltip`, `command`, `collapsible`
- Feedback: `alert`, `tabs`
- Charts: `chart` (recharts wrapper)

**Exports:** Sub-path exports for granularity:
```typescript
import { Button } from '@khanect/ui'                    // Main entry
import { Card } from '@khanect/ui/components/card'       // Sub-path
```

**Adding shadcn Components:**
```bash
cd apps/web-vite && pnpm dlx shadcn@latest add <component>
```

**Styling Hooks:** Use `data-slot` attributes for component styling hooks.

## Import Organization

**Order:**
1. React/framework imports
2. External library imports
3. Workspace package imports (`@khanect/*`)
4. Relative imports (sibling, parent)

**Example:**
```typescript
import { useState } from 'react'
import { createServerFn } from '@tanstack/react-start'
import { PatientListInputSchema } from '@khanect/data-layer'
import { createSupabaseServiceClient } from '../../supabase/server'
```

**Path Aliases:**
- `@khanect/shared` - Shared utilities
- `@khanect/api-client` - tRPC types
- `@khanect/data-layer` - Query hooks and Valibot contracts
- `@khanect/ui` - shadcn/ui components
- `@/` - `apps/web-vite/src/`
- `~/` - `apps/web-vite/app/`

## Server Function Pattern

**Middleware Chain:** Every server function uses a 3-layer middleware stack:
```typescript
// apps/web-vite/app/lib/server-fns/patients.ts
export const listPatientsServerFn = createServerFn({ method: 'GET' })
  .middleware([
    jwtInterceptorMiddleware,         // 1. JWT validation (cross-origin auth)
    tenantFunctionMiddleware,         // 2. Tenant context resolution
    createAuthorizationMiddleware({   // 3. OpenFGA permission check
      action: 'patient.read',
      getResource: () => ({ type: 'tenant', id: '' }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(PatientListInputSchema, input))
  .handler(async ({ context, data }): Promise<PatientListResult> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantPatients({ tenantId: ctx.tenantId, ...data })
  })
```

**Key Rules:**
- Always use `jwtInterceptorMiddleware` first (required for cross-origin auth)
- Always use `tenantFunctionMiddleware` for tenant-scoped data
- Use `createAuthorizationMiddleware` with appropriate action and resource
- Use Valibot schemas from `@khanect/data-layer` for `inputValidator`
- Handler receives typed `context` and validated `data`

## Error Handling

**Patterns:**
- TypeScript: Safe user-facing messages with `ErrorBoundary` / `RouteErrorComponent` and `createLogger`
- Never expose internal errors to users
- Go: Use Encore's `errs.Error` codes and `safeError()` helpers

**Route Error Component:**
```typescript
import { RouteErrorComponent } from '@/lib/observability'

export const Route = createFileRoute('/patients')({
  errorComponent: RouteErrorComponent,
})
```

**Server Function Errors:**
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
- Mobile: Local error logging hooks

**When to Log:**
- Unhandled errors
- Performance metrics
- Critical user actions (with audit context)

## Comments

**When to Comment:**
- Complex business logic
- Workarounds with context
- TODOs with phase references

**TODO Format:**
```typescript
// TODO(Phase 22): Implement cross-service call to appointments service
// TODO(Billing-v2): Implement PDF generation
```

**JSDoc/TSDoc:**
- Minimal usage
- Focus on public API functions and server function modules
- Include parameter types in docstrings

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
- Named exports preferred over default exports
- Barrel files for clean imports (`index.ts`) in packages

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

## Build Configuration

**Production Build:**
- Brotli + gzip compression via `vite-plugin-compression2` (threshold: 1024 bytes)
- Bundle analysis mode: `pnpm --filter @khanect/web-vite run analyze`
- Vendor-split chunks for optimal caching:
  - `vendor-react` - React and ReactDOM
  - `vendor-tanstack` - TanStack Router, Query, Form, etc.
  - `vendor-base-ui` - Base UI primitives
  - `vendor-recharts` - Recharts + D3
  - `vendor-phosphor` - Phosphor icons
  - `vendor-livekit` - LiveKit client SDK
  - `vendor-supabase` - Supabase client SDK

**Vite+ (VP) CLI Scripts:**
| Script | Command | Purpose |
|--------|---------|---------|
| `fmt` | `pnpm --filter @khanect/web-vite run fmt` | Format source files |
| `staged` | `pnpm --filter @khanect/web-vite run staged` | Check staged files |
| `analyze` | `pnpm --filter @khanect/web-vite run analyze` | Bundle analysis with visualizer |
| `lint` | `pnpm --filter @khanect/web-vite run lint` | Lint source files |
| `check` | `pnpm --filter @khanect/web-vite run check` | Lint without formatting |

**TanStack Version Pinning:**
- `@tanstack/react-router`: 1.168.10
- `@tanstack/react-start`: 1.167.16
- `@tanstack/router-plugin`: 1.167.12
- Pinned to prevent cross-version compatibility issues

## Go Conventions

**Package Structure:**
- One package per service directory
- `service.go` - API definitions
- `types.go` - Domain types
- `*_test.go` - Tests (co-located)
- `agent_adapter.go` - Agent service adapters (where applicable)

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
- Middleware chain: JWT -> tenant -> authorization

**Validation:**
- Valibot for all schema validation (no Zod in migrated stack)
- Schemas defined in `@khanect/data-layer` contracts
- Anti-regression: `scripts/check-migrated-stack-validators.mjs` enforces no-Zod

---

*Convention analysis: 2026-04-08*
