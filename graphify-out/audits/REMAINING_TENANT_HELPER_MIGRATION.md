# Remaining Tenant Helper Migration

## Migrated

Moved context-based `requireTenant()` wrappers to canonical `requestctx.RequireTenantUUID(ctx)` in:

- `services/backend/reports/service.go`
- `services/backend/jobs/api.go`
- `services/backend/fulfillment/service.go`
- `services/backend/billing/service.go`
- `services/backend/inventory/service.go`
- `services/backend/abdm/service.go`
- `services/backend/appointments/service.go`
- `services/backend/patients/service.go`

These wrappers had same behavior pattern:

```go
tenantID := tenant.GetTenantID(ctx)
if tenantID == "" { ... PermissionDenied ... }
return uuid.Parse(tenantID)
```

## Not Migrated Yet

Kept service-local helpers in:

- `services/backend/engagement/service.go`
- `services/backend/compliance/service.go`

Reason: they use `auth.Data()` instead of `tenant.GetTenantID(ctx)` and have different missing-auth semantics:

- missing auth data -> `errs.Unauthenticated`
- missing tenant_id -> `errs.PermissionDenied`

Next safe step: add separate canonical helper that preserves `auth.Data()` semantics, then migrate these two.

## Verification

```bash
cd services/backend && encore test ./internal/requestctx ./reports ./jobs ./fulfillment ./billing ./inventory ./abdm ./appointments ./patients
```

Result:

```text
ok  	backend/internal/requestctx	(cached)
ok  	backend/reports	0.777s
ok  	backend/jobs	(cached)
ok  	backend/fulfillment	(cached)
ok  	backend/billing	1.533s
ok  	backend/inventory	(cached)
ok  	backend/abdm	(cached)
ok  	backend/appointments	(cached)
ok  	backend/patients	(cached)
```
