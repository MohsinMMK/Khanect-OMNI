# Tenant Isolation Guide

Tenant isolation is enforced across the web app, backend, and database. The model is shared database plus tenant-scoped rows, with RLS as the final barrier.

## Overview

The live app does not use a legacy `apps/web` tRPC context anymore. The current web surface is `apps/web-vite`, and tenant context is resolved through TanStack Start server functions plus the Go backend auth middleware.

## Web Tenant Context

`apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts` resolves tenant context from the request cookie and the Supabase session:

- creates a Supabase server client from the incoming cookie
- calls `auth.getUser()`
- queries the `profiles` table for `tenant_id`, `role`, and `is_super_admin`
- returns `{ userId, tenantId, role, isSuperAdmin }`

If the session is missing or incomplete, the middleware throws a structured unauthorized error or a `Tenant context is required` failure.

The same pattern is used by protected server functions, so the web app does not depend on caller-supplied tenant headers.

## Route Guards

Web routes that need authenticated access are guarded with TanStack Router `beforeLoad` hooks in the current route tree. Public auth screens stay public, but dashboard and platform routes require a resolved session.

## Backend Tenant Context

The Go backend validates bearer JWTs and injects user context from the token claims:

- `sub` for user ID
- `tenant_id` from the token or app metadata
- `role` from the token or app metadata
- `is_super_admin` from app metadata where needed

This is the source of truth for backend tenant-aware operations.

## Database Isolation

Row Level Security remains the last enforcement layer. The docs and codebase treat RLS as mandatory, not optional.

Practical rule:

- application and backend code must scope queries correctly
- database RLS must still deny any accidental cross-tenant access

## Security Layers

### Layer 1: Application

- JWT validation
- session and tenant resolution
- role checks

### Layer 2: Backend Middleware

- authenticated user context
- tenant-aware request handling
- safe unauthorized failures

### Layer 3: Database RLS

- deny by default
- final isolation barrier

## Audit Logging

Backend audit logging is implemented across the Go domain services. Denied access and tenant-scoped actions are now expected to be logged through the shared audit logging package.

## OpenFGA

OpenFGA is present in the codebase as an authorization layer, but it is effectively disabled unless the deployment supplies the required `OPENFGA_*` environment variables and server configuration.

Do not describe OpenFGA as active tenant isolation unless the deployment is actually configured.

## Testing

Use real authenticated sessions when testing tenant isolation:

- verify access with two different user/tenant combinations
- confirm that cross-tenant reads and writes fail
- check that the failure path is `401` or `403` depending on where the request is rejected

Do not rely on a manually supplied `X-Tenant-ID` header as the isolation mechanism. The live app resolves tenant context from the authenticated session and profile lookup.

## Best Practices

1. Always resolve tenant context from auth state, not from untrusted client headers.
2. Keep tenant checks in the web layer, backend layer, and database layer.
3. Treat missing tenant context as a hard failure.
4. Preserve tenant IDs in logs only when needed for auditability.
5. Keep RLS enabled on tenant-scoped tables.

## Related Documents

- [Auth Configuration](./auth-configuration.md)
- [Replay Protection](./replay-protection.md)
- [Secret Management](./SECRET-MANAGEMENT.md)
