# Auth Data Tenant Helper Migration

## Added

Extended canonical package:

- `services/backend/internal/requestctx/tenant_auth.go`

New helper:

```go
RequireTenantUUIDFromAuthData(ctx context.Context) (uuid.UUID, error)
```

It preserves legacy `auth.Data()` semantics:

- missing auth data -> `errs.Unauthenticated`, message `missing auth data`
- missing `tenant_id` -> `errs.PermissionDenied`, message `missing tenant_id`
- invalid UUID -> parse error
- valid `tenant_id` -> parsed UUID

## Migrated

Updated remaining auth-data-based services:

- `services/backend/engagement/service.go`
- `services/backend/compliance/service.go`

Their local `requireTenant()` wrappers now delegate to canonical request context helper.

## Tests

Added helper tests in:

- `services/backend/internal/requestctx/tenant_auth_test.go`

Coverage:

- missing auth data denied
- missing tenant_id denied
- invalid tenant UUID denied
- valid tenant accepted

## Verification

```bash
cd services/backend && encore test ./internal/requestctx ./engagement ./compliance
```

Result:

```text
ok  	backend/internal/requestctx	0.693s
?   	backend/engagement	[no test files]
?   	backend/compliance	[no test files]
```

## Status

All known backend service-local `requireTenant()` implementations now delegate to canonical `requestctx` helpers while preserving old behavior.
