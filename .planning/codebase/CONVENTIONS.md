# Code Conventions - Khanect OMNI

> **Coding standards, patterns, and style guidelines** for the Khanect OMNI hospital management platform.

---

## Table of Contents

- [Naming Conventions](#naming-conventions)
- [Import Patterns](#import-patterns)
- [Error Handling](#error-handling)
- [TypeScript Conventions](#typescript-conventions)
- [Go Conventions](#go-conventions)
- [UI Component Patterns](#ui-component-patterns)
- [Commits & PRs](#commits--prs)

---

## Naming Conventions

### Files

| Type | Pattern | Example |
|------|---------|---------|
| TypeScript/React components | PascalCase | `Button.tsx`, `DashboardPage.tsx` |
| TypeScript utilities/hooks | camelCase | `useAuth.ts`, `token-manager.ts` |
| Test files | `.test.ts` or `.test.tsx` suffix | `token-manager.test.ts` |
| Go source files | snake_case | `patient.go`, `billing_service.go` |
| Go test files | `_test.go` suffix | `patient_test.go` |
| Feature modules | kebab-case directories | `apps/web/src/features/patient-files/` |
| Index exports | `index.ts` | `apps/web/src/features/auth/index.ts` |

### Variables & Functions

**TypeScript/React:**
```typescript
// Variables: camelCase
const userProfile = await fetchUserProfile();
const isLoading = false;

// Constants: UPPER_SNAKE_CASE for true constants
const MAX_RETRY_COUNT = 3;
const TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000;

// Functions: camelCase, verb-first for actions
function getAppointmentById(id: string) { }
function handleSubmit(event: FormEvent) { }
function useDashboardData() { }  // hooks prefixed with 'use'

// React Components: PascalCase
function UserProfileCard({ user }: Props) { }
function DashboardLayout({ children }: LayoutProps) { }

// Private/internal: underscore prefix (convention, not enforcement)
function _internalHelper() { }
```

**Go:**
```go
// Variables: camelCase (unexported), PascalCase (exported)
var userProfile string
var UserCache *cache.Cache

// Constants: camelCase or PascalCase
const defaultPageSize = 20
const MaxPageSize = 100

// Functions: PascalCase (exported), camelCase (unexported)
func GetPatientByID(id uuid.UUID) (*Patient, error) { }
func validatePatientData(p *Patient) error { }

// Interfaces: method name + "er" or descriptive noun
type Validator interface { Validate() error }
type TenantScoped interface { GetTenantID() string }

// Struct tags: snake_case JSON
type Patient struct {
    ID        uuid.UUID `json:"id"`
    FirstName string    `json:"first_name"`
    CreatedAt time.Time `json:"created_at"`
}
```

### Types

**TypeScript:**
```typescript
// Interfaces for object shapes
interface UserProfile {
  id: string;
  email: string;
}

// Type aliases for unions, complex types
type Status = 'active' | 'inactive' | 'pending';
type Result<T> = { kind: 'success'; data: T } | { kind: 'error'; error: Error };

// Enum-like constants over enums
const InvoiceStatus = {
  Draft: 'draft',
  Sent: 'sent',
  Paid: 'paid',
} as const;
type InvoiceStatus = typeof InvoiceStatus[keyof typeof InvoiceStatus];

// Props interfaces: ComponentName + "Props"
interface ButtonProps {
  variant?: 'default' | 'outline';
  onClick?: () => void;
}
```

**Go:**
```go
// Type definitions at package level
type InvoiceStatus string

// Constants for enum-like types
const (
    InvoiceStatusDraft    InvoiceStatus = "draft"
    InvoiceStatusSent     InvoiceStatus = "sent"
    InvoiceStatusPaid     InvoiceStatus = "paid"
)

// Generic patterns (Go 1.18+)
type Result[T any] struct {
    Data  T
    Error error
}
```

---

## Import Patterns

### Organization

**TypeScript - Grouped and ordered:**
```typescript
// 1. External dependencies (frameworks, libraries)
import { describe, it, expect } from 'vitest';
import { TRPCError } from '@trpc/server';
import { createClient } from '@supabase/supabase-js';

// 2. Internal workspace packages
import { scheduleEventCreateInputSchema } from '@khanect/api-client';
import { FeatureFlag } from '@khanect/shared';

// 3. Absolute imports from @/ alias
import { authorizeAccess } from '@/lib/auth/openfga';
import { Button } from '@/components/ui/button';

// 4. Relative imports (siblings, children)
import { useDashboardControlTowerData } from './useDashboardControlTowerData';
import type { TimelineEvent } from '../types';
```

**Go - Grouped by source:**
```go
import (
    // Standard library
    "encoding/json"
    "fmt"
    "time"

    // Third-party packages
    "github.com/google/uuid"
    "encore.dev"

    // Internal packages (within module)
    "backend/tenant"
    "backend/auth"
)
```

### Path Aliases

**TypeScript (`apps/web/tsconfig.json`):**
| Alias | Maps To |
|-------|---------|
| `@/` | `apps/web/src/` |
| `@/components/*` | `apps/web/src/components/*` |
| `@/lib/*` | `apps/web/src/lib/*` |
| `@/features/*` | `apps/web/src/features/*` |
| `@/server/*` | `apps/web/src/server/*` |

**Example usage:**
```typescript
// Preferred: use aliases for cross-module imports
import { cn } from '@/lib/utils';
import { UniversalLayout } from '@/components/shared/layout';

// Avoid: deep relative paths
import { cn } from '../../../lib/utils';
```

---

## Error Handling

### TypeScript Error Patterns

**SafeMessage Pattern (Never expose internal errors):**
```typescript
// lib/errors/messages.ts
export function createAppError(
  error: unknown,
  options?: { category?: ErrorCategory; context?: Record<string, unknown> }
): AppError {
  const correlationId = getCorrelationId();
  
  // Mask PII before logging/displaying
  const safeMessage = maskPII(error instanceof Error ? error.message : String(error));
  
  return {
    code: determineErrorCode(error),
    message: getUserFacingMessage(error),
    severity: determineSeverity(error),
    category: options?.category ?? 'unknown',
    correlationId,
    timestamp: new Date().toISOString(),
    retryable: isRetryableError(error),
  };
}
```

**tRPC Error Handling:**
```typescript
// server/trpc/routers/schedule.ts
if (!parsedQuery.success) {
  throw new TRPCError({ 
    code: 'BAD_REQUEST', 
    message: JSON.stringify(parsedQuery.error) 
  });
}

if (result.error) {
  throw new TRPCError({
    code: result.error.status === 500 ? 'INTERNAL_SERVER_ERROR' : 'BAD_REQUEST',
    message: result.error.message,
  });
}
```

**Error Boundaries:**
```typescript
// Always wrap major sections with error boundaries
import { AppErrorBoundary, SectionErrorBoundary } from '@/lib/errors';

// Page-level boundary
<AppErrorBoundary isGlobal>
  <DashboardLayout />
</AppErrorBoundary>

// Section-level boundary
<SectionErrorBoundary onError={logToService}>
  <ClinicalWorklistPanel />
</SectionErrorBoundary>
```

### Go Error Patterns

**Error Wrapping:**
```go
// Domain errors with context
if err != nil {
    return fmt.Errorf("failed to validate invoice: %w", err)
}

// Validation errors
func (inv *Invoice) Validate() error {
    if inv.PatientID == uuid.Nil {
        return fmt.Errorf("patient_id is required")
    }
    if inv.TotalAmount < 0 {
        return fmt.Errorf("total_amount cannot be negative")
    }
    return nil
}
```

**Result Types:**
```go
// Service results with discriminated unions
type AppointmentResult struct {
    Appointment *Appointment
    Conflict    *AppointmentConflict
    Error       *ServiceError
}

func (r *AppointmentResult) Kind() string {
    if r.Error != nil {
        return "error"
    }
    if r.Conflict != nil {
        return "conflict"
    }
    return "success"
}
```

---

## TypeScript Conventions

### File Structure

```typescript
/**
 * @file File description and purpose
 * @module path/to/module
 */

// 1. Imports
import { ... } from '...';

// 2. Type definitions
interface Props { ... }
type State = { ... };

// 3. Constants
const DEFAULT_VALUE = ...;

// 4. Helper functions
function helperFn() { ... }

// 5. Main component/class/export
export function MainComponent() { ... }

// 6. Default export (if applicable)
export default MainComponent;
```

### React Component Pattern

```typescript
'use client'; // When using client-side features

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Props interface
interface CardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  onAction?: () => void;
}

// Component function
export function Card({ title, children, className, onAction }: CardProps) {
  return (
    <div className={cn('rounded-lg border p-4', className)}>
      <h3 className="text-lg font-medium">{title}</h3>
      <div className="mt-2">{children}</div>
      {onAction && (
        <Button onClick={onAction} className="mt-4">
          Action
        </Button>
      )}
    </div>
  );
}
```

### Strict Type Checking

```typescript
// Prefer strict null checks
function findUser(id: string): User | undefined { }

// Use optional chaining
const name = user?.profile?.name;

// Use nullish coalescing
const count = value ?? 0;

// Discriminated unions for complex states
type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };
```

---

## Go Conventions

### Package Structure

```go
// Package comment required
// Package billing provides the billing domain service with invoices, payments, and insurance claims.
package billing

import (
    // Group imports
)

// ---- Domain Types ----

// Exported type with comment
type Invoice struct {
    ID        uuid.UUID `json:"id"`
    TenantID  uuid.UUID `json:"tenant_id"`
}

// ---- Methods ----

// GetTenantID returns the tenant ID for tenant scoping.
func (inv *Invoice) GetTenantID() string {
    return inv.TenantID.String()
}

// ---- Functions ----

// GenerateInvoiceNumber creates a deterministic invoice number.
func GenerateInvoiceNumber(seq int) string {
    return fmt.Sprintf("INV-%d-%04d", time.Now().Year(), seq)
}
```

### Encore.go Patterns

```go
//encore:service
 type Service struct {
     repo *Repository
 }

//encore:api public
func (s *Service) GetPatient(ctx context.Context, id string) (*Patient, error) {
    // Implementation
}

//encore:api private
func (s *Service) internalHelper(ctx context.Context) error {
    // Private API
}
```

### Testing Conventions (Go)

```go
// Package comment for tests
// Package patients provides tests for patient domain.
package patients

import (
    "testing"
    "github.com/google/uuid"
)

// Test function naming: Test + Type + _ + Method
func TestInvoice_Validate(t *testing.T) {
    tests := []struct {
        name    string
        mod     func(*Invoice)
        wantErr bool
    }{
        {"valid invoice", func(inv *Invoice) {}, false},
        {"missing patient_id", func(inv *Invoice) { inv.PatientID = uuid.Nil }, true},
    }
    
    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            inv := valid
            tt.mod(&inv)
            err := inv.Validate()
            if (err != nil) != tt.wantErr {
                t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
            }
        })
    }
}
```

---

## UI Component Patterns

### shadcn/Base UI Components

**Structure:**
```typescript
// components/ui/button.tsx
'use client';

import { Button as ButtonPrimitive } from '@base-ui/react/button';
import type { VariantProps } from 'class-variance-authority';

import { buttonVariants } from '@/components/ui/button-variants';
import { cn } from '@/lib/utils';

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
```

**Variants Pattern (class-variance-authority):**
```typescript
// components/ui/button-variants.ts
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  // Base classes
  'group/button inline-flex shrink-0 items-center justify-center rounded-lg',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        outline: 'border-border bg-background hover:bg-muted',
        destructive: 'bg-destructive/10 text-destructive',
      },
      size: {
        default: 'h-8 gap-1.5 px-2.5',
        sm: 'h-7 gap-1 px-2 text-[0.8rem]',
        lg: 'h-9 gap-1.5 px-2.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export { buttonVariants };
export type { ButtonVariants };
```

### Design System Rules

**Spacing:**
- Use `gap-*` for flex/grid spacing, NOT `space-y-*` or `space-x-*`
- Layout padding: `p-4` (16px) enforced by `UniversalLayout`
- Component internal padding: Use semantic tokens

**Colors:**
- Use semantic tokens: `bg-primary`, `text-destructive`, `border-muted`
- OKLCH color space with CSS variables
- Chart colors: `bg-chart-1`, `bg-chart-2`, etc.

**Icons:**
- Phosphor icons via `@/components/icons/phosphor.tsx`
- Consistent sizing: `size-4` (default), `size-3.5` (small), `size-5` (large)

### UniversalLayout Pattern

```typescript
// Use for all dashboard layouts
import { UniversalLayout } from '@/components/shared/layout';

export default function Page() {
  return (
    <UniversalLayout persona="admin">  {/* or 'provider', 'facilities', 'fulfillment' */}
      <YourContent />
    </UniversalLayout>
  );
}
```

---

## Commits & PRs

### Commit Message Format

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
| Type | Use For |
|------|---------|
| `feat` | New features |
| `fix` | Bug fixes |
| `docs` | Documentation only |
| `style` | Code style (formatting, semicolons) |
| `refactor` | Code refactoring |
| `test` | Adding/updating tests |
| `chore` | Build, deps, config changes |

**Scopes:**
| Scope | Area |
|-------|------|
| `auth` | Authentication/authorization |
| `schedule` | Scheduling features |
| `billing` | Billing/invoices |
| `patients` | Patient management |
| `dashboard` | Dashboard UI |
| `api` | API/backend changes |
| `ui` | UI components |
| `deps` | Dependencies |

**Examples:**
```
feat(schedule): add recurring appointment support

fix(auth): handle missing refresh token gracefully

docs(api): update billing endpoint documentation

refactor(dashboard): extract StatsCards into reusable component

test(billing): add GST calculation tests
```

### PR Guidelines

1. **Title:** Same format as commits
2. **Description:** Include:
   - What changed and why
   - Screenshots for UI changes
   - Test coverage summary
3. **Checklist:**
   - [ ] Tests pass
   - [ ] Type check passes
   - [ ] Lint clean
   - [ ] No hardcoded values
   - [ ] Follows design system

### Verification Commands

```bash
# Before claiming work is complete
pnpm nx run-many -t lint,typecheck,test,build --all
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build
```

---

## Security & Compliance

### DPDP Act 2023 Compliance
- All patient data stays in India (DigitalOcean BLR1)
- Never log PII without masking
- Use `maskPII()` from `@/lib/errors/messages`

### Multi-Tenant Isolation
```typescript
// Always validate tenant context
if (!ctx.tenantId || !ctx.role) {
  throw new TRPCError({
    code: 'FORBIDDEN',
    message: 'Tenant context is required',
  });
}

// Never cross tenant boundaries in queries
const result = await supabase
  .from('patients')
  .select('*')
  .eq('tenant_id', ctx.tenantId);  // Required filter
```

---

*Last updated: 2026-03-18*
