# Tenant/Auth Graph Audit

## Inputs

- Graph reports: `graphify-out/supergraph/HOTSPOTS.md`, `NEXT_TARGETS.md`
- Code areas: `services/backend/tenant`, `services/backend/auth`, `services/backend/rbac`, `services/backend/security`
- Hotspot funcs discovered across backend: `requireTenant()`, `getRole()`

## Findings

### TA-1 — `requireTenant()` duplicated across services

Detected service-local implementations in:

- `services/backend/reports/service.go`
- `services/backend/jobs/api.go`
- `services/backend/mobile/api.go`
- `services/backend/inpatient/service.go`
- `services/backend/fulfillment/service.go`
- `services/backend/billing/service.go`
- `services/backend/inventory/service.go`
- `services/backend/abdm/service.go`
- `services/backend/appointments/service.go`
- `services/backend/referrals/service.go`
- `services/backend/engagement/service.go`
- `services/backend/patients/service.go`
- `services/backend/compliance/service.go`

Risk: behavior drift in tenant extraction/errors. Graph degree high because many domain services depend on this pattern.

Recommendation: centralize helper in shared backend package or consistently use `tenant.RequireTenantContext(ctx)` where feasible. Keep service-local wrappers only if mapping to service-specific error semantics.

### TA-2 — `getRole()` duplicated in multiple services

Detected in:

- `services/backend/mobile/api.go`
- `services/backend/inpatient/service.go`
- `services/backend/referrals/service.go`

Risk: role fallback can drift. RBAC checker denies `RoleUnknown`, but service-local `getRole()` implementations should never silently elevate/default.

Recommendation: centralize role extraction; add tests for missing/unknown role in each service that gates privileged paths.

### TA-3 — Canonical tenant context exists but not universally used

Canonical package has:

- `tenant.WithTenantContext`
- `tenant.TenantContextFrom`
- `tenant.RequireTenantContext`
- `tenant.TenantMiddleware`
- `tenant.RequireTenant`

Recommendation: use canonical helper in new code; gradually replace duplicates.

### TA-4 — RBAC deny behavior looks safe by default

Observed:

- `RoleUnknown` has no permissions.
- strict checker denies unknown role.
- `RoleSuperAdmin` bypasses RBAC permission matrix intentionally.

Residual risk: `DefaultRole` config could assign permissions if set non-empty. Current default is `RoleUnknown`.

### TA-5 — Tests exist, but hotspot-focused cross-service tests should be expanded

Existing areas include:

- auth API/JWT tests
- tenant isolation tests
- rbac middleware/permissions/RLS negative tests
- security JWT validator tests

Recommended additions:

1. Table-driven tests for each service-local `requireTenant()` wrapper:
   - no tenant context → denied
   - invalid tenant UUID → denied if UUID required
   - valid tenant context → accepted
2. Table-driven tests for `getRole()` wrappers:
   - missing role → `RoleUnknown`
   - unknown role string → `RoleUnknown`
   - super_admin only when explicit
3. Integration test: tenant A cannot access tenant B resource for inpatient, billing, appointments.

## Priority

1. Centralize helpers or lock behavior with tests.
2. Add regression tests for `requireTenant()` and `getRole()` wrappers.
3. Verify OpenFGA canary/enforce transition logs before enforcement.
