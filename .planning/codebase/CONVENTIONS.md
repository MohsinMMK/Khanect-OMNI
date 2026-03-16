# Khanect OMNI - Coding Conventions

> **Comprehensive coding standards for the Khanect OMNI Health platform.**
> This document defines naming patterns, code style, import organization, error handling, logging, and module design conventions.

---

## Table of Contents

1. [Naming Patterns](#1-naming-patterns)
2. [Code Style](#2-code-style)
3. [Import Organization](#3-import-organization)
4. [Error Handling](#4-error-handling)
5. [Logging](#5-logging)
6. [Function Design](#6-function-design)
7. [Module Design](#7-module-design)
8. [Security Conventions](#8-security-conventions)
9. [Examples by Language](#9-examples-by-language)

---

## 1. Naming Patterns

### TypeScript / React

| Entity | Pattern | Example |
|--------|---------|---------|
| Functions | `camelCase` | `getUserById`, `parseJwtPayload` |
| Types/Interfaces | `PascalCase` | `UserProfile`, `ApiResponse` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_RETRY_ATTEMPTS`, `DEFAULT_TIMEOUT_MS` |
| React Components | `PascalCase.tsx` | `UserCard.tsx`, `AppointmentModal.tsx` |
| Component Props | `PascalCaseProps` | `ButtonProps`, `SidebarProps` |
| Hooks | `useCamelCase` | `useAuth`, `useDashboardData` |
| Zod Schemas | `camelCaseSchema` | `userSchema`, `appointmentCreateSchema` |
| Feature folders | `kebab-case` | `schedule-management/`, `patient-registration/` |
| Utility files | `kebab-case.ts` | `date-helpers.ts`, `string-utils.ts` |
| Barrel files | `index.ts` | Re-exports from directory |

**Examples:**

```typescript
// apps/web/src/lib/utils.ts
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// apps/web/src/lib/auth/openfga.ts
export type AuthorizationAction =
  | 'patient.read'
  | 'patient.register'
  | 'appointment.book'

export interface AuthorizationInput {
  action: AuthorizationAction
  userId: string
  tenantId: string
}

// apps/web/src/components/ui/button.tsx
export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <ButtonPrimitive className={cn(buttonVariants({ variant, size, className }))} {...props} />
}
```

### Go (Backend)

| Entity | Pattern | Example |
|--------|---------|---------|
| Exported functions | `PascalCase` | `ValidatePatient`, `CreateAppointment` |
| Internal functions | `camelCase` | `normalizeRole`, `buildContextualTuples` |
| Structs | `PascalCase` | `Patient`, `Appointment`, `ServiceStats` |
| Interfaces | `PascalCase` | `TenantProvider`, `AuditLogger` |
| Constants | `PascalCase` or `camelCase` | `DefaultTimeout`, `maxRetries` |
| Packages | lowercase, no underscores | `patients`, `appointments`, `auth` |
| Test files | `*_test.go` | `patient_test.go`, `service_test.go` |
| Migration files | Encore timestamp format | `001_create_patients.up.sql` |

**Examples:**

```go
// services/backend/patients/patient.go
package patients

type Patient struct {
    ID          uuid.UUID `json:"id"`
    FirstName   string    `json:"first_name"`
    LastName    string    `json:"last_name"`
}

func (p *Patient) Validate() error {
    if p.FirstName == "" {
        return fmt.Errorf("first_name is required")
    }
    return nil
}

func (p *Patient) FullName() string {
    return p.FirstName + " " + p.LastName
}
```

### Files and Directories

```
apps/web/src/
├── components/
│   ├── ui/                    # Base UI primitives (kebab-case files)
│   │   ├── button.tsx
│   │   ├── button-variants.ts
│   │   └── index.ts           # Barrel export
│   └── shared/
│       └── layout/
│           ├── UniversalLayout.tsx    # PascalCase for components
│           ├── Sidebar.tsx
│           └── index.ts
├── features/                  # Domain-organized features
│   ├── auth/
│   ├── schedule/
│   ├── patients/
│   └── dashboard/
├── lib/                       # Service modules
│   ├── auth/
│   ├── errors/
│   └── supabase/
└── server/
    └── trpc/
        ├── routers/           # tRPC routers
        │   ├── schedule.ts
        │   └── abdm.ts
        └── context.ts

services/backend/
├── agent/                     # AI agent service
├── appointments/
├── patients/
│   ├── patient.go            # Domain model
│   ├── patient_test.go       # Unit tests
│   └── migrations/
│       └── 001_create_patients.up.sql
└── auth/
```

---

## 2. Code Style

### ESLint Configuration

The project uses ESLint 10.x with strict TypeScript rules:

```bash
# Root package.json
"devDependencies": {
  "eslint": "^10.0.3",
  "typescript": "^5.9.3"
}

# Run linting
pnpm lint
pnpm --filter @khanect/web run lint
```

**Key Rules:**
- `@typescript-eslint/no-explicit-any`: Discouraged, use `unknown` or proper types
- `@typescript-eslint/explicit-function-return-type`: Required for exported functions
- `no-console`: Warn in production code (use structured logging)
- `no-unused-vars`: Error on unused variables

### Tailwind v4 with OKLCH

**Location:** `apps/web/src/app/globals.css`

```css
/* Theme tokens using OKLCH color space */
:root {
  --radius: 0.45rem;
  --layout-content-gap: 16px;
  
  /* Primary palette: emerald */
  --primary: oklch(0.508 0.118 165.612);
  --primary-foreground: oklch(0.979 0.021 166.113);
  
  /* Chart colors */
  --chart-1: oklch(0.845 0.143 164.978);
  --chart-2: oklch(0.696 0.17 162.48);
  --chart-3: oklch(0.596 0.145 163.225);
  --chart-4: oklch(0.508 0.118 165.612);
  --chart-5: oklch(0.432 0.095 166.913);
}
```

**Runtime Palette Variants:**
- `emerald` (default)
- `sky`
- `teal`

### Layout Standards

**16px Padding Standard (UniversalLayout enforces `p-4`):**

```tsx
// apps/web/src/components/shared/layout/UniversalLayout.tsx
export function UniversalLayout({ children, persona }: UniversalLayoutProps) {
  return (
    <SidebarProvider>
      <div className="flex min-h-svh w-full">
        <SidebarComponent />
        <SidebarInset>
          <TopNavBar />
          {/* LAYOUT SPACING: 16px (p-4) - Single source of truth */}
          <div className="flex flex-1 min-w-0 overflow-hidden p-4">
            <main className="flex-1 min-w-0 overflow-y-auto">
              {children}
            </main>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
```

**Spacing Rules:**
- ✅ Use `gap-*` for component spacing
- ❌ Never use `space-y-*` or `space-x-*`
- ✅ Use semantic tokens: `var(--layout-content-gap)`
- ❌ No hardcoded pixel values

**Verification:**
```bash
pnpm run lint:layout    # Check 16px spacing compliance
pnpm run audit:shadcn   # Check shadcn/ui compliance
pnpm run audit:hardcoded # Find hardcoded values
```

---

## 3. Import Organization

### Import Order (TypeScript/React)

```typescript
// 1. External dependencies (React, Next.js, libraries)
import { type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { TRPCError } from '@trpc/server'

// 2. Internal aliases (@/, @khanect/)
import { Button } from "@/components/ui/button"
import { authorizeAccess } from "@/lib/auth/openfga"
import { scheduleEventCreateInputSchema } from '@khanect/api-client'

// 3. Relative imports (siblings, parents)
import { roleProcedure, router } from './trpc'
import type { TrpcContext } from './context'

// 4. Type-only imports (grouped last)
import type { Session } from '@supabase/supabase-js'
import type { VariantProps } from "class-variance-authority"
```

**Rules:**
- Blank lines between each group
- Sort alphabetically within groups
- Type imports last with `import type`
- No `../..` chains deeper than 2 levels (use `@/` aliases)

### Path Aliases

```json
// tsconfig.base.json or apps/web/tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./apps/web/src/*"],
      "@khanect/api-client": ["./packages/api-client/src"],
      "@khanect/shared": ["./packages/shared/src"]
    }
  }
}
```

---

## 4. Error Handling

### SafeMessage Pattern

**Location:** `apps/web/src/lib/errors/`

Never expose internal errors to clients. Use the SafeMessage pattern:

```typescript
// apps/web/src/lib/errors/messages.ts
export const ERROR_CODE_MESSAGES: Record<string, string> = {
  'AUTH_001': 'Your session has expired. Please sign in again.',
  'AUTH_002': 'Invalid credentials. Please check your email and password.',
  'PAT_001': 'Patient record not found.',
  'APT_001': 'Appointment slot is no longer available.',
  'ERR_001': 'An unexpected error occurred. Please try again.',
}

export function createAppError(error: unknown, overrides?: Partial<Omit<AppError, 'originalError'>>): AppError {
  const correlationId = getCorrelationId()
  
  return {
    code: overrides?.code || 'ERR_UNKNOWN',
    message: getUserFriendlyMessage(error),  // PII-safe
    severity: determineErrorSeverity(error),
    category: determineErrorCategory(error),
    correlationId,
    timestamp: new Date().toISOString(),
    retryable: isRetryableByCategory(category),
    originalError: error,  // For debugging only (not logged)
  }
}
```

### Correlation IDs

**Location:** `apps/web/src/lib/errors/correlation.ts`

```typescript
// Format: corr_<timestamp>_<random>
// Example: corr_1740743605123_a7f3k9m2

export function generateCorrelationId(): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 10)
  return `corr_${timestamp}_${random}`
}

export function createCorrelationHeaders(correlationId: string): Record<string, string> {
  return {
    'X-Correlation-Id': correlationId,
    'X-Request-Id': correlationId,
  }
}
```

### Error Boundaries

```typescript
// apps/web/src/lib/errors/boundary.tsx
export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  ErrorBoundaryState
> {
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error: createAppError(error),
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const appError = createAppError(error, { context: { componentStack: errorInfo.componentStack } })
    logError(appError)  // Safe logging with correlation ID
  }
}
```

### Usage in tRPC Procedures

```typescript
// apps/web/src/server/trpc/routers/schedule.ts
export const scheduleRouter = router({
  events: router({
    create: scheduleAccessProcedure
      .input(scheduleEventCreateInputSchema)
      .mutation(async ({ ctx, input }) => {
        const result = await createScheduleAppointment(context, parsedBody.data)

        if (result.kind === 'error') {
          throw new TRPCError({
            code: result.error.status === 409 ? 'CONFLICT' : 'BAD_REQUEST',
            message: result.error.message,  // Safe message only
          })
        }

        return { data: mapAppointmentRowToScheduleContract(result.appointment) }
      }),
  }),
})
```

---

## 5. Logging

### Structured Logging with Correlation IDs

```typescript
// Development: Console with correlation context
if (process.env.NODE_ENV === 'development') {
  console.debug('[Correlation]', {
    correlationId: context.id,
    operation: context.operation,
    tags: context.tags,
  })
}

// Production: Use observability module
import { logAuditEvent } from '@/lib/compliance/audit/audit-logger'

await logAuditEvent({
  action: 'patient.read',
  user_id: ctx.userId,
  tenant_id: ctx.tenantId,
  resource_type: 'patient',
  resource_id: patientId,
  metadata: {
    correlation_id: getCorrelationId(),
    // Never include PII in logs
  },
})
```

### Log Levels

| Level | Use Case | Production |
|-------|----------|------------|
| `debug` | Development tracing | No |
| `info` | General flow events | Yes |
| `warn` | Recoverable issues | Yes |
| `error` | Failures requiring attention | Yes |

---

## 6. Function Design

### Max 3 Parameters Rule

Use options objects for functions with more than 3 parameters:

```typescript
// ❌ Bad - Too many positional parameters
function createAppointment(
  patientId: string,
  providerId: string,
  scheduledAt: Date,
  durationMinutes: number,
  reason?: string,
  notes?: string,
  tenantId: string,
): Promise<Appointment>

// ✅ Good - Options object pattern
interface CreateAppointmentInput {
  patientId: string
  providerId: string
  scheduledAt: Date
  durationMinutes: number
  reason?: string
  notes?: string
  tenantId: string
}

function createAppointment(input: CreateAppointmentInput): Promise<Appointment>
```

### Early Returns

```typescript
// ✅ Prefer early returns over nested conditionals
function authorizeAccess(input: AuthorizationInput): AuthorizationDecision {
  if (config.mode === 'disabled') {
    return { allowed: true, mode: 'disabled', source: 'fallback' }
  }

  if (!isConfigured(config)) {
    return config.mode === 'enforce' 
      ? { allowed: false, mode: 'enforce', source: 'fallback' }
      : { allowed: true, mode: 'shadow', source: 'fallback' }
  }

  // Main logic...
}
```

### Explicit Types

```typescript
// ✅ Always use explicit return types for exported functions
export function parseJwtPayload(token: string): JwtPayload | null
export function maskPII(text: string): string
export function isRetryableByCategory(category: ErrorCategory, status?: number): boolean

// ✅ Use strict type annotations
const ROLE_TO_RELATION = new Map<string, string>([
  ['admin', 'admin'],
  ['provider', 'provider'],
])
```

---

## 7. Module Design

### Named Exports Preferred

```typescript
// ✅ Named exports (preferred)
export function Button({ ... }: ButtonProps) { }
export function Input({ ... }: InputProps) { }
export { buttonVariants }
export type { ButtonProps, ButtonVariants }

// ❌ Avoid default exports
export default function Button() { }  // Don't do this
```

### Barrel Files (index.ts)

```typescript
// apps/web/src/lib/errors/index.ts
// Types
export type {
  AppError,
  ApiErrorResponse,
  ErrorBoundaryState,
  ErrorCategory,
  ErrorSeverity,
  RetryConfig,
  CircuitBreakerConfig,
  CorrelationContext,
} from './types'

// Constants
export {
  DEFAULT_RETRY_CONFIG,
  DEFAULT_CIRCUIT_BREAKER_CONFIG,
  PII_PATTERNS,
} from './types'

// Error Boundaries
export {
  AppErrorBoundary,
  ApiErrorBoundary,
  ErrorDisplay,
} from './boundary'

// Retry Logic
export {
  executeWithRetry,
  createRetryableFunction,
  isRetryableError,
} from './retry'

// Correlation IDs
export {
  generateCorrelationId,
  getCorrelationId,
  createCorrelationHeaders,
} from './correlation'

// Error Messages
export {
  ERROR_CODE_MESSAGES,
  maskPII,
  createAppError,
  getErrorMessageForCode,
} from './messages'
```

### Feature Organization

```
apps/web/src/features/schedule/
├── components/           # Feature-specific UI components
│   ├── ScheduleCalendar.tsx
│   ├── AppointmentCard.tsx
│   └── index.ts
├── hooks/               # Feature-specific React hooks
│   ├── useSchedule.ts
│   ├── useAppointments.ts
│   └── index.ts
├── lib/                 # Feature utilities
│   ├── schedule-helpers.ts
│   └── index.ts
├── types.ts             # Feature type definitions
└── index.ts             # Public API of the feature
```

### No Circular Dependencies

```typescript
// ❌ Bad - Circular dependency
// features/patients/index.ts
export { usePatient } from './hooks/usePatient'
// features/patients/hooks/usePatient.ts
import { useAppointments } from '@/features/appointments'  // If appointments imports patients...

// ✅ Good - One-way dependency
// features/schedule/lib/authorization.ts
import { authorizeAccess } from '@/lib/auth/openfga'  // Shared lib, safe to import
import type { Appointment } from '../types'           // Same feature, safe
```

---

## 8. Security Conventions

### Tenant Isolation

Every data access must include tenant filtering:

```typescript
// apps/web/src/lib/schedule/service.ts
export async function listScheduleAppointments(
  context: ServiceContext,
  query: ScheduleQuery
): Promise<AppointmentResult> {
  const { supabase, tenantId } = context

  // ✅ Always filter by tenant
  let dbQuery = supabase
    .from('appointments')
    .select('*')
    .eq('tenant_id', tenantId)  // RLS-enforced

  // Additional filtering...
  return dbQuery
}
```

### JWT Validation

```typescript
// apps/web/src/server/trpc/trpc.ts
const enforceAuthenticated = t.middleware(({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Not authenticated',
    })
  }
  return next({ ctx: { ...ctx, userId: ctx.userId } })
})
```

### PII Masking

```typescript
// apps/web/src/lib/errors/messages.ts
export const PII_PATTERNS = {
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  phone: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
  creditCard: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
  ssn: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
  apiKey: /\b[a-zA-Z0-9]{32,}\b/g,
  jwt: /eyJ[a-zA-Z0-9_-]*\.eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*/g,
  uuid: /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
}

export function maskPII(text: string): string {
  let masked = text
  masked = masked.replace(PII_PATTERNS.email, '[EMAIL_MASKED]')
  masked = masked.replace(PII_PATTERNS.phone, '[PHONE_MASKED]')
  // ...
  return masked
}
```

---

## 9. Examples by Language

### TypeScript Component Example

```typescript
// apps/web/src/components/ui/button.tsx
"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import type { VariantProps } from "class-variance-authority"

import { buttonVariants } from "@/components/ui/button-variants"
import { cn } from "@/lib/utils"

export interface ButtonProps 
  extends ButtonPrimitive.Props 
  & VariantProps<typeof buttonVariants> {}

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { buttonVariants }
```

### Go Service Example

```go
// services/backend/patients/patient.go
package patients

import (
	"fmt"
	"time"

	"github.com/google/uuid"
)

// Patient represents a hospital patient
type Patient struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    string     `json:"tenant_id"`
	FirstName   string     `json:"first_name"`
	LastName    string     `json:"last_name"`
	Phone       string     `json:"phone"`
	DateOfBirth *time.Time `json:"date_of_birth,omitempty"`
	Gender      string     `json:"gender"`
	ABHANumber  *string    `json:"abha_number,omitempty"`
}

// Validate checks if the patient data is valid
func (p *Patient) Validate() error {
	if p.FirstName == "" {
		return fmt.Errorf("first_name is required")
	}
	if p.LastName == "" {
		return fmt.Errorf("last_name is required")
	}
	if p.Phone == "" {
		return fmt.Errorf("phone is required")
	}
	if !isValidGender(p.Gender) {
		return fmt.Errorf("invalid gender: %s", p.Gender)
	}
	return nil
}

// FullName returns the patient's full name
func (p *Patient) FullName() string {
	return p.FirstName + " " + p.LastName
}

// Age calculates the patient's age
func (p *Patient) Age() int {
	if p.DateOfBirth == nil {
		return 0
	}
	now := time.Now()
	years := now.Year() - p.DateOfBirth.Year()
	if now.YearDay() < p.DateOfBirth.YearDay() {
		years--
	}
	return years
}

// GetTenantID implements the TenantScoped interface
func (p *Patient) GetTenantID() string {
	return p.TenantID
}

// SetTenantID sets the tenant ID
func (p *Patient) SetTenantID(tenantID string) {
	p.TenantID = tenantID
}
```

### tRPC Router Example

```typescript
// apps/web/src/server/trpc/routers/schedule.ts
import { TRPCError } from '@trpc/server'
import { scheduleEventCreateInputSchema } from '@khanect/api-client'

import { authorizeAccess } from '@/lib/auth/openfga'
import { APPOINTMENT_BOOKING_ROLES } from '@/lib/auth/role-capabilities'
import { roleProcedure, router } from '@/server/trpc/trpc'

const scheduleAccessProcedure = roleProcedure(APPOINTMENT_BOOKING_ROLES)

export const scheduleRouter = router({
  events: router({
    create: scheduleAccessProcedure
      .input(scheduleEventCreateInputSchema)
      .mutation(async ({ ctx, input }) => {
        // Validate input
        const parsedBody = parseCreateScheduleAppointment(input)
        if (!parsedBody.success) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: JSON.stringify(parsedBody.error) 
          })
        }

        // Authorize action
        const bookingDecision = await authorizeAccess({
          action: 'appointment.book',
          userId: ctx.userId!,
          tenantId: ctx.tenantId,
          role: ctx.role,
          patientId: parsedBody.data.patient_id,
        })

        if (!bookingDecision.allowed) {
          throw new TRPCError({ 
            code: 'FORBIDDEN', 
            message: 'Access denied by authorization policy' 
          })
        }

        // Execute operation
        const result = await createScheduleAppointment(context, parsedBody.data)
        return { data: mapAppointmentRowToScheduleContract(result.appointment) }
      }),
  }),
})
```

---

## Verification Checklist

Before committing code:

- [ ] Naming follows conventions (camelCase, PascalCase, UPPER_SNAKE_CASE)
- [ ] Imports organized (External → Internal → Relative → Types)
- [ ] Max 3 function parameters (use options object if more)
- [ ] Early returns instead of deep nesting
- [ ] Explicit return types on exported functions
- [ ] Named exports (no default exports)
- [ ] Safe error messages (no internal details exposed)
- [ ] Correlation IDs on all operations
- [ ] PII masked in logs and error messages
- [ ] Tenant isolation verified
- [ ] `pnpm lint` passes
- [ ] `pnpm typecheck` passes

---

*Last updated: 2026-03-16*
