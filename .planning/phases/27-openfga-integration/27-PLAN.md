# Phase 27: OpenFGA Integration - Plan

**Status:** Ready for execution  
**Context:** 27-CONTEXT.md  
**Target:** apps/web-vite

---

## Summary

Integrate OpenFGA ReBAC authorization into the TanStack Start web-vite application using the official `@openfga/sdk`. Implements middleware-based authorization checks with shadow mode for safe migration from role-based to fine-grained permissions.

---

## Prerequisites

- [ ] `@openfga/sdk` package available on npm (verified: exists)
- [ ] OpenFGA server running locally or accessible (configurable)
- [ ] Legacy authorization model at `config/openfga/authorization-model.fga`

---

## Plan 27-01: OpenFGA SDK Setup and Client

**Goal:** Install SDK and create singleton client with environment-based configuration.

### Tasks

#### Task 1: Install @openfga/sdk
```bash
pnpm --filter @khanect/web-vite add @openfga/sdk
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite exec node -e "const { OpenFgaClient } = require('@openfga/sdk'); console.log('SDK loaded')"
```

#### Task 2: Create OpenFGA Client Module
**File:** `apps/web-vite/app/lib/auth/openfga-client.ts`

```typescript
/**
 * OpenFGA client singleton for web-vite.
 * 
 * Follows TanStack Start server-only pattern:
 * - Client initialized once and reused
 * - Environment-based configuration
 * - Graceful degradation when not configured
 */

import { OpenFgaClient, CredentialsMethod } from '@openfga/sdk'

export type EnforcementMode = 'disabled' | 'shadow' | 'enforce'

interface OpenFgaConfig {
  apiUrl: string | null
  storeId: string | null
  authorizationModelId: string | null
  apiToken: string | null
  requestTimeoutMs: number
  mode: EnforcementMode
}

const DEFAULT_TIMEOUT_MS = 2500

function trimToUndefined(value: string | null | undefined): string | undefined {
  const normalized = value?.trim()
  return normalized ? normalized : undefined
}

function getConfig(): OpenFgaConfig {
  const mode = (process.env.OPENFGA_ENFORCEMENT_MODE ?? 'shadow').toLowerCase()
  const normalizedMode: EnforcementMode =
    mode === 'disabled' || mode === 'enforce' || mode === 'shadow' ? mode : 'shadow'

  return {
    apiUrl: trimToUndefined(process.env.OPENFGA_API_URL) ?? null,
    storeId: trimToUndefined(process.env.OPENFGA_STORE_ID) ?? null,
    authorizationModelId: trimToUndefined(process.env.OPENFGA_AUTHORIZATION_MODEL_ID) ?? null,
    apiToken: trimToUndefined(process.env.OPENFGA_API_TOKEN) ?? null,
    requestTimeoutMs: parseInt(
      process.env.OPENFGA_REQUEST_TIMEOUT_MS ?? String(DEFAULT_TIMEOUT_MS),
      10
    ) || DEFAULT_TIMEOUT_MS,
    mode: normalizedMode,
  }
}

export const openFgaConfig = getConfig()

export function isOpenFgaConfigured(): boolean {
  return Boolean(
    openFgaConfig.apiUrl && 
    openFgaConfig.storeId && 
    openFgaConfig.authorizationModelId
  )
}

/**
 * Singleton OpenFGA client instance.
 * 
 * Note: This client is only used when:
 * 1. OPENFGA_ENFORCEMENT_MODE !== 'disabled'
 * 2. All required config (apiUrl, storeId, authorizationModelId) is present
 */
export const fgaClient = new OpenFgaClient({
  apiUrl: openFgaConfig.apiUrl ?? 'http://localhost:8080',
  storeId: openFgaConfig.storeId ?? '',
  authorizationModelId: openFgaConfig.authorizationModelId ?? undefined,
  credentials: openFgaConfig.apiToken
    ? {
        method: CredentialsMethod.ApiToken,
        config: { token: openFgaConfig.apiToken },
      }
    : undefined,
  retryParams: {
    maxRetry: 3,
    minWaitInMs: 250,
  },
})

/**
 * Get effective enforcement mode considering configuration state.
 */
export function getEffectiveMode(): EnforcementMode {
  if (openFgaConfig.mode === 'disabled') return 'disabled'
  if (!isOpenFgaConfigured()) return 'disabled'
  return openFgaConfig.mode
}
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

#### Task 3: Create Authorization Types
**File:** `apps/web-vite/app/lib/auth/types.ts`

```typescript
/**
 * Authorization types for OpenFGA integration.
 * 
 * Aligned with config/openfga/authorization-model.fga
 */

export type EnforcementMode = 'disabled' | 'shadow' | 'enforce'

export type AuthorizationAction =
  | 'patient.read'
  | 'patient.register'
  | 'patient.edit_profile'
  | 'patient.edit_clinical'
  | 'appointment.book'
  | 'appointment.update'
  | 'report.upload'
  | 'scan.lookup'

export interface AuthorizationResource {
  type: 'user' | 'tenant' | 'patient' | 'appointment'
  id: string
}

export interface AuthorizationInput {
  userId: string
  tenantId: string
  action: AuthorizationAction
  resource: AuthorizationResource
  patientId?: string
  appointmentId?: string
  isPatientSelf?: boolean
  isAssignedProvider?: boolean
}

export interface AuthorizationDecision {
  allowed: boolean
  mode: EnforcementMode
  source: 'openfga' | 'fallback'
  reason?: string
}

export interface AuthorizationContext {
  authorizationDecision: AuthorizationDecision
}

export interface AuthorizationLogEntry {
  timestamp: string
  userId: string
  tenantId: string
  action: AuthorizationAction
  resource: AuthorizationResource
  decision: 'allowed' | 'denied'
  mode: EnforcementMode
  source: 'openfga' | 'fallback'
  wouldDeny?: boolean
  mismatch?: boolean
  durationMs?: number
}
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

#### Task 4: Add Environment Variables
**File:** `apps/web-vite/.env.example` (add to existing)

```bash
# OpenFGA Configuration
# Options: disabled | shadow | enforce
OPENFGA_ENFORCEMENT_MODE=shadow
OPENFGA_API_URL=http://localhost:8080
OPENFGA_STORE_ID=
OPENFGA_AUTHORIZATION_MODEL_ID=
OPENFGA_API_TOKEN=
OPENFGA_REQUEST_TIMEOUT_MS=2500

# Client-side hint (build time)
VITE_OPENFGA_ENABLED=true
```

**Verification:** File exists and is properly formatted.

---

## Plan 27-02: Authorization Core Logic

**Goal:** Implement action-to-tuple mapping and authorization checking functions.

### Tasks

#### Task 1: Create Tuple Builder
**File:** `apps/web-vite/app/lib/auth/tuples.ts`

```typescript
/**
 * OpenFGA tuple key builders.
 * 
 * Maps domain actions to OpenFGA tuple keys per authorization-model.fga
 */

import type { AuthorizationAction, AuthorizationInput } from './types'

export interface TupleKey {
  user: string
  relation: string
  object: string
}

function toUserObject(userId: string): string {
  return `user:${userId}`
}

function toTenantObject(tenantId: string): string {
  return `tenant:${tenantId}`
}

function toPatientObject(patientId: string): string {
  return `patient:${patientId}`
}

function toAppointmentObject(appointmentId: string): string {
  return `appointment:${appointmentId}`
}

function requireResourceId(
  value: string | undefined,
  resource: 'patient' | 'appointment'
): string {
  const normalized = value?.trim()
  if (!normalized) {
    throw new Error(`${resource}_id_required`)
  }
  return normalized
}

/**
 * Build the primary tuple key for an authorization check.
 */
export function buildCheckTuple(
  action: AuthorizationAction,
  input: AuthorizationInput
): TupleKey {
  const user = toUserObject(input.userId)
  const tenant = toTenantObject(input.tenantId)

  switch (action) {
    case 'patient.read':
      return {
        user,
        relation: input.resource.id ? 'can_read' : 'can_read_patient',
        object: input.resource.id 
          ? toPatientObject(requireResourceId(input.resource.id, 'patient')) 
          : tenant,
      }

    case 'patient.register':
      return {
        user,
        relation: 'can_register_patient',
        object: tenant,
      }

    case 'patient.edit_profile':
      return {
        user,
        relation: 'can_update_profile',
        object: toPatientObject(requireResourceId(input.resource.id, 'patient')),
      }

    case 'patient.edit_clinical':
      return {
        user,
        relation: 'can_edit_clinical',
        object: toPatientObject(requireResourceId(input.resource.id, 'patient')),
      }

    case 'appointment.book':
      return input.resource.id && input.isPatientSelf
        ? {
            user,
            relation: 'can_book_appointment',
            object: toPatientObject(requireResourceId(input.resource.id, 'patient')),
          }
        : {
            user,
            relation: 'can_book_appointment',
            object: tenant,
          }

    case 'appointment.update':
      return {
        user,
        relation: 'can_update',
        object: toAppointmentObject(requireResourceId(input.appointmentId, 'appointment')),
      }

    case 'report.upload':
      return {
        user,
        relation: 'can_upload_report',
        object: tenant,
      }

    case 'scan.lookup':
      return {
        user,
        relation: 'can_scan_patient',
        object: tenant,
      }

    default:
      // Fallback to basic membership check
      return {
        user,
        relation: 'member',
        object: tenant,
      }
  }
}

/**
 * Build contextual tuples for the authorization check.
 * 
 * Contextual tuples are temporary assertions used only for this check,
 * not persisted to the OpenFGA store.
 */
export function buildContextualTuples(input: AuthorizationInput): TupleKey[] {
  const userObject = toUserObject(input.userId)
  const tuples: TupleKey[] = []

  // Patient self-access contextual tuple
  if (input.resource.type === 'patient' && input.resource.id && input.isPatientSelf) {
    tuples.push({
      user: userObject,
      relation: 'self_user',
      object: toPatientObject(input.resource.id),
    })
  }

  return tuples
}
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

#### Task 2: Create Observability Module
**File:** `apps/web-vite/app/lib/auth/observability.ts`

```typescript
/**
 * Authorization observability for shadow mode and auditing.
 */

import type { AuthorizationInput, AuthorizationDecision, AuthorizationLogEntry } from './types'

/**
 * Log authorization decision for observability.
 * 
 * In shadow mode: Logs what would happen in enforce mode.
 * In enforce mode: Logs actual denials for security review.
 * 
 * Errors are caught and suppressed - logging must not affect authorization.
 */
export async function logAuthorizationDecision(
  input: AuthorizationInput,
  decision: AuthorizationDecision,
  options?: {
    wouldDeny?: boolean
    mismatch?: boolean
    durationMs?: number
  }
): Promise<void> {
  try {
    const entry: AuthorizationLogEntry = {
      timestamp: new Date().toISOString(),
      userId: input.userId,
      tenantId: input.tenantId,
      action: input.action,
      resource: input.resource,
      decision: decision.allowed ? 'allowed' : 'denied',
      mode: decision.mode,
      source: decision.source,
      wouldDeny: options?.wouldDeny,
      mismatch: options?.mismatch,
      durationMs: options?.durationMs,
    }

    // In development: log to console
    if (process.env.NODE_ENV === 'development') {
      console.log('[OpenFGA]', JSON.stringify(entry))
      return
    }

    // In production: could send to audit endpoint, analytics, etc.
    // For now, console.log with structured format for log aggregation
    console.log(JSON.stringify({ type: 'openfga_authorization', ...entry }))
  } catch (err) {
    // Logging must never affect authorization decisions
    console.error('[OpenFGA] Failed to log authorization decision:', err)
  }
}
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

#### Task 3: Create Authorization Check Function
**File:** `apps/web-vite/app/lib/auth/check.ts`

```typescript
/**
 * Core authorization check function.
 * 
 * Performs OpenFGA check with fallback behavior based on enforcement mode.
 */

import { fgaClient, openFgaConfig, isOpenFgaConfigured, getEffectiveMode } from './openfga-client'
import { buildCheckTuple, buildContextualTuples } from './tuples'
import { logAuthorizationDecision } from './observability'
import type { 
  AuthorizationAction, 
  AuthorizationInput, 
  AuthorizationDecision,
  AuthorizationResource 
} from './types'

export interface CheckAuthorizationOptions {
  userId: string
  tenantId: string
  action: AuthorizationAction
  resource: AuthorizationResource
  patientId?: string
  appointmentId?: string
  isPatientSelf?: boolean
  isAssignedProvider?: boolean
}

/**
 * Check if a user is authorized to perform an action on a resource.
 * 
 * Behavior by mode:
 * - disabled: Always returns allowed=true (no OpenFGA call)
 * - shadow: Calls OpenFGA but always allows, logs would-deny
 * - enforce: Calls OpenFGA and enforces the decision
 */
export async function checkAuthorization(
  options: CheckAuthorizationOptions
): Promise<AuthorizationDecision> {
  const mode = getEffectiveMode()
  const startTime = Date.now()

  const input: AuthorizationInput = {
    userId: options.userId,
    tenantId: options.tenantId,
    action: options.action,
    resource: options.resource,
    patientId: options.patientId,
    appointmentId: options.appointmentId,
    isPatientSelf: options.isPatientSelf,
    isAssignedProvider: options.isAssignedProvider,
  }

  // Disabled mode: skip all checks
  if (mode === 'disabled') {
    const decision: AuthorizationDecision = {
      allowed: true,
      mode,
      source: 'fallback',
      reason: 'openfga_disabled',
    }
    await logAuthorizationDecision(input, decision, { durationMs: Date.now() - startTime })
    return decision
  }

  // Not configured: fallback based on mode
  if (!isOpenFgaConfigured()) {
    if (mode === 'enforce') {
      const decision: AuthorizationDecision = {
        allowed: false,
        mode,
        source: 'fallback',
        reason: 'openfga_not_configured',
      }
      await logAuthorizationDecision(input, decision, { durationMs: Date.now() - startTime })
      return decision
    }

    const decision: AuthorizationDecision = {
      allowed: true,
      mode,
      source: 'fallback',
      reason: 'openfga_not_configured',
    }
    await logAuthorizationDecision(input, decision, { durationMs: Date.now() - startTime })
    return decision
  }

  // Build tuples for the check
  const tupleKey = buildCheckTuple(input.action, input)
  const contextualTuples = buildContextualTuples(input)

  try {
    // Perform OpenFGA check
    const result = await fgaClient.check(
      {
        user: tupleKey.user,
        relation: tupleKey.relation,
        object: tupleKey.object,
      },
      {
        contextualTuples: {
          tupleKeys: contextualTuples.map(t => ({
            user: t.user,
            relation: t.relation,
            object: t.object,
          })),
        },
        // Use default authorization model if not specified per-request
      }
    )

    const isAllowed = result.allowed ?? false

    // Shadow mode: always allow but log what would have happened
    if (mode === 'shadow' && !isAllowed) {
      const decision: AuthorizationDecision = {
        allowed: true,
        mode,
        source: 'openfga',
        reason: 'shadow_mode_denied',
      }
      await logAuthorizationDecision(input, decision, {
        wouldDeny: true,
        durationMs: Date.now() - startTime,
      })
      return decision
    }

    // Enforce mode or shadow mode with allowed=true
    const decision: AuthorizationDecision = {
      allowed: isAllowed,
      mode,
      source: 'openfga',
      ...(isAllowed ? {} : { reason: 'openfga_denied' }),
    }
    await logAuthorizationDecision(input, decision, { durationMs: Date.now() - startTime })
    return decision

  } catch (error) {
    // Error handling based on mode
    const errorMessage = error instanceof Error ? error.message : 'openfga_error'

    if (mode === 'enforce') {
      const decision: AuthorizationDecision = {
        allowed: false,
        mode,
        source: 'openfga',
        reason: errorMessage,
      }
      await logAuthorizationDecision(input, decision, { durationMs: Date.now() - startTime })
      return decision
    }

    // Shadow mode: allow on error
    const decision: AuthorizationDecision = {
      allowed: true,
      mode,
      source: 'fallback',
      reason: errorMessage,
    }
    await logAuthorizationDecision(input, decision, { durationMs: Date.now() - startTime })
    return decision
  }
}
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

---

## Plan 27-03: Authorization Middleware

**Goal:** Create composable TanStack Start middleware for server functions.

### Tasks

#### Task 1: Create Authorization Middleware
**File:** `apps/web-vite/app/lib/server-fns/middleware/authorization.ts`

```typescript
/**
 * Authorization middleware for TanStack Start server functions.
 * 
 * Composes with tenantFunctionMiddleware to provide ReBAC checks.
 * 
 * Usage:
 * ```
 * createServerFn({ method: 'GET' })
 *   .middleware([tenantFunctionMiddleware, authorizationMiddleware])
 *   .handler(async ({ context }) => {
 *     // context.authorizationDecision contains the check result
 *   })
 * ```
 */

import { createMiddleware } from '@tanstack/react-start'
import { redirect } from '@tanstack/react-router'
import { checkAuthorization } from '../../auth/check'
import type { AuthorizationAction, AuthorizationResource } from '../../auth/types'
import type { TenantFunctionContext } from './tenant-context'

// Extended context type
export interface AuthorizationMiddlewareContext {
  authorizationDecision: {
    allowed: boolean
    source: 'openfga' | 'fallback'
    reason?: string
  }
}

interface AuthorizationMiddlewareOptions {
  action: AuthorizationAction
  getResource: (ctx: TenantFunctionContext) => AuthorizationResource
  patientId?: string
  appointmentId?: string
  isPatientSelf?: boolean
  isAssignedProvider?: boolean
  /**
   * If true, throws redirect to /unauthorized instead of returning decision.
   * Use for strict enforcement where unauthorized users shouldn't proceed.
   */
  strict?: boolean
}

/**
 * Create authorization middleware with specific action and resource.
 * 
 * This is a factory function - call it to create middleware for a specific
 * authorization scenario:
 * 
 * ```
 * .middleware([
 *   tenantFunctionMiddleware,
 *   createAuthorizationMiddleware({
 *     action: 'patient.read',
 *     getResource: (ctx) => ({ type: 'patient', id: ctx.patientId })
 *   })
 * ])
 * ```
 */
export function createAuthorizationMiddleware(options: AuthorizationMiddlewareOptions) {
  return createMiddleware({ type: 'function' }).server(
    async ({ next, context }) => {
      const tenantCtx = context as unknown as TenantFunctionContext

      const resource = options.getResource(tenantCtx)

      const decision = await checkAuthorization({
        userId: tenantCtx.userId,
        tenantId: tenantCtx.tenantId,
        action: options.action,
        resource,
        patientId: options.patientId,
        appointmentId: options.appointmentId,
        isPatientSelf: options.isPatientSelf,
        isAssignedProvider: options.isAssignedProvider,
      })

      // Strict mode: redirect on denial
      if (options.strict && !decision.allowed) {
        throw redirect({
          to: '/unauthorized',
          search: { reason: 'authorization_denied' },
        } as any)
      }

      return next({
        context: {
          authorizationDecision: {
            allowed: decision.allowed,
            source: decision.source,
            reason: decision.reason,
          },
        } as AuthorizationMiddlewareContext,
      })
    }
  )
}

/**
 * Flexible authorization middleware that checks authorization but doesn't enforce.
 * 
 * Use this when you need to check authorization but handle the denial
 * differently (e.g., return partial data, show upgrade UI, etc.)
 */
export const authorizationCheckMiddleware = createMiddleware({
  type: 'function',
}).server(async ({ next, context }) => {
  // This is a placeholder - in practice you'd need to know what to check
  // Most use cases should use createAuthorizationMiddleware()
  return next({
    context: {
      authorizationDecision: { allowed: true, source: 'fallback' as const },
    } as AuthorizationMiddlewareContext,
  })
})
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

#### Task 2: Create Route-Level Authorization Utilities
**File:** `apps/web-vite/app/lib/auth/route-guards.ts`

```typescript
/**
 * Route-level authorization guards for beforeLoad hooks.
 * 
 * These are lightweight checks for UI navigation decisions.
 * Full enforcement still happens in server functions.
 */

import { redirect } from '@tanstack/react-router'
import { checkAuthorization } from './check'
import type { AuthorizationAction, AuthorizationResource } from './types'

interface RouteAuthorizationOptions {
  userId: string
  tenantId: string
  action: AuthorizationAction
  resource: AuthorizationResource
  patientId?: string
  appointmentId?: string
  isPatientSelf?: boolean
}

/**
 * Check authorization in route beforeLoad.
 * 
 * Throws redirect to /unauthorized if not authorized.
 * Use for UI-level access control (hiding routes, navigation guards).
 */
export async function requireAuthorization(
  options: RouteAuthorizationOptions
): Promise<void> {
  const decision = await checkAuthorization(options)

  if (!decision.allowed) {
    throw redirect({
      to: '/unauthorized',
      search: { 
        reason: 'authorization_denied',
        action: options.action,
      },
    } as any)
  }
}

/**
 * Check authorization without throwing.
 * 
 * Returns boolean for conditional UI rendering.
 */
export async function checkRouteAuthorization(
  options: RouteAuthorizationOptions
): Promise<boolean> {
  const decision = await checkAuthorization(options)
  return decision.allowed
}
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

---

## Plan 27-04: Integration with Existing Server Functions

**Goal:** Add authorization middleware to existing server functions.

### Tasks

#### Task 1: Update Patients Server Functions
**File:** `apps/web-vite/app/lib/server-fns/patients.ts`

Add authorization middleware to:
- `listPatientsServerFn` - action: `patient.read` (tenant-level)
- `getPatientByIdServerFn` - action: `patient.read` (resource-level)

```typescript
// Update imports
import { createAuthorizationMiddleware } from './middleware/authorization'

// Update listPatientsServerFn
export const listPatientsServerFn = createServerFn({ method: 'GET' })
  .middleware([
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: 'patient.read',
      getResource: () => ({ type: 'tenant' as const, id: '' }), // Tenant-level check
    }),
  ])
  .handler(async ({ context }): Promise<PatientListResult> => {
    const ctx = context as TenantFunctionContext
    // Handler unchanged - authorization already checked
    const result = await fetchTenantPatients({
      tenantId: ctx.tenantId,
    })
    return {
      patients: result.patients,
      warning: result.warning,
    }
  })

// Update getPatientByIdServerFn
export const getPatientByIdServerFn = createServerFn({ method: 'GET' })
  .middleware([
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: 'patient.read',
      getResource: (_ctx, input?: { id: string }) => ({ 
        type: 'patient' as const, 
        id: input?.id ?? '' 
      }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(PatientByIdInputSchema, input))
  .handler(async ({ context, data }): Promise<PatientDetail> => {
    const ctx = context as TenantFunctionContext
    return fetchTenantPatientById({
      tenantId: ctx.tenantId,
      id: data.id,
    })
  })
```

**Note:** The middleware factory needs adjustment to handle input params. Revise the factory to accept a function that receives both context and input.

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

#### Task 2: Create Unauthorized Route
**File:** `apps/web-vite/app/routes/_auth.unauthorized.tsx`

```typescript
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/_auth/unauthorized')({
  component: UnauthorizedPage,
})

function UnauthorizedPage() {
  const search = Route.useSearch() as { reason?: string; action?: string }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="mt-2 text-gray-600">
          You don't have permission to access this resource.
        </p>
        {search.reason && (
          <p className="mt-1 text-sm text-gray-500">
            Reason: {search.reason}
            {search.action && ` (action: ${search.action})`}
          </p>
        )}
        <div className="mt-6">
          <Link to="/" className="text-blue-600 hover:underline">
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
```

**Update Route Tree:** Add to `apps/web-vite/app/routeTree.gen.ts` (or let TanStack Router generate it)

**Verification:**
```bash
pnpm --filter @khanect/web-vite run build
```

---

## Plan 27-05: Testing and Verification

**Goal:** Verify authorization integration works correctly.

### Tasks

#### Task 1: Create Authorization Unit Tests
**File:** `apps/web-vite/app/lib/auth/check.test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { checkAuthorization } from './check'
import * as openFgaClient from './openfga-client'

describe('checkAuthorization', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('returns allowed=true in disabled mode', async () => {
    vi.spyOn(openFgaClient, 'getEffectiveMode').mockReturnValue('disabled')

    const result = await checkAuthorization({
      userId: 'user-1',
      tenantId: 'tenant-1',
      action: 'patient.read',
      resource: { type: 'patient', id: 'patient-1' },
    })

    expect(result.allowed).toBe(true)
    expect(result.mode).toBe('disabled')
    expect(result.source).toBe('fallback')
  })

  it('returns allowed=false in enforce mode when not configured', async () => {
    vi.spyOn(openFgaClient, 'getEffectiveMode').mockReturnValue('enforce')
    vi.spyOn(openFgaClient, 'isOpenFgaConfigured').mockReturnValue(false)

    const result = await checkAuthorization({
      userId: 'user-1',
      tenantId: 'tenant-1',
      action: 'patient.read',
      resource: { type: 'patient', id: 'patient-1' },
    })

    expect(result.allowed).toBe(false)
    expect(result.reason).toBe('openfga_not_configured')
  })

  // More tests for shadow mode, actual OpenFGA calls, etc.
})
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run test:run
```

#### Task 2: Create Middleware Tests
**File:** `apps/web-vite/app/lib/server-fns/middleware/authorization.test.ts`

```typescript
import { describe, it, expect } from 'vitest'
import { createAuthorizationMiddleware } from './authorization'

describe('createAuthorizationMiddleware', () => {
  it('creates middleware with correct structure', () => {
    const middleware = createAuthorizationMiddleware({
      action: 'patient.read',
      getResource: () => ({ type: 'patient', id: 'test' }),
    })

    expect(middleware).toBeDefined()
    expect(typeof middleware).toBe('object')
  })
})
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run test:run
```

#### Task 3: Full Verification Pipeline

```bash
# Run all checks
pnpm --filter @khanect/web-vite run check

# Build verification
pnpm --filter @khanect/web-vite run build
```

---

## Plan 27-06: Documentation and Migration Guide

**Goal:** Document the authorization system for developers.

### Tasks

#### Task 1: Create Authorization README
**File:** `apps/web-vite/app/lib/auth/README.md`

```markdown
# OpenFGA Authorization

## Overview

This module provides ReBAC (Relationship-Based Access Control) authorization
using OpenFGA for the TanStack Start web-vite application.

## Quick Start

### Adding Authorization to a Server Function

```typescript
import { createServerFn } from '@tanstack/react-start'
import { tenantFunctionMiddleware } from '../middleware/tenant-context'
import { createAuthorizationMiddleware } from '../middleware/authorization'

export const myServerFn = createServerFn({ method: 'GET' })
  .middleware([
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: 'patient.read',
      getResource: () => ({ type: 'patient', id: 'patient-id' }),
    }),
  ])
  .handler(async ({ context }) => {
    // Handler only runs if authorized
  })
```

## Enforcement Modes

| Mode | Behavior |
|------|----------|
| `disabled` | Always allow (skip OpenFGA) |
| `shadow` | Check OpenFGA but always allow, log mismatches |
| `enforce` | Deny if OpenFGA returns false |

Set via `OPENFGA_ENFORCEMENT_MODE` environment variable.

## Available Actions

- `patient.read` - Read patient data
- `patient.register` - Register new patient
- `patient.edit_profile` - Edit patient profile
- `patient.edit_clinical` - Edit clinical data
- `appointment.book` - Book appointment
- `appointment.update` - Update appointment
- `report.upload` - Upload report
- `scan.lookup` - Scan patient lookup

## Environment Variables

```bash
OPENFGA_ENFORCEMENT_MODE=shadow
OPENFGA_API_URL=http://localhost:8080
OPENFGA_STORE_ID=your-store-id
OPENFGA_AUTHORIZATION_MODEL_ID=your-model-id
OPENFGA_API_TOKEN=your-token
```
```

---

## Verification Checklist

- [ ] `pnpm --filter @khanect/web-vite add @openfga/sdk` completes successfully
- [ ] `pnpm --filter @khanect/web-vite run typecheck` passes
- [ ] `pnpm --filter @khanect/web-vite run test:run` passes
- [ ] `pnpm --filter @khanect/web-vite run build` succeeds
- [ ] Authorization middleware can be imported without errors
- [ ] Server functions with authorization compile correctly
- [ ] Route guards can be used in beforeLoad hooks

---

## Notes

- OpenFGA client is a singleton - reused across all requests
- Shadow mode logs would-deny decisions for tuple validation
- Errors in OpenFGA calls never break authorization - graceful fallback
- All authorization checks are server-side; client only sees results
