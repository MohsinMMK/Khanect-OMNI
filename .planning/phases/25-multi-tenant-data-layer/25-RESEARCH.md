# Phase 25 Research: Multi-Tenant Data Layer

**Date:** 2026-03-26  
**Phase:** 25  
**Goal:** Create `@khanect/data-layer` with shared tenant-safe data access for web and mobile

## What the repo state says

### 1. `apps/web-vite` is not Start-capable yet

- `apps/web-vite/package.json` currently depends on `@tanstack/react-router`, not `@tanstack/react-start`.
- `apps/web-vite/app/main.tsx` bootstraps a client-only router and `apps/web-vite/app/routes/_authenticated.tsx` still hardcodes `const isAuthenticated = true`.
- There is no checked-in `createServerFn` usage anywhere in the repo.

**Planning consequence:** DATA-01 cannot be satisfied honestly unless Phase 25 first closes the Start-runtime gap inside `apps/web-vite`.

### 2. The current tenant-safe patterns live in the legacy web stack

- `apps/web/src/server/trpc/context.ts` already resolves `userId`, `tenantId`, `role`, and creates a tenant-aware Supabase wrapper.
- `apps/web/src/server/trpc/trpc.ts` already encodes the auth chain (`authedProcedure`, `tenantProcedure`, `roleProcedure`, `superAdminProcedure`).
- `apps/web/src/features/auth/context/TenantContext.tsx` loads tenant/profile context on the client.
- `apps/web/src/features/schedule/lib/scheduleData.ts` contains a real data slice with explicit tenant scoping (`.eq('tenant_id', tenantId)`), provider filtering, and role-aware behavior.

**Planning consequence:** Phase 25 should adapt proven tenant and schedule patterns from the legacy web app instead of inventing a second authorization model.

### 3. Mobile already shares transport, but not a data layer

- `apps/mobile-patient/src/lib/trpc/client.ts` and `apps/mobile-staff/src/lib/trpc/client.ts` both use `createApiTrpcProxyClient<MobileAppRouter>()`.
- `apps/mobile-patient` already has a `QueryProvider`.
- `apps/mobile-staff` does not have a React Query provider yet.
- Mobile screens still fetch through feature-local `lib/api.ts` modules instead of shared query hooks.

**Planning consequence:** `@khanect/data-layer` should sit above `@khanect/api-client` and below surface-specific screens/hooks. It should not replace the transport layer.

### 4. Zod is still the default schema system

- `packages/api-client/src/schemas.ts` is Zod-based.
- `packages/shared/src/validators/index.ts` is Zod-based.
- There is no `valibot` usage in the repo yet.

**Planning consequence:** DATA-03 should be interpreted as "new migrated stack code is Valibot-first" rather than "rewrite every existing Zod contract in this phase." A full `packages/api-client` schema migration would sprawl into later phases.

### 5. Audit and tenant isolation primitives already exist

- Web audit writes already exist through `apps/web/src/lib/compliance/audit/audit-logger.ts`.
- OpenFGA decision recording is intentionally best-effort in `apps/web/src/lib/auth/openfga.ts`.
- Backend audit logging is already implemented in Go services.

**Planning consequence:** mutation-capable server functions in `apps/web-vite` must preserve the same non-blocking audit behavior and never make authorization depend on audit sink availability.

## Recommended scope decisions for Phase 25

1. Create a new workspace package: `packages/data-layer`.
2. Keep `createServerFn` in `apps/web-vite`, because it is web-runtime specific.
3. Keep `@khanect/data-layer` framework-light and shared:
   - Valibot contracts
   - query keys
   - query-option builders
   - hooks
   - runtime interfaces
   - query client factory
4. Use runtime adapters per surface:
   - `apps/web-vite` adapter calls server functions
   - mobile adapters call `@khanect/api-client` proxy clients
5. Prove the package with one vertical slice:
   - tenant session
   - schedule window query
   - schedule form options query
   - one audited schedule mutation

## Risks to encode in the plan

### Risk 1: Phase 24 / Phase 25 boundary drift

ROADMAP says Phase 24 is complete, but repo state still shows a router-only scaffold. The plan should call this out explicitly and close only the minimum substrate needed for DATA-01.

### Risk 2: Dual schema systems during migration

Zod will remain in legacy packages while Valibot becomes mandatory in `packages/data-layer` and `apps/web-vite`. The plan needs a guardrail so the migrated stack does not backslide into new Zod usage.

### Risk 3: Web/mobile proof can stay too abstract

If the phase only creates contracts and helper utilities, DATA-02 will be technically present but not operationally proven. At least one web route and one screen in each mobile app should consume the shared hooks.

### Risk 4: Tenant context can drift between runtime adapters

The plan must forbid client-supplied tenant IDs as the web source of truth. Web tenant context should come from authenticated server resolution; mobile may pass inputs through existing authenticated transport but should still consume typed shared hooks.

## Recommended plan split

| Wave | Plan | Why |
|------|------|-----|
| 1 | 25-01 | Close Start/runtime/package prerequisites and create the shared contracts |
| 2 | 25-02 | Add tenant-safe server functions and audit-preserving middleware in `apps/web-vite` |
| 3 | 25-03 | Add shared query hooks and runtime adapters for web + mobile |
| 4 | 25-04 | Add verification, anti-regression guardrails, and package usage docs |

## External references used for planning

- TanStack Start docs confirm `createServerFn` and middleware are the intended full-stack boundary for Start apps.
- Valibot docs confirm `parse`, `safeParse`, `parser`, and `uuid` are sufficient to replace new Zod validation inside the migrated stack.

---

*Research complete for Phase 25. Use this file with the plan documents in this directory.*
