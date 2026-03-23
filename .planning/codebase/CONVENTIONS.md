# Coding Conventions

**Analysis Date:** 2026-03-23

## TypeScript Conventions

### Import Ordering

Imports follow this order consistently across the codebase:

1. **Node built-ins** (`node:fs`, `node:path`)
2. **React/Next.js** (`react`, `next/navigation`, `next/server`)
3. **External packages** (`@trpc/server`, `@supabase/ssr`, `zod`, `date-fns`)
4. **Workspace packages** (`@khanect/api-client`, `@khanect/shared`)
5. **Internal aliases** (`@/components/ui/*`, `@/lib/*`, `@/features/*`)
6. **Relative imports** (`./types`, `../hooks/useFoo`)

Use named imports; avoid default imports except for React components that are default-exported from pages.

### Path Aliases

- `@/*` maps to `apps/web/src/*` (configured in `apps/web/tsconfig.json`)
- `@khanect/api-client` maps to `packages/api-client/dist`
- `@khanect/shared` maps to `packages/shared/dist`
- Mobile apps alias `react-native` to `react-native-web` in Vitest only

### Type vs Interface Usage

Use `type` for object shapes, union types, and props. `interface` appears only in the tRPC context definition (`apps/web/src/server/trpc/context.ts`) and error types. Prefer `type` for new code:

```typescript
// Correct - type for props and shapes
type DashboardPageClientProps = {
  adminPreviewState?: DashboardPreviewState
}

// Correct - type for unions
type AuthSource = 'bearer' | 'cookie' | 'none'

// Exception - interface for tRPC context (existing pattern)
export interface TrpcContext {
  req: Request
  userId: string | null
  tenantId: string | null
  // ...
}
```

### Naming Conventions

**Files:**
- React components: `PascalCase.tsx` (e.g., `DashboardPageClient.tsx`, `StatsBentoCards.tsx`)
- Hooks: `camelCase.ts` prefixed with `use` (e.g., `useDashboardControlTowerData.ts`)
- Library modules: `kebab-case.ts` (e.g., `board-domain.ts`, `dashboard-control-tower.ts`)
- Test files: `{source-file}.test.ts(x)` co-located with source
- Type files: `types.ts` within a module directory
- Index/barrel: `index.ts` for public API of a feature directory
- Fixture files: `{feature}-fixtures.ts` (e.g., `dashboard-fixtures.ts`)
- Mock data: `mock-data.ts`

**Functions:**
- `camelCase` for all functions and hooks
- Hooks prefixed with `use` (e.g., `useDashboardControlTowerData`)
- tRPC procedures: `camelCase` (e.g., `scheduleAccessProcedure`)
- Helper functions: verb-prefixed (e.g., `createShortcutIds`, `mapAppointmentRowToScheduleContract`, `parseScheduleQuery`)

**Variables:**
- `camelCase` for local variables and state
- `UPPER_SNAKE_CASE` for constants (e.g., `PUBLIC_ROUTES`, `ERROR_CODE_MESSAGES`, `PII_PATTERNS`)
- `camelCase` for enum-like const objects exported from modules

**Types:**
- `PascalCase` for types, interfaces, and Zod schema type inferences
- Suffix with domain context, not generic suffixes (e.g., `FulfillmentTaskViewModel`, not `FulfillmentTaskType`)
- Props types: `{ComponentName}Props` (e.g., `DashboardPageClientProps`)

### Error Handling Patterns

Use the centralized error handling module at `apps/web/src/lib/errors/`:

**SafeMessage Pattern** -- never expose internal error details to clients:
```typescript
import { createAppError, maskPII } from '@/lib/errors';

// Map backend error codes to user-friendly messages
const error = createAppError(originalError);
// error.message is PII-masked and user-safe
```

Error code mapping lives in `apps/web/src/lib/errors/messages.ts` with prefixed codes:
- `AUTH_*` -- authentication errors
- `AUTHZ_*` -- authorization errors
- `VAL_*` -- validation errors
- `PAT_*` -- patient errors
- `APT_*` -- appointment errors

**Error Boundaries** -- wrap feature sections:
```typescript
import { AppErrorBoundary, SectionErrorBoundary } from '@/lib/errors';

<SectionErrorBoundary>
  <FeatureComponent />
</SectionErrorBoundary>
```

Boundary component at `apps/web/src/lib/errors/boundary.tsx` uses `Card` UI primitives for consistent error display.

**Retry with Circuit Breaker** (`apps/web/src/lib/errors/retry.ts`):
```typescript
import { executeWithRetry } from '@/lib/errors';

const result = await executeWithRetry({
  fn: () => fetchData(),
  endpoint: '/api/data',
});
```

Uses exponential backoff with jitter. Circuit breaker per endpoint prevents cascading failures. Non-retryable status codes: 400, 401, 403, 404, 409, 422. Retryable: 429, 500, 502, 503, 504.

**Correlation IDs** -- propagate through all request chains (`apps/web/src/lib/errors/correlation.ts`):
```typescript
import { getCorrelationId, createCorrelationHeaders } from '@/lib/errors';

const headers = createCorrelationHeaders(getCorrelationId());
```

Format: `corr_{timestamp}_{random}` (e.g., `corr_1740743605123_test1234`).

**tRPC Error Handling** -- throw `TRPCError` with appropriate codes:
```typescript
throw new TRPCError({ code: 'BAD_REQUEST', message: JSON.stringify(parsedQuery.error) })
throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not authenticated' })
throw new TRPCError({ code: 'FORBIDDEN', message: 'Insufficient permissions' })
```

## React/Next.js Conventions

### Component Structure (Server vs Client)

**Server Components (default):**
- Route pages (`apps/web/src/app/(dashboard)/dashboard/page.tsx`) are server components
- Layouts (`apps/web/src/app/(dashboard)/layout.tsx`) are server components
- Import client components from feature barrel files

```typescript
// Server component page - no 'use client' directive
import { DashboardPageClient } from '@/features/dashboard/components'
import { StatsBentoCards } from '@/features/dashboard/components/StatsBentoCards'

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-4">
      <StatsBentoCards />
      <DashboardPageClient />
    </div>
  )
}
```

**Client Components:**
- Must have `'use client'` as first line
- Feature components with interactivity, hooks, or browser APIs
- Co-locate in `features/{feature}/components/`

```typescript
'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTenant } from '@/features/auth/context/TenantContext'
import { useDashboardControlTowerData } from '../hooks/useDashboardControlTowerData'
```

### Route Group Pattern

App Router uses route groups for layout isolation:
- `(dashboard)` -- main app routes with admin/staff layout
- `(auth)` -- login/signup flows
- `(platform)` -- super admin dashboard with separate layout/sidebar
- `(provider)` -- provider-specific routes
- `(facilities)` -- facilities management
- `(fulfillment)` -- task fulfillment board

### Hook Patterns

Hooks live in feature directories alongside their tests:
- `apps/web/src/features/{feature}/hooks/useFoo.ts`
- `apps/web/src/features/{feature}/hooks/useFoo.test.ts`

Pattern: fetch via tRPC client, manage loading/error/ready states:
```typescript
export function useDashboardControlTowerData({
  previewState = 'ready',
}: UseDashboardControlTowerDataOptions = {}) {
  const fallbackData = useMemo(() => getDashboardControlTowerFallbackData(), [])
  const [result, setResult] = useState<DashboardControlTowerHookState>(() => ({
    state: 'loading',
    ...fallbackData,
  }))

  useEffect(() => {
    let isCancelled = false
    const trpc = getWebTrpcClient()
    void trpc.dashboard.controlTower.query().then((data) => {
      if (isCancelled) return
      setResult({ state: 'ready', ...data })
    })
    return () => { isCancelled = true }
  }, [previewState])

  return result
}
```

### Data Fetching Patterns

**tRPC routers** (`apps/web/src/server/trpc/routers/`):
- Use `roleProcedure(ROLES)` for role-based access
- Use `tenantProcedure` for authenticated + tenant-scoped
- Use `superAdminProcedure` for platform admin operations
- Input validated with Zod schemas from `@khanect/api-client`

```typescript
const scheduleAccessProcedure = roleProcedure(APPOINTMENT_BOOKING_ROLES)

export const scheduleRouter = router({
  events: router({
    list: scheduleAccessProcedure
      .input(scheduleEventsListInputSchema)
      .query(async ({ ctx, input }) => {
        // ctx has userId, tenantId, role guaranteed by middleware
        const result = await listScheduleAppointments(
          { supabase: ctx.supabase, tenantId: ctx.tenantId, userId: ctx.userId!, role: ctx.role },
          parsedQuery.data
        )
        // ...
      }),
  }),
})
```

**Procedure hierarchy** (`apps/web/src/server/trpc/trpc.ts`):
1. `publicProcedure` -- no auth required
2. `authedProcedure` -- requires `userId`
3. `tenantProcedure` -- requires `userId` + `tenantId` + `role`
4. `roleProcedure(roles)` -- tenant + specific role check
5. `superAdminProcedure` -- requires `isSuperAdmin`

**Client-side** -- use `getWebTrpcClient()` from `@/lib/trpc/client`:
```typescript
const trpc = getWebTrpcClient()
const data = await trpc.dashboard.controlTower.query()
```

### Form Handling

Use `react-hook-form` v7 with `@hookform/resolvers` and Zod schemas:
- Schemas defined in `packages/api-client/src/schemas.ts`
- Use `zodResolver` for form validation
- Keep form state client-side with `'use client'` components

## UI Conventions

### shadcn/ui Usage and Customization

UI primitives live in `apps/web/src/components/ui/`. Components follow shadcn/base-nova registry patterns using Base UI primitives (`@base-ui/react`, `@base-ui-components/react`).

**Component pattern** -- use `cva` (class-variance-authority) for variants:
```typescript
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg ...",
  {
    variants: {
      variant: { default: "bg-primary ...", outline: "border-border ...", ghost: "hover:bg-muted ..." },
      size: { default: "h-8 gap-1.5 px-2.5", sm: "h-7 ...", lg: "h-9 ...", icon: "size-8" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)
```

**`cn()` utility** at `apps/web/src/lib/utils.ts` -- always use for merging Tailwind classes:
```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### Design Tokens (OKLCH Color System)

Colors are defined as CSS custom properties in `apps/web/src/app/globals.css` using OKLCH format. Use semantic token names, never raw color values:

- `bg-background`, `text-foreground` -- base layer
- `bg-muted`, `text-muted-foreground` -- secondary layer
- `bg-primary`, `text-primary-foreground` -- actions/CTAs
- `bg-destructive` -- danger/error states
- `bg-chart-1` through `bg-chart-5` -- chart/visualization fills
- `border-border`, `ring-ring` -- borders and focus rings
- `bg-sidebar`, `text-sidebar-foreground` -- sidebar-specific tokens
- `bg-accent`, `text-accent-foreground` -- interactive highlights
- `bg-success`, `bg-warning`, `bg-info`, `bg-destructive` -- semantic state surfaces

Themed variants: `emerald`, `sky`, `teal` (selectable per tenant).
Do not use raw Tailwind palette utilities such as `bg-emerald-*` or `text-blue-*` in feature code. The guard in `apps/web/src/features/settings/hooks/useColorTheme.test.ts` scans the app source and fails when hardcoded accent utility palettes or legacy theme vocabulary are introduced.

### Spacing and Layout Rules

- Use Tailwind `gap-*` and `p-*` utilities -- 16px base spacing
- Run `pnpm run lint:layout` to validate spacing compliance
- Consistent rounded corners: `rounded-lg` for cards/buttons, `rounded-2xl` for large containers
- Layout wrapper: `<UniversalLayout persona="admin">` in `apps/web/src/components/shared/layout/`
- Page headings: `text-2xl font-semibold text-foreground` for h1, `text-sm text-muted-foreground` for subtitle

### Icon System (Phosphor)

Use `@phosphor-icons/react` exclusively for web. **Do not import `lucide-react`** -- enforced by guard test at `apps/web/src/test/icon-migration.test.ts`.

```typescript
import { ArrowRight, House } from '@phosphor-icons/react'
```

Mobile apps use `lucide-react-native`.

### Responsive Design Patterns

Use Tailwind responsive prefixes (`sm:`, `md:`, `lg:`). Charts must use `<ResponsiveChartContainer>` (`apps/web/src/components/ui/responsive-chart-container.tsx`) -- enforced by guard test at `apps/web/src/test/recharts-container-usage.test.ts`.

### Compliance Audits

Run these before submitting web UI changes:
```bash
pnpm run lint:layout          # 16px spacing compliance
pnpm run audit:shadcn         # shadcn/ui compliance
pnpm run audit:hardcoded      # find hardcoded values
```

## Go Conventions

### Service Structure Pattern

Each backend service at `services/backend/{service}/` follows:
- `{service}.go` -- domain types with JSON tags, validation methods, core logic
- `api.go` or endpoint files -- Encore API handlers
- `migrations/` -- SQL migrations for the service database
- `agent_adapter.go` -- adapter for AI agent integration (where applicable)

```go
// Package patients provides the patient domain service.
package patients

type Patient struct {
    ID        uuid.UUID `json:"id"`
    TenantID  uuid.UUID `json:"tenant_id"`
    FirstName string    `json:"first_name"`
    // ...
}

func (p *Patient) GetTenantID() string {
    return p.TenantID.String()
}

func (p *Patient) Validate() error {
    if p.FirstName == "" { return fmt.Errorf("first_name is required") }
    // ...
}
```

### Error Handling (Go)

Standard Go error returns. Domain validation via `Validate()` methods on structs. No panics in production code. Use `fmt.Errorf` for wrapping with context. Agent service uses `errors.Is()` / `errors.As()` for typed error matching.

### Database Access Patterns

Each service owns its own Encore database. Queries are scoped by `tenant_id` for multi-tenancy. Use `encore.dev/storage/sqldb` for DB access.

### API Endpoint Patterns

Encore annotations for routing. Agent adapter pattern provides a unified interface for AI agent tool invocations:
```go
// services/backend/{service}/agent_adapter.go
func (a *AgentAdapter) HandleToolCall(ctx context.Context, req ToolRequest) (*ToolResponse, error) { ... }
```

## Git Conventions

### Commit Message Format

Conventional commits with scope:
```
feat(patients): add ABDM consent management
fix(auth): handle token refresh race condition
refactor(dashboard): extract control tower data hook
test(agent): add compliance scheduler coverage
docs(phase-21): complete phase execution
chore: add playwright config and gitignore artifacts
```

Scopes: `patients`, `auth`, `dashboard`, `billing`, `schedule`, `agent`, `abdm`, `compliance`, `platform`, `mobile`, `ci`.

### Branch Naming

Feature branches off `master`. Descriptive names expected.

### PR Workflow

- CI runs on PR to `master`: TypeScript checks (lint, typecheck, test, build) + Backend checks (encore check, encore test)
- NX affected -- only changed projects are checked
- Self-hosted runners on Hostinger VPS (2 runners, 3GB RAM each)
- `deploy-production` is manual `workflow_dispatch` with confirmation gate

## Configuration Conventions

### Environment Variables

- Local: `.env.local` (never committed, copy from `.env.example`)
- Production web: `/opt/khanect/.env.production` on VPS
- Backend: K8s Secrets + GitHub Secrets
- CI: GitHub Secrets for `ENCORE_AUTH_KEY`, `DIGITALOCEAN_ACCESS_TOKEN`, etc.
- Never read or log `.env` file contents in code

### Feature Flags

- `OPENFGA_ENFORCEMENT_MODE`: `disabled` | `shadow` | `enforce` (env var)
- Go agent service: `FeatureFlags` struct with boolean fields (`ClinicalEnabled`, etc.)
- Feature flags control agent tool access matrix per role via `CanUseAgentTool()` and `canQueryAgent()`

### Multi-Tenant Configuration

- All queries scoped by `tenant_id` via Supabase RLS
- tRPC context extracts `tenantId` from JWT via profile lookup (`apps/web/src/server/trpc/context.ts`)
- `X-Tenant-ID` header injected by middleware for backend API
- Super admin bypasses tenant scoping via `isSuperAdmin` flag from `app_metadata.is_super_admin`

## Module Organization Conventions

### Barrel Files

Every feature directory has an `index.ts` barrel file exporting its public API:
```typescript
// apps/web/src/features/dashboard/components/index.ts
export { GreetingHeader } from './GreetingHeader'
export { DashboardPageClient } from './DashboardPageClient'
export type { Patient } from './VisitDetails'
```

### Feature Structure

Each feature at `apps/web/src/features/{feature}/` contains:
- `components/` -- React components with barrel `index.ts`
- `hooks/` -- Custom hooks (co-located tests)
- `lib/` -- Pure logic, mappers, domain functions
- `pages/` -- Page-level client components
- `services/` -- API service wrappers (optional)

Features: `auth`, `billing`, `compliance`, `dashboard`, `documents`, `facilities`, `fulfillment`, `marketing`, `patients`, `platform-admin`, `provider`, `schedule`, `settings`, `staff`, `statistics`.

### Library Modules

`apps/web/src/lib/{module}/` for cross-cutting concerns:
- `auth/` -- OpenFGA, JWT, tokens, role capabilities
- `errors/` -- SafeMessage, boundaries, retry, correlation
- `supabase/` -- Client creation (server/client)
- `trpc/` -- tRPC client setup
- `schedule/` -- Appointment mapping and authorization
- `mobile/` -- Mobile-specific service adapters (billing, patients, rate limiting)
- `compliance/` -- Consent management, audit logging
- `abdm/` -- FHIR mapping for ABHA health exchange
- `redis/` -- Redis client for caching/rate limiting
- `observability/` -- Monitoring and logging
- `notifications/` -- Notification dispatch
- `jobs/` -- Background job scheduling

### Zod Schema Convention

Input validation schemas are defined in `packages/api-client/src/schemas.ts` using Zod v4. Schemas use enum helpers for constrained values:

```typescript
const appointmentStatusSchema = z.enum(['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'])
const taskPrioritySchema = z.enum(['low', 'medium', 'high', 'urgent'])
```

tRPC routers reference these schemas via `.input(schemaName)`.

---

*Convention analysis: 2026-03-23*
