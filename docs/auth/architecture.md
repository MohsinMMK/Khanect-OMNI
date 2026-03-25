# Auth Architecture Documentation

This document describes the authentication and authorization architecture for the Khanect Omni Health platform. It covers both the **web/tRPC layer** (Next.js) and the **Go backend layer** (Encore).

---

## Overview

The authentication system provides secure JWT-based authentication with the following key features:

- **Supabase Auth** as the identity provider (email/password, session management)
- **JWT Token Verification** via Supabase-issued tokens (RS256 signing)
- **Next.js request boundary** via `apps/web/src/proxy.ts` for route protection and role-based access
- **tRPC Context** for server-side auth resolution (userId, tenantId, role, isSuperAdmin)
- **Procedure-level guards** (authedProcedure, tenantProcedure, roleProcedure, superAdminProcedure)
- **OpenFGA fine-grained authorization** (implemented but not enforced -- see OpenFGA section)
- **Go Backend auth middleware** for Encore service-to-service JWT validation
- **Multi-tenant Context Isolation** for healthcare data separation
- **Super Admin support** with cross-tenant platform administration
- **Privacy-compliant Logging** that masks PII/PHI

---

## Architecture Diagram -- Web (tRPC) Flow

This is the primary auth flow for the web application and the most common path.

```
┌──────────────────────────────────────────────────────────────────┐
│  Browser Request                                                  │
│  (Supabase session cookie or Bearer token)                        │
└──────────────────────────────┬───────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│  Next.js Request Boundary  (apps/web/src/proxy.ts)                 │
│                                                                    │
│  1. Skip public/static routes                                      │
│  2. Create Supabase SSR client from cookies                        │
│  3. Get user (supabase.auth.getUser)                               │
│  4. Refresh token if expired                                       │
│  5. Parse JWT: userId, tenantId, role, isSuperAdmin                │
│  6. Enforce ROLE_PROTECTED_ROUTES (e.g. /platform -> super_admin)  │
│  7. Redirect super_admin from /dashboard -> /platform              │
│  8. Inject X-Tenant-ID, X-User-ID, X-User-Role, X-Correlation-ID  │
└──────────────────────────────┬───────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│  tRPC Context  (apps/web/src/server/trpc/context.ts)              │
│                                                                    │
│  1. Create server Supabase client                                  │
│  2. supabase.auth.getUser() -> user                                │
│  3. Query `profiles` table: tenant_id, role, is_super_admin        │
│  4. resolveEffectiveRole() (role normalization)                     │
│                                                                    │
│  Context provided to all tRPC procedures:                          │
│  - supabase: SupabaseServerClient                                  │
│  - userId: string | null                                           │
│  - tenantId: string | null                                         │
│  - role: string | null        (normalized from profiles table)     │
│  - patientId: string | null                                        │
│  - isSuperAdmin: boolean      (from profiles.is_super_admin)      │
│  - authSource: 'bearer' | 'cookie' | 'none'                       │
└──────────────────────────────┬───────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│  tRPC Procedure Guards  (apps/web/src/server/trpc/trpc.ts)        │
│                                                                    │
│  publicProcedure      -> no auth required                          │
│  authedProcedure      -> requires userId (authenticated)           │
│  tenantProcedure      -> requires tenantId + role                  │
│  roleProcedure(roles) -> requires role in allowed list             │
│  superAdminProcedure  -> requires isSuperAdmin === true            │
│                                                                    │
│  Then optionally:                                                  │
│  authorizeAccess() -> OpenFGA fine-grained check (see below)       │
└──────────────────────────────────────────────────────────────────┘
```

## Architecture Diagram -- Go Backend Flow

The Go backend (Encore) has its own auth middleware for direct API calls.

```
┌──────────────────────────────────────────────────────────────────┐
│  Client Request to Go Backend                                     │
│  Authorization: Bearer <access_token>                             │
└──────────────────────────────┬───────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│  Encore Auth Handler  (services/backend/auth/middleware.go)        │
│                                                                    │
│  1. Extract Bearer token from Authorization header                 │
│  2. ValidateToken (signature, claims)                              │
│  3. Build UserContext { UserID, TenantID, Role, Email }            │
│  4. Extract role/tenant from app_metadata if not in top-level      │
│  5. Inject UserContext into request context                        │
└──────────────────────────────┬───────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│  Protected API Handler                                            │
│                                                                    │
│  Handler can access via services/backend/auth/context.go:          │
│  - RequireUserContext(ctx) -> *UserContext                          │
│  - uc.RequireTenant(tenantID) -> tenant isolation check            │
│  - uc.RequireRole("admin", "provider") -> role check               │
│  - auth.UID(uc.UserID) -> Encore auth UID                         │
└──────────────────────────────────────────────────────────────────┘
```

---

## Token Lifecycle

### Access Token

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   Issued     │────────▶│    Valid     │────────▶│   Expired    │
│  (15 min)    │         │   (use)      │         │  (refresh)   │
└──────────────┘         └──────────────┘         └──────┬───────┘
                                                         │
                                                         ▼
                                               ┌──────────────────┐
                                               │  Refresh Token   │
                                               │  (exchange)      │
                                               └────────┬─────────┘
                                                        │
                                                        ▼
                                               ┌──────────────────┐
                                               │  New Token Pair  │
                                               │  (access +       │
                                               │   refresh)       │
                                               └──────────────────┘
```

### Refresh Token Properties

- **TTL**: 7 days
- **Usage**: Single-use (rotating refresh tokens)
- **Storage**: Hashed in database with metadata
- **Revocation**: Immediate via revocation endpoint
- **Family Detection**: Reuse detection for security

---

## Super Admin & Platform Administration

Super admins operate across tenant boundaries and have a dedicated route group.

### Detection

- **Request boundary (`proxy.ts`)**: Loads the authenticated user via Supabase, reads `profiles.is_super_admin`, and treats `role === 'super_admin'` as a super admin route match.
- **tRPC Context**: Queries the `profiles` table for `is_super_admin`. Sets `ctx.isSuperAdmin`.
- **Note**: The active web request boundary and the tRPC context both depend on the `profiles` table, but they still resolve that state in separate layers today. See the current frontend consolidation plan in [`../plans/2026-03-23-frontend-auth-tenant-context-consolidation.md`](../plans/2026-03-23-frontend-auth-tenant-context-consolidation.md).

### Procedure Guard

```typescript
// apps/web/src/server/trpc/trpc.ts
export const superAdminProcedure = authedProcedure.use(enforceSuperAdmin)
// Requires ctx.isSuperAdmin === true. Does NOT require tenantId or role.
```

### Route Protection

```typescript
// Middleware ROLE_PROTECTED_ROUTES
'/platform': ['super_admin']
```

Super admins accessing `/dashboard` are automatically redirected to `/platform`.

### Platform Router

The `platformRouter` (`apps/web/src/server/trpc/routers/platform.ts`) uses `superAdminProcedure` for all endpoints:
- `getStats` -- cross-tenant overview (total hospitals, users, etc.)
- `listHospitals` / `getHospital` -- cross-tenant hospital management
- `listAllUsers` -- paginated cross-tenant user listing
- `createHospital` / `updateHospital` / `toggleHospitalActive` -- hospital CRUD
- `updateUserRole` / `deleteUser` -- cross-tenant user management

---

## OpenFGA Fine-Grained Authorization

### Current Status: NOT ENFORCED

OpenFGA authorization is fully implemented in code but **not enforced in production**. No OpenFGA server is deployed. The `authorizeAccess()` function falls back to allow-all when the server is unconfigured.

### How It Works

`authorizeAccess()` (`apps/web/src/lib/auth/openfga.ts`) is called after procedure-level guards in tRPC handlers.

**Enforcement modes** (via `OPENFGA_ENFORCEMENT_MODE` env var):
- `disabled` -- always allows (returns `{ allowed: true, source: 'fallback' }`)
- `shadow` -- calls OpenFGA if configured, logs denials, but still allows
- `enforce` -- calls OpenFGA, denials block the request

**Current default**: `shadow`, but since no OpenFGA server is deployed (`OPENFGA_API_URL` not set), it falls back to allow-all regardless of mode.

### Supported Actions

| Action | Description |
|--------|-------------|
| `patient.read` | Read patient profiles |
| `patient.register` | Register new patients |
| `patient.edit_profile` | Edit patient profile data |
| `patient.edit_clinical` | Edit clinical patient data |
| `appointment.book` | Book appointments |
| `appointment.update` | Update existing appointments |
| `report.upload` | Upload medical reports |
| `scan.lookup` | Patient scan/lookup |

### Rollout Prerequisites

See `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md` for the full plan:
1. Deploy OpenFGA on DOKS
2. Create store + publish authorization model (`config/openfga/authorization-model.fga`)
3. Write tenant membership tuples
4. Set env vars: `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID`
5. Run in `shadow` mode with observability
6. Switch to `enforce` after validation

---

## JWT Structure

### Header
```json
{
  "alg": "RS256",
  "typ": "JWT",
  "kid": "key-id-123"
}
```

### Claims (Payload)

Supabase-issued JWTs contain standard OIDC claims plus Supabase-specific metadata:

```json
{
  "sub": "user-uuid",
  "iss": "https://db.khanect.com/auth/v1",
  "aud": "authenticated",
  "iat": 1704067200,
  "exp": 1704068100,
  "email": "user@example.com",
  "role": "authenticated",
  "app_metadata": {
    "tenant_id": "tenant-uuid",
    "role": "admin",
    "is_super_admin": false
  },
  "user_metadata": {
    "full_name": "Dr. Example"
  }
}
```

### Key Claims for Auth

| Claim Path | Description | Used By |
|------------|-------------|---------|
| `sub` | Supabase user UUID | Middleware, tRPC context, Go backend |
| `email` | User email | Middleware, Go backend |
| `app_metadata.tenant_id` | Tenant/hospital ID | Middleware (fallback), Go backend |
| `app_metadata.role` | Application role | Middleware (fallback), Go backend |
| `app_metadata.is_super_admin` | Super admin flag | Middleware |

**Important**: The web tRPC context does **not** rely on JWT custom claims for tenant/role. It queries the `profiles` table directly via `supabase.auth.getUser()` + profile lookup. The active request boundary in `apps/web/src/proxy.ts` also resolves tenant and role from the `profiles` table for route protection.

---

## Security Features

### 1. Token Verification Layers

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 1: Structure Validation                                │
│ - JWT format (3 base64url parts)                            │
│ - Header parsing (alg, typ, kid)                            │
└──────────────────────┬──────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 2: Signature Verification                              │
│ - RS256 algorithm only (no "none")                          │
│ - JWKS key lookup by kid                                    │
│ - RSA signature validation                                  │
└──────────────────────┬──────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 3: Claims Validation                                   │
│ - Issuer matching                                           │
│ - Audience validation                                       │
│ - Time-based claims (exp, nbf, iat)                         │
│ - Clock skew tolerance (±5 minutes)                         │
└──────────────────────┬──────────────────────────────────────┘
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 4: Replay Protection                                   │
│ - JTI (token ID) uniqueness check                           │
│ - Redis/in-memory cache for seen tokens                     │
│ - TTL-based cache cleanup                                   │
└─────────────────────────────────────────────────────────────┘
```

### 2. Replay Protection

```go
// Check if token has been used before
isReplay, err := replayCache.IsReplay(ctx, jti)
if isReplay {
    // Alert security team
    // Reject request
}

// Mark as used for future checks
replayCache.MarkUsed(ctx, jti, ttl)
```

### 3. Clock Skew Tolerance

```go
// Configured tolerance: 5 minutes
expValid := now.Before(exp.Add(clockSkewTolerance))
nbfValid := now.After(nbf.Add(-clockSkewTolerance))
```

---

## Multi-Tenant Isolation

### Web (tRPC) Layer

Tenant context comes from the `profiles` table via the tRPC context:

```typescript
// tRPC context.ts - tenant resolved from profiles table
const { data: rawUserRow } = await supabase
  .from('profiles')
  .select('tenant_id, role, is_super_admin')
  .eq('id', user.id)
  .single()
```

The `tenantProcedure` guard enforces that `tenantId` and `role` are present before any tenant-scoped handler executes. All Supabase queries use RLS (Row Level Security) for data isolation.

**Super admins** bypass the tenant requirement via `superAdminProcedure`, which only requires `isSuperAdmin === true` and does not enforce `tenantId`.

### Go Backend Layer

Every authenticated request has a tenant context:

```go
func ProtectedHandler(ctx context.Context, req Request) Response {
    uc, err := auth.RequireUserContext(ctx)
    // uc.UserID, uc.TenantID, uc.Role, uc.Email

    // Tenant isolation check
    if err := uc.RequireTenant(expectedTenantID); err != nil {
        return errorResponse(err)
    }
}
```

---

## Key Components

### Web Layer (Next.js / tRPC)

| Component | File | Responsibility |
|-----------|------|----------------|
| **Request Boundary** | `apps/web/src/proxy.ts` | Route protection, role checks, super admin redirect, mobile rate limiting, and auth context header injection |
| **tRPC Context** | `apps/web/src/server/trpc/context.ts` | Auth resolution from Supabase session + `profiles` table. Provides `userId`, `tenantId`, `role`, `isSuperAdmin` |
| **Procedure Guards** | `apps/web/src/server/trpc/trpc.ts` | `authedProcedure`, `tenantProcedure`, `roleProcedure()`, `superAdminProcedure` |
| **Role Capabilities** | `apps/web/src/lib/auth/role-capabilities.ts` | Role normalization, capability checks (`canReadPatientProfiles`, `canBookAppointments`, etc.) |
| **OpenFGA** | `apps/web/src/lib/auth/openfga.ts` | Fine-grained authorization checks (not enforced -- see OpenFGA section) |
| **OpenFGA Observability** | `apps/web/src/lib/auth/openfga-observability.ts` | Audit logging for OpenFGA decisions |
| **Tenant Access** | `apps/web/src/lib/auth/require-tenant-access.ts` | Server-side tenant + role validation for non-tRPC contexts |
| **Frontend Consolidation Plan** | `docs/plans/2026-03-23-frontend-auth-tenant-context-consolidation.md` | Planned follow-up to unify duplicate tenant/profile resolution across `proxy.ts`, tRPC, and client tenant bootstrap |
| **Token Manager** | `apps/web/src/lib/auth/token-manager.ts` | Client-side token lifecycle, refresh, storage |
| **JWT Utilities** | `apps/web/src/lib/auth/jwt.ts` | Token parsing, validation, claims extraction |
| **Auth Store** | `apps/web/src/lib/auth/store.ts` | Reactive auth state (React Context + hooks) |
| **Auth Client** | `apps/web/src/lib/auth/client.ts` | Auth-aware HTTP client with auto token refresh |

### Go Backend Layer (Encore)

| Component | File | Responsibility |
|-----------|------|----------------|
| **Auth Middleware** | `services/backend/auth/middleware.go` | JWT extraction, validation, `UserContext` injection. Encore `//encore:authhandler` |
| **User Context** | `services/backend/auth/context.go` | `UserContext` struct, context injection/extraction, tenant/role enforcement |
| **Token Verifier** | `services/backend/auth/verifier.go` | JWKS fetching, caching, RS256 signature verification |
| **Validation** | `services/backend/auth/validation.go` | Claims validation (issuer, audience, expiry) |
| **Service API** | `services/backend/auth/service.go` | Token refresh, revocation |

---

## Configuration

### Environment Variables (Web)

```bash
# Supabase Configuration (required)
NEXT_PUBLIC_SUPABASE_URL=https://db.khanect.com
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key    # Server-side only

# OpenFGA (optional -- not deployed in production)
OPENFGA_ENFORCEMENT_MODE=disabled                  # disabled | shadow | enforce
OPENFGA_API_URL=                                    # Not set -- falls back to allow-all
OPENFGA_STORE_ID=
OPENFGA_AUTHORIZATION_MODEL_ID=
OPENFGA_API_TOKEN=
OPENFGA_REQUEST_TIMEOUT_MS=2500
```

### Runtime Delivery in Staging / Production

For local development, these values come from `.env.local`. In staging and production on DOKS, the deploy workflows supply them differently:

- `NEXT_PUBLIC_SUPABASE_URL` is exported as `https://db.khanect.com`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` is read from the live `supabase/supabase-jwt` secret
- both values are patched into namespace `web-env`
- both values are also passed as web Docker build args

This keeps the built frontend bundle, the runtime environment, and the Supabase gateway/Kong auth path aligned from the same live source of truth.

### Environment Variables (Go Backend)

```bash
# Supabase Configuration
SUPABASE_URL=https://db.khanect.com
SUPABASE_ANON_KEY=your-anon-key

# Optional: JWKS Configuration
JWKS_CACHE_TTL=1h
JWKS_REFRESH_WINDOW=5m

# Security Configuration
CLOCK_SKEW_TOLERANCE=5m
REPLAY_TTL=24h
MAX_TOKEN_AGE=1h
```

---

## Observability Integration

### Metrics (Prometheus)

```
khanect_auth_attempts_total{outcome="success|failure", reason=""}
khanect_auth_latency_seconds{operation="validate|refresh"}
khanect_auth_token_refresh_total{outcome="success|failure"}
khanect_auth_security_events_total{event_type="replay_detected", severity="critical"}
khanect_auth_active_sessions{tenant_hash="abc123"}
```

### Logging

```json
{
  "timestamp": "2024-01-01T00:00:00Z",
  "level": "INFO",
  "service": "auth-gateway",
  "correlation_id": "abc-123",
  "user_hash": "a1b2c3d4",
  "tenant_hash": "e5f6g7h8",
  "event_type": "auth_success",
  "message": "Authentication successful",
  "duration_ms": 45
}
```

### Alerting

| Alert | Severity | Trigger |
|-------|----------|---------|
| `HighAuthFailureRate` | P1 | >50% failure rate |
| `TokenReplayDetected` | P1 | Any replay attempt |
| `ElevatedAuthFailureRate` | P2 | >20% failure rate |
| `RapidTokenRefresh` | P2 | >10 refreshes/min |
| `ClockSkewDetected` | P3 | >5 min skew |

---

## Performance Characteristics

| Operation | Typical Latency | Notes |
|-----------|-----------------|-------|
| Token Validation | 5-15ms | With JWKS cache hit |
| JWKS Fetch | 100-300ms | First request or cache expiry |
| Token Refresh | 20-50ms | Database lookup + generation |
| Context Extraction | <1μs | In-memory map access |

---

## Role System

Roles are stored in the `profiles.role` column and normalized by `resolveEffectiveRole()` (lowercase, underscores). The role capability system groups roles into functional sets:

| Category | Roles |
|----------|-------|
| **Admin** | `admin`, `tenant_admin`, `super_admin`, `accounts`, `it`, `supervisor`, `manager` |
| **Provider** | `provider`, `doctor`, `medical`, `nursing`, `emergency`, `dietician`, `clinician` |
| **Receptionist** | `receptionist`, `front_desk`, `frontdesk`, `registration` |
| **Fulfillment** | `fulfillment`, `service`, `pharmacy`, `diagnostic`, `lab` |
| **Facilities** | `facilities`, `housekeeping`, `maintenance`, `security`, `ambulance` |
| **Patient** | `patient` |

See `apps/web/src/lib/auth/role-capabilities.ts` for the full capability matrix (which roles can read patients, book appointments, edit clinical data, etc.).

---

## Related Documentation

- [API Authentication Guide](./api-guide.md) - Integration guide for API clients
- [Troubleshooting Runbook](./troubleshooting.md) - Common issues and resolutions
- [Security Incident Response](./security-incident.md) - Incident handling procedures
- [OpenFGA Model](../../config/openfga/authorization-model.fga) - Authorization model definition
- [Security Docs](../security/) - Auth configuration, replay protection, tenant isolation
