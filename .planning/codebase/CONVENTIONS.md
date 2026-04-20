# Coding Conventions

> Last updated: 2026-04-16

This document captures the actual patterns found in the Khanect OMNI codebase. When in doubt, match the code closest to the file you are editing.

---

## Style & Formatting

- **Language targets:** TypeScript `strict` mode, ES2022, `jsx: "react-jsx"`, `moduleResolution: "bundler"`.
- **Web formatting:** `apps/web-vite` uses **vite-plus** (`vp`) for lint, format, and typecheck. Run `vp fmt`, `vp lint`, `vp check`, and `vp test` through the app directory. See `apps/web-vite/package.json` for the exact file globs.
- **Unused code:** `noUnusedLocals: true` and `noUnusedParameters: true` are enabled in `apps/web-vite/tsconfig.json`. CI will fail on unused imports or variables.
- **CSS:** Tailwind CSS v4 with `@tailwindcss/postcss`. No arbitrary values; use tokens or semantic variables (e.g. `bg-background`, `text-foreground`, `border-input`).
- **Spacing/layout:** `gap-*` is preferred over `space-y-*` / `space-x-*`. Layout padding is `p-4` (16px) by convention.

---

## Naming Conventions

| Target | Convention | Examples |
|--------|------------|----------|
| React components | PascalCase | `AverageWaitTimeCard.tsx`, `AppShell.tsx` |
| Component files | kebab-case for multi-word | `persona-card.tsx`, `error-components.tsx` |
| Hooks | camelCase, prefixed with `use` | `useDashboardLayout.ts`, `useReducedMotion.ts` |
| Utility functions | camelCase | `getBrowserTenantSession`, `createTestQueryClient` |
| Constants / maps | UPPER_SNAKE_CASE for static data | `PERIOD_LABELS`, `MOCK_DATA` |
| TypeScript types/interfaces | PascalCase, often suffixed | `TenantSession`, `AverageWaitTimeDatum` |
| Go packages | Match directory name, lowercase | `package agent`, `package abdm` |
| Go exported symbols | PascalCase | `func QueryAgent(...)`, `type Service struct` |
| Go unexported symbols | camelCase | `func writeJSON(...)`, `func resolveIdentity(...)` |
| Test files | Co-located: `.test.ts(x)` or `__tests__/*.test.ts` | `AverageWaitTimeCard.test.tsx` |
| Go tests | Co-located: `*_test.go` | `api_test.go`, `escalation_test.go` |

---

## Import Patterns

### Monorepo aliases (all surfaces)

```ts
// Preferred barrel import
import { Button, Card, cn } from "@khanect/ui";

// Tree-shaking sub-path import (acceptable when needed)
import { Button } from "@khanect/ui/components/button";
import { cn } from "@khanect/ui/lib/utils";
```

### Web-vite aliases

```ts
// App-local import
import { renderWithProviders } from "@/test/utils";
import { AppShell } from "@/components/shell/AppShell";
```

### Mobile aliases

```ts
import { ScreenHeader } from "@khanect/shared";
import { useAuthStore } from "../stores/authStore";
```

### Go imports

```go
import (
    "context"
    "time"

    authctx "backend/auth"
    "backend/tenant"
    "github.com/google/uuid"
)
```

> Internal packages use the module path prefix (`backend/...`). Alias only when the last path segment conflicts (e.g. `authctx "backend/auth"`).

---

## Component Patterns

### shadcn/ui monorepo pattern

All UI primitives live in `packages/ui/src/components/` and are exported from `packages/ui/src/index.ts`.

Example from `packages/ui/src/components/button.tsx`:

```tsx
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@khanect/ui/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md ...",
  {
    variants: {
      variant: { default: "...", outline: "...", /* ... */ },
      size: { default: "...", sm: "...", /* ... */ },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
```

### Phosphor icons only

`lucide-react` and `@radix-ui/react-icons` have been removed. All web icons are created via the `createIcon()` factory in `apps/web-vite/app/components/icons/phosphor.tsx`:

```tsx
import { Calendar as CalendarIcon } from "@phosphor-icons/react";

function createIcon(Icon: ComponentType<IconProps>): IconComponent {
  return function CompatIcon({ ...props }: IconProps) {
    return <Icon {...props} />;
  };
}

export const Calendar = createIcon(CalendarIcon);
```

### Typical web component structure

From `apps/web-vite/app/components/dashboard/AverageWaitTimeCard.tsx`:

```tsx
import { useState } from "react";
import { Card, CardHeader, CardTitle, cn } from "@khanect/ui";

export type TimePeriod = "this-week" | "last-week" | "last-month";

export interface AverageWaitTimeDatum {
  label: string;
  minutes: number;
}

export interface AverageWaitTimeCardProps {
  data: Record<TimePeriod, AverageWaitTimeDatum[]>;
}

const PERIOD_LABELS: Record<TimePeriod, string> = {
  "this-week": "This Week",
  /* ... */
};

export function formatWaitTime(minutes: number): string {
  /* pure helper */
}

export function AverageWaitTimeCard({ data }: AverageWaitTimeCardProps) {
  const [period, setPeriod] = useState<TimePeriod>("last-week");
  /* ... */
}
```

### Mobile shell pattern

Mobile apps use Expo Router with layouts in `src/app/_layout.tsx` and tab layouts in `src/app/(tabs)/_layout.tsx`. Shared screen shells come from `@khanect/shared`:

```tsx
import { ScreenHeader, ScreenWrapper } from "@khanect/shared";
```

---

## Error Handling

### Frontend (TypeScript/React)

- **Never expose internal errors to users.** Use safe, generic messages.
- Console logs are used heavily in auth flows for debugging (e.g. `[auth] _authenticated beforeLoad starting...`).
- TanStack Router routes use `errorComponent` (see `apps/web-vite/app/routes/_authenticated.tsx`).

### Backend (Go + Encore)

- Use `encore.dev/beta/errs` for typed errors:

```go
import "encore.dev/beta/errs"

return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
```

- Raw HTTP handlers in `services/backend/agent/api.go` use small helper functions:

```go
func writeError(w http.ResponseWriter, status int, errorType, message string) {
    writeJSON(w, status, map[string]any{
        "error":   errorType,
        "message": message,
    })
}
```

- Validation errors return `errs.InvalidArgument`, auth failures return `errs.PermissionDenied`, and missing resources return `errs.NotFound`.

---

## Server & Auth Patterns

### TanStack Start SSR auth flow

The web app uses a layered auth approach:

1. **Route `beforeLoad`** in `apps/web-vite/app/routes/_authenticated.tsx` guards authenticated routes at the router level.
2. **`createServerFn` middleware chain** protects server functions. `jwtInterceptorMiddleware` must be **first**, followed by `tenantFunctionMiddleware`.
3. **`getBrowserTenantSession()`** in `apps/web-vite/app/lib/auth/browser-session.ts` resolves the client-side session.
4. **`createSupabaseServerClient()`** in `apps/web-vite/app/lib/supabase/server.ts` provides SSR-safe Supabase access.

Example route guard (`apps/web-vite/app/routes/_authenticated.tsx`):

```tsx
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async (): Promise<AuthenticatedRouteContext> => {
    let session: TenantSession | null = null;
    try {
      session = await getBrowserTenantSession();
    } catch (error) {
      throw redirect({ to: "/login" });
    }
    if (!session || !session.userId || !session.tenantId) {
      throw redirect({ to: "/login" });
    }
    return { session };
  },
  pendingComponent: AuthLoading,
  errorComponent: AuthErrorComponent,
  component: AuthenticatedLayout,
});
```

Example server function with middleware (`apps/web-vite/app/lib/server-fns/middleware/`):

```tsx
import { jwtInterceptorMiddleware, tenantFunctionMiddleware } from "./middleware";

export const getPatients = createServerFn({ method: "GET" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // context.userId, context.tenantId, context.role available
    return fetchPatients(context.tenantId);
  });
```

> **Important:** `jwtInterceptorMiddleware` must always be **first** in the middleware chain.

### Supabase server client

From `apps/web-vite/app/lib/supabase/server.ts`:

```ts
export async function createSupabaseServerClient(
  cookieHeader?: string,
): Promise<SupabaseServerClient> {
  /* Uses VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY */
}

export function createSupabaseServiceClient(): SupabaseServiceClient {
  /* Uses SUPABASE_SERVICE_ROLE_KEY — only after authorization checks! */
}
```

---

## Security Patterns

### Tenant isolation

- **RLS policies** enforce multi-tenant isolation at the database level.
- Every patient-facing query includes `tenant_id` checks.
- The `profiles` table links a user to a single `tenant_id` and `role`.

### JWT validation

- Supabase GoTrue JWTs are validated on every API call.
- Browser sessions are fetched via `supabase.auth.getSession()` / `getUser()`.
- Server-side code never bypasses JWT validation.

### Service role key

- `createSupabaseServiceClient()` bypasses RLS and is only used after explicit authorization checks.
- The service role key is read from `SUPABASE_SERVICE_ROLE_KEY` (server-only env var).

### Safe messaging

- Internal Go errors are wrapped in `errs.Error` with sanitized messages.
- Frontend `errorComponent` patterns prevent stack traces from leaking to users.

---

## Go Service Patterns

### Encore API definitions

Two styles are used side-by-side in `services/backend/agent/api.go`:

1. **Structured Encore endpoints** (auto-marshalled JSON):

```go
//encore:api public method=POST path=/api/ai/triage/assess
func (s *Service) TriageAssess(ctx context.Context, req *TriageRequest) (*TriageResponse, error) {
    /* ... */
}
```

2. **Raw HTTP handlers** (for streaming / SSE):

```go
//encore:api public raw method=POST path=/api/ai/query/stream
func QueryAgentStream(w http.ResponseWriter, req *http.Request) {
    service, ok := getDefaultAgentService(w)
    if !ok { return }
    service.QueryAgentStream(req.Context(), w, req)
}
```

### Service initialization

Lazy singleton via `sync.OnceValues`:

```go
var defaultAgentService = sync.OnceValues(initService)
```

### Test helpers

Common pattern in Go tests:

```go
func testStartedAt() time.Time {
    return time.Now().Add(-5 * time.Minute)
}
```
