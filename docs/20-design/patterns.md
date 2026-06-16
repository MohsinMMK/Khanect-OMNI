# Frontend Patterns & Reference Maps

> UI-adjacent runtime helpers, data fetching, server functions, and verified route/feature inventories.


---

## Source: README.md

# Frontend Patterns

Use this folder for UI-adjacent runtime helpers: configuration, feature flags, i18n foundations, and data-fetching patterns that sit near the frontend layer.

## Verified Against

- `apps/web-vite/app/lib/config/runtime.ts`
- `apps/web-vite/app/lib/config/route-access.ts`
- `apps/web-vite/app/lib/config/runtime-shared.ts`
- `apps/web-vite/app/lib/server-fns/` (TanStack Start server functions)
- `apps/web-vite/app/lib/data-layer/` (TanStack Query hooks)

## What This Folder Owns

| Doc | Owns |
| --- | --- |
| [`configuration.md`](./configuration.md) | shared config objects, env-backed defaults, and config drift notes |
| [`feature-flags.md`](./feature-flags.md) | local feature-flag utilities and current exposure status |
| [`i18n.md`](./i18n.md) | runtime language helpers and current localization maturity |
| [`data-fetching.md`](./data-fetching.md) | TanStack Start server functions and data fetching patterns |

## Current Status

- Live screen data flow is primarily **TanStack Start server functions + TanStack Query**.
- Config and utilities exist in the repo, but they are not the main shell or route source of truth.
- Server functions in `app/lib/server-fns/` are the default production data path.
- Route and shell ownership belong in [`../reference-map/`](../reference-map/README.md), not here.

## Practical Rules

- If the task changes route structure or persona layout, leave this folder and go to `reference-map/`.
- If the task changes a screen implementation, start at `screen-specs/` and the owning feature file.
- If a helper pattern exists in code but is not broadly adopted, document that as limited adoption rather than as platform-wide law.

## Related Docs

- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
- [`../reference-map/layout-and-shell.md`](../reference-map/layout-and-shell.md)
- [`../screen-specs/README.md`](../screen-specs/README.md)


---

## Source: configuration.md

# Configuration

## Verified Against

- `apps/web-vite/app/lib/config/runtime.ts`
- `apps/web-vite/app/lib/config/runtime-shared.ts`
- `apps/web-vite/app/lib/config/route-access.ts`

## Current Config Sources

| Object | Purpose |
| --- | --- |
| `APP_CONFIG` | application metadata, feature defaults, API defaults, pagination, auth, upload, compliance settings |
| `UI_CONFIG` | layout constants, animation defaults, breakpoints, z-index, data-display defaults |
| `THEME_CONFIG` | theme preset list, mode defaults, font variables, radius scale |
| `NAV_CONFIG` | secondary route-label metadata for some personas |
| `ERROR_MESSAGES` | centralized user-facing error strings |
| `env` | validated browser-safe environment access and feature-env defaults |

## Important Caveats

- `UI_CONFIG` is not the source of truth for the live shell. The current right drawer implementation is `w-[480px]`, even though `UI_CONFIG.layout.rightSidebar.width` still says `384`.
- `NAV_CONFIG` is not the authoritative navigation map for active web routes. The live sidebar contract is `apps/web-vite/app/components/shell/sidebar-config.ts`.
- `ConfigPreview`, `ConfigPanel`, and related config components exist under `apps/web-vite/app/components/config`, but the current route tree does not mount them as a primary user-facing settings surface.

## Environment Model

`env.ts` currently validates and exposes:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_VERSION`
- `NEXT_PUBLIC_APP_ENV`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_WS_URL`
- optional feature flags such as `NEXT_PUBLIC_FEATURE_ANALYTICS`, `NEXT_PUBLIC_FEATURE_NOTIFICATIONS`, and `NEXT_PUBLIC_FEATURE_AI`

Build and test fallbacks exist for the required Supabase values. Do not document those fallbacks as production behavior.

## How To Use This Doc

- Use `APP_CONFIG` and `env` when you need the current repo-level configuration surface.
- Use `sidebar-config.ts`, `AppShell.tsx`, or `RightSidebarDrawer.tsx` when the question is about live navigation or shell measurements.
- If config and live implementation disagree, follow [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md).

## Related Docs

- [`./feature-flags.md`](./feature-flags.md)
- [`./data-fetching.md`](./data-fetching.md)
- [`../reference-map/layout-and-shell.md`](../reference-map/layout-and-shell.md)


---

## Source: data-fetching.md

# Data Fetching

## Verified Against

- `apps/web-vite/app/lib/server-fns/` (TanStack Start server functions)
- `apps/web-vite/app/lib/data-layer/` (TanStack Query hooks and runtime)
- `apps/web-vite/app/lib/server-fns/middleware/` (JWT, tenant context, audit)

## Current Default Path

The live web app primarily uses **TanStack Start server functions + TanStack Query**.

| Use case | Current path |
| --- | --- |
| server function | `createServerFn()` in `app/lib/server-fns/*.ts` |
| query hook | `useQuery()` from `@tanstack/react-query` |
| mutation hook | `useMutation()` from `@tanstack/react-query` |
| data layer hooks | `@khanect/data-layer` package |
| query client defaults | `src/lib/data-layer/runtime.ts` |

## TanStack Start Server Functions

Server functions are defined using `createServerFn()` and located in `app/lib/server-fns/`:

```ts
import { createServerFn } from '@tanstack/react-start';

export const getPatients = createServerFn({ method: 'GET' })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // Server-side logic with tenant isolation
    return fetchPatients(context.tenantId);
  });
```

Features:
- Type-safe server-side code with automatic client-side calling
- Middleware chain for auth, tenant context, and audit logging
- Multi-tenant isolation enforced at the server function level

## Practical Rules

- Use TanStack Start server functions for all new data fetching needs
- Import server functions directly from `~/lib/server-fns/*`
- Use `@khanect/data-layer` for shared query hooks and query options
- Always include the middleware chain for protected routes

## Related Docs

- [`./configuration.md`](./configuration.md)
- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
- [`../screen-specs/admin/compliance.md`](../screen-specs/admin/compliance.md)


---

## Source: data-fetching.md

# Data Fetching

## Verified Against

- `apps/web-vite/app/lib/server-fns/` (TanStack Start server functions)
- `apps/web-vite/app/lib/data-layer/` (TanStack Query hooks and runtime)
- `apps/web-vite/app/lib/server-fns/middleware/` (JWT, tenant context, audit)

## Current Default Path

The live web app primarily uses **TanStack Start server functions + TanStack Query**.

| Use case | Current path |
| --- | --- |
| server function | `createServerFn()` in `app/lib/server-fns/*.ts` |
| query hook | `useQuery()` from `@khanect/react-query` |
| mutation hook | `useMutation()` from `@khanect/react-query` |
| data layer hooks | `@khanect/data-layer` package |
| query client defaults | `src/lib/data-layer/runtime.ts` |

## TanStack Start Server Functions

Server functions are defined using `createServerFn()` and located in `app/lib/server-fns/`:

```ts
import { createServerFn } from '@tanstack/react-start';

export const getPatients = createServerFn({ method: 'GET' })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // Server-side logic with tenant isolation
    return fetchPatients(context.tenantId);
  });
```

Features:
- Type-safe server-side code with automatic client-side calling
- Middleware chain for auth, tenant context, and audit logging
- Multi-tenant isolation enforced at the server function level

## Practical Rules

- Use TanStack Start server functions for all new data fetching needs
- Import server functions directly from `~/lib/server-fns/*`
- Use `@khanect/data-layer` for shared query hooks and query options
- Always include the middleware chain for protected routes

## Related Docs

- [`./configuration.md`](./configuration.md)
- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)
- [`../screen-specs/admin/compliance.md`](../screen-specs/admin/compliance.md)


---

## Source: feature-flags.md

# Feature Flags

## Verified Against

- `apps/web-vite/app/lib/config/runtime.ts`
- `apps/web-vite/app/lib/config/runtime-shared.ts`

## Current Implementation

The repo has a local feature-flag utility with localStorage overrides.

| Concern | Current implementation |
| --- | --- |
| Hook for one flag | `useFeatureFlag(flag)` |
| Hook for all flags | `useFeatureFlags()` |
| Gate component | `FeatureGate` |
| Override storage | `localStorage["khanect-feature-flags"]` |
| Broadcast event | `feature-flag-change` |

## Available Flags

| Flag | Default |
| --- | --- |
| `analytics` | `false` |
| `notifications` | `false` |
| `realTime` | `true` |
| `aiAssistant` | `false` |
| `darkMode` | `true` |
| `multiLanguage` | `false` |
| `betaFeatures` | `false` |
| `maintenanceMode` | `false` |

Defaults come from `APP_CONFIG` plus hardcoded fallback states in `feature-flags.tsx`.

## Current Exposure Status

- The support UI exists: `FeatureFlagPanel`, `ConfigPanel`, and `ConfigPreview`.
- As of the March 24, 2026 code scan, those config components are present in the repo but are not mounted by the active route tree.
- Treat this system as an available helper layer, not as a heavily used production control plane.

## Practical Rules

- Do not confuse feature flags with auth or persona gating.
- If a rollout decision changes route access, update route and RBAC logic, not just a local flag.
- If you document a new flag, also document where it is surfaced and how it is overridden.

## Related Docs

- [`./configuration.md`](./configuration.md)
- [`./i18n.md`](./i18n.md)
- [`../reference-map/source-of-truth.md`](../reference-map/source-of-truth.md)


---

## Source: i18n.md

# Internationalization

## Verified Against

- `apps/web-vite/app/lib/config/runtime.ts`

## Current Implementation

The repo includes a local i18n utility with runtime language switching.

| Concern | Current implementation |
| --- | --- |
| Hook | `useTranslation()` |
| Direct translation function | `t(key, params?)` |
| Formatting helpers | `formatNumber`, `formatCurrency`, `formatDate`, `formatRelativeTime` |
| Storage key | `khanect-language` |
| Broadcast event | `language-change` |

## Supported Language Codes In Code

- `en`
- `hi`
- `ta`
- `te`
- `mr`
- `gu`
- `bn`

## Maturity Notes

- The default language is `en`.
- `APP_CONFIG.features.multiLanguage` is currently `false`.
- `i18n.ts` seeds an English dictionary and the utility surface, but the active web UI is not yet documented or implemented as fully localized.
- `LanguageSelector` exists as a reusable config component, but it is not currently wired into an active route.

## Practical Rules

- Use the helpers for new shared components when localization matters.
- Do not claim a screen is translated unless its copy has actually been moved to keys and tested.
- Keep formatting decisions close to the i18n helpers instead of duplicating `Intl.*` calls everywhere.

## Related Docs

- [`./feature-flags.md`](./feature-flags.md)
- [`./data-fetching.md`](./data-fetching.md)
- [`../typography/README.md`](../typography/README.md)


---

## Source: README.md

# Data Layer

TanStack Query hooks and data fetching patterns for the Khanect OMNI frontend.

## Overview

The `@khanect/data-layer` package provides:
- **TanStack Query hooks** for server state management
- **Query options** for prefetching and cache configuration
- **Valibot contracts** for runtime type validation
- **Query keys** for cache invalidation

## Package Structure

```
packages/data-layer/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ contracts/          # Valibot validation schemas
â”‚   â”œâ”€â”€ patients/           # Patient domain hooks
â”‚   â”œâ”€â”€ staff/              # Staff domain hooks
â”‚   â”œâ”€â”€ schedule/           # Schedule/appointment hooks
â”‚   â”œâ”€â”€ billing/            # Billing hooks
â”‚   â”œâ”€â”€ alerts/             # Alert hooks
â”‚   â”œâ”€â”€ tasks/              # Task hooks
â”‚   â”œâ”€â”€ documents/          # Document hooks
â”‚   â”œâ”€â”€ compliance/         # Compliance hooks
â”‚   â”œâ”€â”€ facilities/         # Facilities hooks
â”‚   â”œâ”€â”€ fulfillment/        # Fulfillment hooks
â”‚   â”œâ”€â”€ statistics/         # Statistics hooks
â”‚   â”œâ”€â”€ tenant/             # Tenant context hooks
â”‚   â”œâ”€â”€ wards/              # Ward management hooks
â”‚   â”œâ”€â”€ client/             # Query client configuration
â”‚   â”œâ”€â”€ query/              # Query keys
â”‚   â””â”€â”€ runtime/            # Mobile runtime helpers
```

## Usage Pattern

### Basic Query Hook

```tsx
import { usePatients } from '@khanect/data-layer';

function PatientList() {
  const { data, isLoading, error } = usePatients();
  
  if (isLoading) return <Loading />;
  if (error) return <Error message={error.message} />;
  
  return <PatientTable data={data} />;
}
```

### With Parameters

```tsx
import { usePatient } from '@khanect/data-layer';

function PatientDetail({ id }: { id: string }) {
  const { data, isLoading } = usePatient({ id });
  // ...
}
```

### Mutation Hook

```tsx
import { useCreatePatient } from '@khanect/data-layer';

function NewPatientForm() {
  const mutation = useCreatePatient();
  
  const onSubmit = (data: CreatePatientInput) => {
    mutation.mutate(data);
  };
  // ...
}
```

## Domain Hooks Reference

| Domain | Query Hooks | Mutation Hooks | File |
|--------|-------------|----------------|------|
| Patients | `usePatients`, `usePatient` | `useCreatePatient`, `useUpdatePatient`, `useDeletePatient` | `patients/hooks.ts` |
| Staff | `useStaff`, `useStaffMember` | `useCreateStaff`, `useUpdateStaff` | `staff/hooks.ts` |
| Schedule | `useAppointments`, `useAppointment` | `useCreateAppointment`, `useCancelAppointment` | `schedule/hooks.ts` |
| Billing | `useInvoices`, `useInvoice` | `useCreateInvoice`, `useProcessPayment` | `billing/hooks.ts` |
| Alerts | `useAlerts` | `useDismissAlert`, `useCreateAlert` | `alerts/hooks.ts` |
| Tasks | `useTasks`, `useTask` | `useCreateTask`, `useCompleteTask` | `tasks/hooks.ts` |
| Documents | `useDocuments` | `useUploadDocument` | `documents/hooks.ts` |
| Compliance | `useComplianceChecks` | - | `compliance/hooks.ts` |

## Query Options

Query options objects allow prefetching in loaders:

```tsx
import { patientsQueryOptions } from '@khanect/data-layer';

// In route loader
export const Route = createFileRoute('/patients')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(patientsQueryOptions());
  },
});
```

## Query Keys

Query keys follow a hierarchical pattern for cache management:

```
['patients']                    # All patients
['patients', { filters }]       # Filtered patients
['patients', id]                # Single patient
['appointments']                # All appointments
['appointments', { dateRange }] # Date-filtered appointments
```

## Mobile Runtime

Special configuration for mobile apps with offline support:

```tsx
import { createMobileRuntime } from '@khanect/data-layer';

const runtime = createMobileRuntime({
  queryClientConfig: {
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 1000 * 60 * 30,   // 30 minutes
      },
    },
  },
});
```

## Cache Invalidation

Common invalidation patterns:

```tsx
import { queryClient } from '@khanect/data-layer';

// Invalidate all patient queries
queryClient.invalidateQueries({ queryKey: ['patients'] });

// Invalidate specific patient
queryClient.invalidateQueries({ queryKey: ['patients', id] });
```

## Error Handling

Hooks use standard TanStack Query error handling:

```tsx
const { error, isError } = usePatients();

if (isError) {
  // error is typed based on your server function error handling
  console.error(error.message);
}
```


---

## Source: README.md

# Server Functions

TanStack Start `createServerFn` patterns for the Khanect OMNI web frontend.

## Overview

Server functions in `apps/web-vite/app/lib/server-fns/` provide:
- **Type-safe server-side code** with automatic client-side calling
- **Middleware chain** for auth, tenant context, and audit logging
- **tRPC integration** for backend communication
- **Multi-tenant isolation** enforced at the server function level

## File Organization

```
app/lib/server-fns/
â”œâ”€â”€ middleware/              # Reusable middleware
â”‚   â”œâ”€â”€ jwt-interceptor.ts   # JWT token injection
â”‚   â”œâ”€â”€ tenant-context.ts    # Tenant isolation
â”‚   â”œâ”€â”€ audit-log.ts         # DPDP audit logging
â”‚   â””â”€â”€ authorization.ts     # OpenFGA authorization
â”œâ”€â”€ auth.ts                  # Authentication functions
â”œâ”€â”€ patients.ts              # Patient CRUD
â”œâ”€â”€ staff.ts                 # Staff management
â”œâ”€â”€ schedule.ts              # Appointments
â”œâ”€â”€ billing.ts               # Invoicing & payments
â”œâ”€â”€ statistics.ts            # Reports & analytics
â”œâ”€â”€ compliance.ts            # DPDP compliance
â”œâ”€â”€ documents.ts             # Document handling
â”œâ”€â”€ facilities.ts            # Facilities data
â”œâ”€â”€ fulfillment.ts           # Pharmacy/fulfillment
â”œâ”€â”€ platform.ts              # Platform admin
â”œâ”€â”€ ai.ts                    # AI assistant
â”œâ”€â”€ livekit.ts               # LiveKit tokens
â”œâ”€â”€ tenant.ts                # Tenant operations
â””â”€â”€ with-auth.ts             # Auth HOC
```

## Basic Pattern

### Simple Server Function

```ts
import { createServerFn } from '@tanstack/react-start';

export const getPatients = createServerFn({ method: 'GET' })
  .handler(async () => {
    const patients = await fetchPatients();
    return patients;
  });
```

### With Middleware Chain

```ts
import { createServerFn } from '@tanstack/react-start';
import { jwtInterceptorMiddleware } from './middleware/jwt-interceptor';
import { tenantFunctionMiddleware } from './middleware/tenant-context';

export const getPatients = createServerFn({ method: 'GET' })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // context.userId, context.tenantId available
    const patients = await fetchPatients(context.tenantId);
    return patients;
  });
```

### With Input Validation

```ts
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

const CreatePatientSchema = z.object({
  name: z.string(),
  phone: z.string(),
});

export const createPatient = createServerFn({ method: 'POST' })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .validator(CreatePatientSchema)
  .handler(async ({ context, data }) => {
    const patient = await createPatientInDB({
      ...data,
      tenantId: context.tenantId,
    });
    return patient;
  });
```

## Middleware Chain

The standard middleware chain for protected routes:

```
jwtInterceptorMiddleware â†’ tenantFunctionMiddleware â†’ auditLogMiddleware â†’ authorizationMiddleware
```

### JWT Interceptor Middleware

Injects the Supabase JWT from browser session into request headers:

```ts
// Solves cross-origin cookie issue (localhost:3000 â†’ db.khanect.com)
export const jwtInterceptorMiddleware = createMiddleware()
  .server(async ({ next }) => {
    const session = await getSupabaseSession();
    // Inject JWT into headers for downstream use
    return next({
      context: {
        token: session?.access_token,
      },
    });
  });
```

### Tenant Context Middleware

Extracts and validates tenant context:

```ts
export const tenantFunctionMiddleware = createMiddleware()
  .server(async ({ next, context }) => {
    const tenantId = extractTenantFromToken(context.token);
    return next({
      context: {
        tenantId,
        userId: extractUserFromToken(context.token),
      },
    });
  });
```

## Client Usage

Server functions are called like regular async functions:

```tsx
import { getPatients, createPatient } from '~/lib/server-fns/patients';

// In component
const patients = await getPatients();

// Mutation
const newPatient = await createPatient({ data: patientData });
```

## Testing

Server functions are tested with Vitest:

```ts
// schedule.test.ts
import { describe, it, expect } from 'vitest';
import { getSchedule } from './schedule';

describe('getSchedule', () => {
  it('returns schedule for tenant', async () => {
    const result = await getSchedule({ data: { date: '2024-01-01' } });
    expect(result).toBeDefined();
  });
});
```

## Security Rules

1. **Always use middleware chain** for protected routes
2. **Never bypass tenant isolation** - always use context.tenantId
3. **Use SafeMessage pattern** - don't expose internal errors
4. **Validate all inputs** with Zod or Valibot
5. **Audit log sensitive operations** - use auditLogMiddleware

## Complete Example

```ts
// patients.ts
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { jwtInterceptorMiddleware } from './middleware/jwt-interceptor';
import { tenantFunctionMiddleware } from './middleware/tenant-context';
import { auditLogMiddleware } from './middleware/audit-log';

const UpdatePatientSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  phone: z.string().optional(),
});

export const updatePatient = createServerFn({ method: 'POST' })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    auditLogMiddleware,
  ])
  .validator(UpdatePatientSchema)
  .handler(async ({ context, data }) => {
    // tenantId is guaranteed to be set
    const patient = await updatePatientInDB({
      id: data.id,
      tenantId: context.tenantId,
      updates: {
        name: data.name,
        phone: data.phone,
      },
    });
    
    return patient;
  });
```


---

## Source: README.md

# Frontend Reference Map

Use this folder to navigate the live frontend by route, feature, and shell behavior.

## Open First

| Need | Open |
| --- | --- |
| Route inventory | [`routes.md`](./routes.md) |
| Feature ownership | [`features.md`](./features.md) |
| Layout and shell behavior | [`layout-and-shell.md`](./layout-and-shell.md) |
| Source-of-truth rules | [`source-of-truth.md`](./source-of-truth.md) |

## Scope

This folder is the bridge between:

- live implementation in `apps/web-vite/app/routes` and `apps/web-vite/app/components`
- UI rules in `docs/reference/`
- broader architecture docs in `docs/10-system/` and `AGENTS.md`

It is intentionally code-backed and inventory-heavy. If a detail is not verified from source, it should not be stated here as fact.

## TanStack Router File-Based Routing

The web-vite app uses TanStack Router with file-based routing:

- Routes are defined by files in `apps/web-vite/app/routes/`
- `autoCodeSplitting: true` in the TanStack bundler plugin enables automatic code splitting
- `.lazy.tsx` files are the manual file-based split for non-critical route config via `createLazyFileRoute`
- Underscore prefix (`_`) creates layout routes
- Dollar sign (`$`) creates route parameters
- The repo uses a mixed flat/directory route tree

Example route file structure:
```
routes/
â”œâ”€â”€ __root.tsx                        # Root layout with html/head/body
â”œâ”€â”€ _auth.tsx                         # Auth group layout
â”œâ”€â”€ _auth.login.tsx                   # /login route config
â”œâ”€â”€ _auth.login.lazy.tsx              # /login route component
â”œâ”€â”€ _authenticated.tsx                # Authenticated group layout
â”œâ”€â”€ _authenticated._admin.tsx         # Admin persona layout
â”œâ”€â”€ _authenticated._admin.patients.tsx      # /patients route config
â”œâ”€â”€ _authenticated._admin.patients.lazy.tsx # /patients route component
â””â”€â”€ _authenticated.voice.index.tsx    # /voice index route inside a directory-style branch
```

## Related Docs

- [`../README.md`](../README.md) for task-oriented entry points
- [`../INDEX.md`](../INDEX.md) for fast constants and shell notes
- [`../screen-specs/README.md`](../screen-specs/README.md) for persona-owned screen docs


---

## Source: features.md

# Feature Ownership Map

Verified against the current `apps/web-vite` route and feature ownership model.

## Feature Domains

| Feature folder | Primary purpose | Main entry points | Related docs |
| --- | --- | --- | --- |
| `auth` | client auth flows, tenant bootstrap, role context | `context/TenantContext.tsx`, `services/clientAuthService.ts`, `services/clientTenantService.ts` | `docs/auth/`, [`source-of-truth.md`](./source-of-truth.md) |
| `billing` | admin billing workspace | `components/BillingPage.tsx` | [`../screen-specs/admin/billing.md`](../screen-specs/admin/billing.md) |
| `compliance` | DPDP and ABDM compliance workspace | `components/ComplianceDashboard.tsx` and compliance panels | [`../screen-specs/admin/compliance.md`](../screen-specs/admin/compliance.md) |
| `dashboard` | admin overview, analytics widgets, shared command palette, worklist pieces | `components/DashboardPageClient.tsx`, `components/StatsBentoCards.tsx`, `components/analytics/*` | [`../screen-specs/admin/dashboard.md`](../screen-specs/admin/dashboard.md), [`../screen-specs/admin/statistics.md`](../screen-specs/admin/statistics.md) |
| `documents` | document library and base management | `components/DocumentsPage.tsx` | [`../screen-specs/admin/documents.md`](../screen-specs/admin/documents.md) |
| `facilities` | facilities queue widgets and alerts | `components/JobStream.tsx`, `components/JobCard.tsx`, `components/PriorityAlert.tsx` | [`../screen-specs/facilities/my-jobs.md`](../screen-specs/facilities/my-jobs.md), [`../screen-specs/facilities/alerts.md`](../screen-specs/facilities/alerts.md), [`../screen-specs/facilities/location-map.md`](../screen-specs/facilities/location-map.md) |
| `fulfillment` | fulfillment board, queue, and inventory surfaces | `components/KanbanBoard.tsx`, `components/ServiceQueue.tsx`, `components/InventoryAlerts.tsx` | [`../screen-specs/fulfillment/fulfillment-board.md`](../screen-specs/fulfillment/fulfillment-board.md), [`../screen-specs/fulfillment/queue.md`](../screen-specs/fulfillment/queue.md), [`../screen-specs/fulfillment/inventory.md`](../screen-specs/fulfillment/inventory.md), [`../screen-specs/fulfillment/alerts.md`](../screen-specs/fulfillment/alerts.md) |
| `marketing` | public root landing page and auth entry surface | `apps/web-vite/app/routes/index.tsx` | `reference-map only` |
| `patients` | patient list, detail, registration, ABDM consent | `pages/PatientsIndexPageContent.tsx`, `pages/NewPatientPageContent.tsx`, `pages/PatientDetailsPageContent.tsx` | [`../screen-specs/admin/patients.md`](../screen-specs/admin/patients.md), [`../screen-specs/provider/patients.md`](../screen-specs/provider/patients.md) |
| `platform-admin` | cross-tenant platform administration | `pages/PlatformOverviewPage.tsx`, `pages/HospitalsPage.tsx`, `pages/HospitalDetailPage.tsx`, `pages/UsersPage.tsx`, `pages/PlatformSettingsPage.tsx` | [`../screen-specs/platform/overview.md`](../screen-specs/platform/overview.md), [`../screen-specs/platform/hospitals.md`](../screen-specs/platform/hospitals.md), [`../screen-specs/platform/hospital-detail.md`](../screen-specs/platform/hospital-detail.md), [`../screen-specs/platform/users.md`](../screen-specs/platform/users.md), [`../screen-specs/platform/settings.md`](../screen-specs/platform/settings.md) |
| `provider` | provider dashboard widgets and copilot panels | `components/TaskStream.tsx`, `components/SmartAlerts.tsx`, provider copilot sidebars | [`../screen-specs/provider/dashboard.md`](../screen-specs/provider/dashboard.md) |
| `schedule` | shared schedule experience reused by multiple personas | `pages/SchedulePageContent.tsx` | [`../screen-specs/admin/schedule.md`](../screen-specs/admin/schedule.md), [`../screen-specs/provider/schedule.md`](../screen-specs/provider/schedule.md), [`../screen-specs/facilities/schedule.md`](../screen-specs/facilities/schedule.md), [`../screen-specs/fulfillment/schedule.md`](../screen-specs/fulfillment/schedule.md) |
| `settings` | shared settings experience reused by multiple personas | `pages/SettingsPageContent.tsx`, `hooks/useColorTheme.ts` | [`../screen-specs/admin/settings.md`](../screen-specs/admin/settings.md), [`../screen-specs/provider/settings.md`](../screen-specs/provider/settings.md), [`../screen-specs/facilities/settings.md`](../screen-specs/facilities/settings.md), [`../screen-specs/fulfillment/settings.md`](../screen-specs/fulfillment/settings.md) |
| `staff` | staff management surface and billing copilot | `components/StaffPageContent.tsx`, `components/StaffBillingCopilotSidebar.tsx` | [`../screen-specs/admin/staff.md`](../screen-specs/admin/staff.md) |
| `statistics` | route-driven reports, executive insight strip, and headless dashboard tabs | `components/statistics/StatisticsReportsDashboard.tsx`, `lib/server-fns/statistics.ts`, `lib/statistics/reporting-view-model.ts` | [`../screen-specs/admin/statistics.md`](../screen-specs/admin/statistics.md) |

## Ownership Rules

- Use `apps/web-vite/app/app` to locate the route wrapper.
- Use the feature folder to locate the primary UI or page-content implementation.
- Use `screen-specs/` to document the UX contract only after the route-to-feature mapping is verified.

## Current Gaps

- no uncovered feature-domain screen specs remain in the current web route tree
- keep this map synchronized when a feature adds a new page entry without a matching screen-spec update


---

## Source: layout-and-shell.md

# Layout and Shell Map

Verified against:

- `apps/web-vite/app/app/layout.tsx`
- `apps/web-vite/app/app/(dashboard)/layout.tsx`
- `apps/web-vite/app/app/(provider)/layout.tsx`
- `apps/web-vite/app/app/(facilities)/layout.tsx`
- `apps/web-vite/app/app/(fulfillment)/layout.tsx`
- `apps/web-vite/app/app/(platform)/layout.tsx`
- `apps/web-vite/app/components/shell/AppShell.tsx`
- `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx`
- `apps/web-vite/app/components/shell/sidebar-config.ts`

## Root App Shell

`apps/web-vite/app/app/layout.tsx` provides the outer application frame:

- `TRPCProvider`
- `ThemeProvider`
- `TooltipProvider`
- root `Toaster`
- `Outfit` as `--font-sans`

This file is the source of truth for global providers and top-level body structure.

## Route-Group Shells

| Route group | Layout file | Shell | Notes |
| --- | --- | --- | --- |
| root | `apps/web-vite/app/app/layout.tsx` | provider shell only | no persona sidebar |
| `(auth)` | inherits root | route-owned auth pages | no persona shell |
| `(dashboard)` | `apps/web-vite/app/app/(dashboard)/layout.tsx` | `AppShell persona="admin"` | default admin shell |
| `(provider)` | `apps/web-vite/app/app/(provider)/layout.tsx` | `AppShell persona="provider"` | provider shell |
| `(facilities)` | `apps/web-vite/app/app/(facilities)/layout.tsx` | `AppShell persona="facilities"` | facilities shell |
| `(fulfillment)` | `apps/web-vite/app/app/(fulfillment)/layout.tsx` | `AppShell persona="fulfillment"` | fulfillment shell |
| `(platform)` | `apps/web-vite/app/app/(platform)/layout.tsx` | `PlatformLayout` | separate shell path, no `AppShell` |

## `AppShell`

`apps/web-vite/app/components/shell/AppShell.tsx` is the primary persona shell for:

- admin
- provider
- facilities
- fulfillment

### What It Composes

- `TenantProvider`
- `CommandPaletteProvider`
- `SidebarProvider`
- persona-specific left sidebar
- `TopNav`
- `RightSidebarDrawerProvider`
- content frame with `p-4`
- `CommandPalette`
- nested `Toaster`

### Behavior

| Concern | Current behavior |
| --- | --- |
| Sidebar selection | `AdminSidebar`, `ProviderSidebar`, `FacilitiesSidebar`, or `FulfillmentSidebar` by persona |
| Right drawer visibility | rendered only for `admin` and `provider`; toggles live in `TopNav` |
| Schedule overflow | `/schedule` and `/provider/schedule` use `overflow-hidden` in the main area |
| Content spacing | shell applies `p-4`; children render inside `div.p-0` |

## `RightSidebarDrawer`

`apps/web-vite/app/components/shell/RightSidebarDrawer.tsx` is the shared right drawer system. Toggle buttons live in `TopNav.tsx`.

### Current Dimensions

| Element | Value |
| --- | --- |
| Drawer panel | `w-[480px]` |
| Drawer offset | `right-4 top-[4.5rem] bottom-4` |

### Current Panel Support

| Persona | Supported panels in component | Currently rendered by `AppShell` |
| --- | --- | --- |
| admin | calendar, billing copilot | yes |
| provider | calendar, clinical copilot, compliance copilot | yes |
| facilities | none | no |
| fulfillment | billing copilot supported in component logic | no |

Implementation note:
- fulfillment-specific billing support exists in the drawer component, but `AppShell` does not currently render the drawer for the fulfillment persona.

## Sidebar Configuration

`apps/web-vite/app/components/shell/sidebar-config.ts` is the source of truth for persona navigation labels, hrefs, icons, and settings/profile paths.

### Current Config Objects

- `adminSidebarConfig`
- `providerSidebarConfig`
- `facilitiesSidebarConfig`
- `fulfillmentSidebarConfig`

### Known Navigation Drift

- `/engagement/education` exists as a dropdown sub-item under admin's Engagement group
- `/referrals` exists as a dropdown sub-item under admin's Engagement group
- All other admin config routes have matching route files
- Provider, Facilities, and Fulfillment configs now include Settings links that were previously missing

## Platform Layout Exception

`apps/web-vite/app/app/(platform)/layout.tsx` does not use `AppShell`.

It uses:

- `SidebarProvider`
- `PlatformSidebar`
- `SidebarInset`

That makes platform a separate shell family and a separate documentation concern from the four operational personas.

## Route-Level Exceptions

Some admin routes inside `(dashboard)` also wrap `AppShell` directly in the page file:

- `/compliance`
- `/api-docs`
- `/ai-assistant`

Those pages should be treated as implementation exceptions, not as the default shell pattern.


---

## Source: routes.md

# Route Inventory

Verified against `apps/web-vite/app/routes`.

## Coverage Legend

| Status | Meaning |
| --- | --- |
| `covered` | dedicated screen spec exists |
| `partial` | only part of the surface is documented |
| `reference-only` | intentionally documented here, not under persona specs |
| `missing` | route exists but no screen-spec doc exists yet |

## Public and Auth Routes

These routes are intentionally tracked here instead of under `screen-specs/`.

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/` | root | `apps/web-vite/app/routes/index.tsx` | same file, public landing page with auth CTAs | marketing | `reference-only` |
| `/login` | `(auth)` | `apps/web-vite/app/routes/_auth.login.tsx` | `apps/web-vite/app/routes/_auth.login.lazy.tsx` | auth | `reference-only` |
| `/signup` | `(auth)` | `apps/web-vite/app/routes/_auth.signup.tsx` | `apps/web-vite/app/routes/_auth.signup.lazy.tsx` | auth | `reference-only` |
| `/consent/[id]` | `(auth)` | `apps/web-vite/app/routes/_auth.consent.$id.tsx` | `apps/web-vite/app/routes/_auth.consent.$id.lazy.tsx` | patients | `reference-only` |
| `/unauthorized` | `(auth)` | `apps/web-vite/app/routes/_auth.unauthorized.tsx` | unauthorized access page | auth | `reference-only` |

## Admin Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._admin.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/dashboard` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.dashboard.tsx` | `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx` | dashboard | [`covered`](../screen-specs/admin/dashboard.md) |
| `/staff` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.staff.tsx` | `apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx` | staff | [`covered`](../screen-specs/admin/staff.md) |
| `/schedule` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.schedule.tsx` | `apps/web-vite/app/routes/_authenticated._admin.schedule.lazy.tsx` | schedule | [`covered`](../screen-specs/admin/schedule.md) |
| `/patients` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.patients.tsx` | `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx` | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/patients/new` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx` | same file | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/patients/$id` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx` | `PatientDetailPage` with tabs | patients | [`covered`](../screen-specs/admin/patients.md) |
| `/statistics` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.statistics.tsx` | `apps/web-vite/app/routes/_authenticated._admin.statistics.lazy.tsx` | statistics | [`covered`](../screen-specs/admin/statistics.md) |
| `/billing` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.billing.tsx` | `apps/web-vite/app/routes/_authenticated._admin.billing.lazy.tsx` | billing | [`covered`](../screen-specs/admin/billing.md) |
| `/documents` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.documents.tsx` | `apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx` | documents | [`covered`](../screen-specs/admin/documents.md) |
| `/settings` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` | same file | settings | [`covered`](../screen-specs/admin/settings.md) |
| `/compliance` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.compliance.tsx` | `apps/web-vite/app/routes/_authenticated._admin.compliance.lazy.tsx` | compliance | [`covered`](../screen-specs/admin/compliance.md) |
| `/api-docs` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.api-docs.tsx` | `apps/web-vite/app/routes/_authenticated._admin.api-docs.lazy.tsx` | dashboard | [`covered`](../screen-specs/admin/api-docs.md) |
| `/ai-assistant` | `_admin` | `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.tsx` | `apps/web-vite/app/routes/_authenticated._admin.ai-assistant.lazy.tsx` | dashboard | [`covered`](../screen-specs/admin/ai-assistant.md) |

## Provider Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._provider.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/provider` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.lazy.tsx` | provider | [`covered`](../screen-specs/provider/dashboard.md) |
| `/provider/patients` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.patients.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.patients.lazy.tsx` | patients | [`covered`](../screen-specs/provider/patients.md) |
| `/provider/patients/$id` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.patients.$id.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.patients.$id.lazy.tsx` | patients | [`covered`](../screen-specs/provider/patients.md) |
| `/provider/schedule` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.schedule.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.schedule.lazy.tsx` | schedule | [`covered`](../screen-specs/provider/schedule.md) |
| `/provider/settings` | `_provider` | `apps/web-vite/app/routes/_authenticated._provider.provider.settings.tsx` | `apps/web-vite/app/routes/_authenticated._provider.provider.settings.lazy.tsx` | settings | [`covered`](../screen-specs/provider/settings.md) |

## Facilities Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._facilities.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/facilities` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` | facilities | [`covered`](../screen-specs/facilities/my-jobs.md) |
| `/facilities/schedule` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.lazy.tsx` | schedule | [`covered`](../screen-specs/facilities/schedule.md) |
| `/facilities/map` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.lazy.tsx` | facilities | [`covered`](../screen-specs/facilities/location-map.md) |
| `/facilities/history` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.lazy.tsx` | facilities | [`covered`](../screen-specs/facilities/history.md) |
| `/facilities/alerts` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.lazy.tsx` | facilities | [`covered`](../screen-specs/facilities/alerts.md) |
| `/facilities/settings` | `_facilities` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.tsx` | `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.lazy.tsx` | settings | [`covered`](../screen-specs/facilities/settings.md) |

## Fulfillment Routes

Route-group shell: `apps/web-vite/app/routes/_authenticated._fulfillment.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/fulfillment` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.lazy.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/fulfillment-board.md) |
| `/fulfillment/queue` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.queue.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.queue.lazy.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/queue.md) |
| `/fulfillment/inventory` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/inventory.md) |
| `/fulfillment/alerts` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.lazy.tsx` | fulfillment | [`covered`](../screen-specs/fulfillment/alerts.md) |
| `/fulfillment/schedule` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.lazy.tsx` | schedule | [`covered`](../screen-specs/fulfillment/schedule.md) |
| `/fulfillment/settings` | `_fulfillment` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.tsx` | `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.lazy.tsx` | settings | [`covered`](../screen-specs/fulfillment/settings.md) |

## Platform Routes

Route-group shell: `apps/web-vite/app/routes/_platform.tsx`

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/platform` | `_platform` | `apps/web-vite/app/routes/_platform.platform.tsx` | `apps/web-vite/app/routes/_platform.platform.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/overview.md) |
| `/platform/hospitals` | `_platform` | `apps/web-vite/app/routes/_platform.platform.hospitals.tsx` | `apps/web-vite/app/routes/_platform.platform.hospitals.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/hospitals.md) |
| `/platform/hospitals/$id` | `_platform` | `apps/web-vite/app/routes/_platform.platform.hospitals.$id.tsx` | `apps/web-vite/app/routes/_platform.platform.hospitals.$id.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/hospital-detail.md) |
| `/platform/users` | `_platform` | `apps/web-vite/app/routes/_platform.platform.users.tsx` | `apps/web-vite/app/routes/_platform.platform.users.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/users.md) |
| `/platform/settings` | `_platform` | `apps/web-vite/app/routes/_platform.platform.settings.tsx` | `apps/web-vite/app/routes/_platform.platform.settings.lazy.tsx` | platform-admin | [`covered`](../screen-specs/platform/settings.md) |

## Voice Routes

| Route | Group | Wrapper file | Primary screen entry | Owner | Docs |
| --- | --- | --- | --- | --- | --- |
| `/voice` | `_authenticated` | `apps/web-vite/app/routes/_authenticated.voice.tsx` | `apps/web-vite/app/routes/_authenticated.voice.index.tsx` | voice | `missing` |

## Implementation Notes

- The app uses **TanStack Router file-based routing** with mixed flat and directory files
- Automatic code splitting is enabled by the TanStack bundler plugin; `.lazy.tsx` is only used when a route explicitly splits non-critical route config
- Route groups use underscore prefix (`_auth`, `_authenticated`, `_admin`, etc.) for layout organization
- Persona-based shells are defined in layout routes (`_authenticated._admin.tsx`, etc.)
- Components are colocated in `apps/web-vite/app/components/` by feature (not in separate `features/` folder)
- Server functions are in `apps/web-vite/app/lib/server-fns/` using `createServerFn`


---

## Source: source-of-truth.md

# Source of Truth

Use these rules whenever `docs/reference/` and the live frontend disagree.

## Authority Order

1. live implementation in `apps/web-vite/src`, `apps/web-vite/app/components`, and `apps/web-vite/app/lib`
2. verified inventories in `docs/reference/reference-map/`
3. screen behavior docs in `docs/reference/screen-specs/`
4. shared UI rules in the rest of `docs/reference/`
5. older screenshots, notes, or stale prose

## What Each Layer Owns

| Layer | Owns |
| --- | --- |
| `apps/web-vite/app/routes` | route tree, route wrappers, route-group layouts (TanStack Router) |
| `apps/web-vite/app/components/shell` | shell composition, sidebars, top nav (`AdminSidebar`, `ProviderSidebar`, etc.) |
| `apps/web-vite/app/components/*/index.ts` | primary screen implementations, page-content files |
| `apps/web-vite/app/lib/server-fns` | server functions using `createServerFn` |
| `apps/web-vite/app/lib/auth` | authentication logic, route guards, OpenFGA client |
| `docs/reference/reference-map` | verified navigation between routes, features, and shell files |
| `docs/reference/screen-specs` | screen behavior and UX notes tied to live files |
| `docs/10-system` + `AGENTS.md` | broader architecture, conventions, testing, concerns |

## Practical Rules

- If a screen doc and the route wrapper disagree, trust the route wrapper.
- If a shell note and the actual sidebar component disagree, trust the component.
- If a design rule is not present in code or guardrails, mark it as guidance instead of fact.
- If a route exists without a screen-spec doc, record the gap explicitly instead of guessing.

## Update Workflow

When changing frontend docs:

1. verify the live route or component file
2. update `reference-map/` if the route, feature, or shell map changed
3. update the relevant persona screen doc
4. update cross-cutting docs only if the shared rule actually changed

## TanStack Router Conventions

- Routes use TanStack file-based routing with a mixed flat/directory structure
- Automatic code splitting comes from the TanStack bundler plugin with `autoCodeSplitting: true`
- `.lazy.tsx` files are used only when a route explicitly splits non-critical route config with `createLazyFileRoute`
- Layout routes use underscore prefix (`_layout.tsx`)
- Route groups use underscore prefix (`_authenticated._admin.tsx`)
- Route parameters use `$` prefix (`patients.$id.tsx`)
- Index routes can use `index.tsx` in a directory route or the flat file equivalent supported by TanStack Router

## Related Files

- [`routes.md`](./routes.md)
- [`features.md`](./features.md)
- [`layout-and-shell.md`](./layout-and-shell.md)
- [`../screen-specs/README.md`](../screen-specs/README.md)
