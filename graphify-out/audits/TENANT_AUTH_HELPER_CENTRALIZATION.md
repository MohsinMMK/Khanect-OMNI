# Tenant/Auth Helper Centralization

## Added Canonical Helper

New package:

- `services/backend/internal/requestctx/tenant_auth.go`

Exports:

- `RequireTenantUUID(ctx context.Context) (uuid.UUID, error)`
- `RoleFromContext(ctx context.Context) rbac.Role`

## Refactored Hotspot Services

Updated service-local wrappers to delegate to canonical helper:

- `services/backend/mobile/api.go`
- `services/backend/inpatient/service.go`
- `services/backend/referrals/service.go`

Wrappers remain for low-risk call-site compatibility, but duplicated logic removed.

## Tests Added Earlier

Service regression tests remain in place:

- `services/backend/mobile/tenant_auth_helpers_test.go`
- `services/backend/inpatient/tenant_auth_helpers_test.go`
- `services/backend/referrals/tenant_auth_helpers_test.go`

New canonical helper tests:

- `services/backend/internal/requestctx/tenant_auth_test.go`

## Verification

```bash
cd services/backend && encore test ./internal/requestctx ./mobile ./inpatient ./referrals
```

Result:

```text
ok  	backend/internal/requestctx	(cached)
ok  	backend/mobile	(cached)
ok  	backend/inpatient	0.853s
ok  	backend/referrals	1.265s
```

## Remaining Duplication

Other services still have local `requireTenant()` only. Next safe step: migrate those wrappers to `requestctx.RequireTenantUUID(ctx)` where they parse UUIDs, or add a string-return helper for services that need raw tenant strings.
