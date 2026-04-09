# Server Functions

TanStack Start `createServerFn` patterns for the Khanect OMNI web frontend.

## Overview

Server functions in `apps/web-vite/src/lib/server-fns/` provide:
- **Type-safe server-side code** with automatic client-side calling
- **Middleware chain** for auth, tenant context, and audit logging
- **tRPC integration** for backend communication
- **Multi-tenant isolation** enforced at the server function level

## File Organization

```
app/lib/server-fns/
├── middleware/              # Reusable middleware
│   ├── jwt-interceptor.ts   # JWT token injection
│   ├── tenant-context.ts    # Tenant isolation
│   ├── audit-log.ts         # DPDP audit logging
│   └── authorization.ts     # OpenFGA authorization
├── auth.ts                  # Authentication functions
├── patients.ts              # Patient CRUD
├── staff.ts                 # Staff management
├── schedule.ts              # Appointments
├── billing.ts               # Invoicing & payments
├── statistics.ts            # Reports & analytics
├── compliance.ts            # DPDP compliance
├── documents.ts             # Document handling
├── facilities.ts            # Facilities data
├── fulfillment.ts           # Pharmacy/fulfillment
├── platform.ts              # Platform admin
├── ai.ts                    # AI assistant
├── livekit.ts               # LiveKit tokens
├── tenant.ts                # Tenant operations
└── with-auth.ts             # Auth HOC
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
jwtInterceptorMiddleware → tenantFunctionMiddleware → auditLogMiddleware → authorizationMiddleware
```

### JWT Interceptor Middleware

Injects the Supabase JWT from browser session into request headers:

```ts
// Solves cross-origin cookie issue (localhost:3000 → db.khanect.com)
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
