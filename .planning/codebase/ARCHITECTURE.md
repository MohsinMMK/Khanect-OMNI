# Khanect Omni Health - Architecture
Last Updated: 2026-02-26


## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                  │
├─────────────┬─────────────────┬─────────────────────────────────┤
│   Web App   │ Patient Mobile  │         Staff Mobile            │
│  (Next.js)  │    (Expo)       │          (Expo)                 │
└──────┬──────┴────────┬────────┴────────────────┬────────────────┘
       │               │                         │
       └───────────────┼─────────────────────────┘
                       │
              ┌────────▼────────┐
              │ @khanect/shared │
│             │  (Types/Zod)    │
              └────────┬────────┘
                       │
       ┌───────────────┼───────────────┐
       │               │               │
┌──────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
│  Supabase   │ │   Next.js   │ │   ABDM      │
│  Postgres   │ │    API      │ │  Adapter    │
└─────────────┘ └─────────────┘ └─────────────┘
```

## App Router Structure (Web)

```
app/
├── (auth)/                    # Auth routes group
│   ├── login/page.tsx
│   └── signup/page.tsx
├── (dashboard)/               # Main dashboard routes
│   ├── dashboard/page.tsx
│   ├── patients/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx     # Dynamic patient detail
│   ├── schedule/page.tsx
│   ├── billing/page.tsx
│   ├── documents/page.tsx
│   ├── settings/page.tsx
│   ├── analytics/page.tsx
│   └── statistics/page.tsx
├── (provider)/                # Provider persona routes
│   └── provider/
│       ├── patients/
│       ├── schedule/
│       └── settings/
├── (fulfillment)/             # Service persona routes
│   └── fulfillment/
│       ├── schedule/
│       └── settings/
├── (facilities)/              # Facilities persona routes
│   └── facilities/
│       ├── map/
│       ├── alerts/
│       ├── history/
│       └── settings/
├── super-admin/               # Super admin routes
├── auth/callback/             # OAuth callbacks
└── api/v1/                    # API routes
    ├── abdm/                  # ABDM compliance APIs
    │   ├── consent/
    │   ├── health-records/
    │   └── audit/
    └── mobile/                # Mobile app APIs
        ├── patients/
        ├── tasks/
        ├── wards/
        ├── scan/
        ├── sync/
        ├── upload/
        ├── push/
        └── alerts/
```

## Expo Router Structure (Mobile)

### Patient Mobile
```
app/
├── (tabs)/                    # Tab navigation
│   ├── _layout.tsx           # Tab configuration
│   ├── index.tsx             # Home
│   ├── appointments.tsx
│   ├── records.tsx
│   ├── messages.tsx
│   └── profile.tsx
└── _layout.tsx               # Root layout
```

### Staff Mobile
```
app/
├── (tabs)/                    # Tab navigation
│   ├── _layout.tsx           # Tab configuration
│   ├── index.tsx             # Rounds
│   ├── tasks.tsx
│   ├── scan.tsx              # Barcode scanner
│   └── alerts.tsx
├── patient/
│   └── [id].tsx              # Patient detail
└── _layout.tsx               # Root layout
```

## Component Architecture

### Web Components

```
components/
├── ui/                        # Primitive UI components
│   ├── button.tsx            # CVA-based variants
│   ├── card.tsx
│   ├── input.tsx
│   ├── dialog.tsx
│   ├── select.tsx
│   ├── tabs.tsx
│   └── ...
└── shared/
    ├── layout/               # Layout components
    │   ├── AppShell.tsx      # Main app shell
    │   ├── Sidebar.tsx
    │   ├── TopNavBar.tsx
    │   └── PageTransition.tsx
    └── providers/            # Context providers
        └── ThemeProvider.tsx
```

### Component Pattern: CVA (Class Variance Authority)

```typescript
// apps/web/src/components/ui/button.tsx
import { cva, type VariantProps } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "border border-input bg-background",
        // ...
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
  }
)
```

## Feature-Based Organization

```
features/
├── auth/
│   ├── context/              # React contexts
│   │   └── TenantContext.tsx
│   ├── hooks/                # Custom hooks
│   ├── lib/                  # Feature utilities
│   ├── services/             # API services
│   └── types/                # Feature types
├── dashboard/
│   └── components/           # Feature-specific components
├── patients/
│   ├── components/
│   │   ├── clinical/         # Clinical view components
│   │   ├── sidebar/          # Sidebar components
│   │   └── visit/            # Visit components
│   └── pages/                # Page-level components
├── schedule/
├── billing/
├── documents/
├── settings/
├── fulfillment/
├── facilities/
├── provider/
└── statistics/
```

## Data Flow

### Server Components (App Router)
```
Page Component (Server)
    │
    ├──► Supabase Server Client
    │       └── cookies-based auth
    │
    └──► Render with initial data
            │
            └──► Client Components
                    └──► Client-side interactions
```

### API Routes Pattern
```typescript
// apps/web/src/app/api/v1/mobile/patients/route.ts
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  // Role check
  // Tenant isolation
  // Query with RLS
  // Return standardized response
}
```

### Client State (Mobile)
```
Zustand Store
    │
    ├──► API Client
    │       └── Mobile API routes
    │
    └──► Local State
            └──► UI Components
```

## Key Abstractions

### 1. Supabase Client Factory

```typescript
// Server-side (cookies)
// apps/web/src/lib/supabase/server.ts
export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: { getAll, setAll }
  })
}

// Client-side (browser)
// apps/web/src/lib/supabase/client.ts
export function createClient() {
  return createBrowserClient(env.supabaseUrl, env.supabaseAnonKey)
}

// Mobile (secure storage)
// apps/mobile-patient/src/lib/supabase.ts
const ExpoSecureStoreAdapter = {
  getItem: async (key: string) => SecureStore.getItemAsync(key),
  setItem: async (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: async (key: string) => SecureStore.deleteItemAsync(key),
}
```

### 2. Tenant Context

```typescript
// apps/web/src/features/auth/context/TenantContext.tsx
interface TenantContextValue {
  tenant: Tenant | null
  profile: Profile | null
  isLoading: boolean
  error: Error | null
  isSuperAdmin: boolean
  reload: () => Promise<void>
}
```

### 3. API Response Standardization

```typescript
// packages/shared/src/types/index.ts
export interface ApiResponse<T> {
  data: T | null;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  } | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

### 4. Zod Validation Schemas

```typescript
// packages/shared/src/validators/index.ts
export const createPatientSchema = z.object({
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  // ...
});

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
```

## Security Architecture

### Row Level Security (RLS)

All tenant-scoped tables have RLS policies:

```sql
-- Example: Patients table
CREATE POLICY patients_tenant_isolation ON patients
    FOR ALL
    USING (tenant_id IN (
        SELECT tenant_id FROM users WHERE id = auth.uid()
    ));
```

### Role-Based Access Control (RBAC)

```typescript
// User roles
type UserRole = 'admin' | 'provider' | 'staff' | 'patient';

// Permission checking in API routes
if (!['staff', 'provider', 'admin'].includes(userData.role)) {
  return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 })
}
```

## Compliance Layer (ABDM/DPDP)

```
lib/compliance/
├── consent/
│   ├── consent-manager.ts    # Consent lifecycle
│   └── types.ts
└── audit/
    └── audit-logger.ts       # Audit trail

lib/abdm/
├── adapter.ts                # ABDM integration adapter
└── fhir-mapper.ts            # FHIR R4 mapping
```

## Mobile Sync Architecture

```
┌─────────────┐      Delta Sync      ┌─────────────┐
│   Mobile    │◄────────────────────►│   Server    │
│   Client    │   (pagination,       │   API       │
│             │    timestamp-based)  │             │
└──────┬──────┘                      └──────┬──────┘
       │                                    │
       ▼                                    ▼
┌─────────────┐                      ┌─────────────┐
│ Local Cache │                      │  Supabase   │
│ (Zustand +  │                      │   Database  │
│  AsyncStore)│                      │             │
└─────────────┘                      └─────────────┘
```

## Key Design Patterns

1. **Route Groups** for persona-based layouts: `(dashboard)`, `(provider)`, `(fulfillment)`, `(facilities)`
2. **Server Components** by default, client components for interactivity
3. **Feature-based organization** over type-based
4. **CVA** for component variant management
5. **Zod** for runtime validation
6. **RLS** for database-level tenant isolation
7. **Context Providers** for tenant/session state
8. **API Standardization** with consistent error/response shapes

