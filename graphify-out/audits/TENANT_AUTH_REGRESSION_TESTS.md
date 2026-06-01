# Tenant/Auth Regression Tests

## Added

Table-driven helper tests for hotspot services with duplicated `requireTenant()` and `getRole()` logic:

- `services/backend/mobile/tenant_auth_helpers_test.go`
- `services/backend/inpatient/tenant_auth_helpers_test.go`
- `services/backend/referrals/tenant_auth_helpers_test.go`

## Coverage

Each service now checks:

### `requireTenant(ctx)`

- missing tenant context returns error and `uuid.Nil`
- invalid tenant UUID returns error and `uuid.Nil`
- valid tenant context returns parsed UUID

### `getRole(ctx)`

- missing role returns `rbac.RoleUnknown`
- unknown role string returns `rbac.RoleUnknown`
- `super_admin` only returns `rbac.RoleSuperAdmin` when explicitly present in auth user context

## Verification Attempt

```bash
cd services/backend && go test ./mobile ./inpatient ./referrals
```

Result: blocked because Encore packages require Encore runtime:

```text
panic: encore apps must be run using the encore command
```

```bash
cd services/backend && encore test ./mobile ./inpatient ./referrals
```

Result: blocked by local environment:

```text
The docker daemon is not running. Start it first.
```

## Next Step

Start Docker and rerun:

```bash
cd services/backend && encore test ./mobile ./inpatient ./referrals
```
