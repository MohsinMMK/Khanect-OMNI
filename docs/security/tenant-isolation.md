# Tenant Isolation Guide

This document describes the multi-tenant isolation mechanisms in Khanect Omni Health.

## Overview

Khanect uses a **shared database, tenant-scoped rows** model. Each table contains a `tenant_id` column, and Row Level Security (RLS) policies ensure tenants can only access their own data.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    API Request                          │
└─────────────────────┬───────────────────────────────────┘
                      │
              ┌───────▼────────┐
              │  Auth Middleware│
              │  (JWT validation)│
              └───────┬────────┘
                      │
              ┌───────▼────────┐
              │ Tenant Middleware│
              │ (Extract tenant_id)│
              └───────┬────────┘
                      │
              ┌───────▼────────┐
              │ Repository Layer│
              │ (Enforce scope) │
              └───────┬────────┘
                      │
              ┌───────▼────────┐
              │  PostgreSQL RLS │
              │  (Final barrier)│
              └───────┬────────┘
                      │
              ┌───────▼────────┐
              │  Tenant Data   │
              └────────────────┘
```

## Tenant Context

### Backend (Go)

```go
// Extract tenant from context
tenantID := tenant.GetTenantID(ctx)

// Require tenant context
tc, err := tenant.RequireTenantContext(ctx)
if err != nil {
    return err // No tenant context
}

// Use scoped repository
repo := tenant.NewScopedRepository("patients")
if err := repo.ValidateTenantAccess(ctx, patient.TenantID); err != nil {
    return err // Cross-tenant access attempt
}
```

### Database (RLS)

```sql
-- Enable RLS
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- Create policy
CREATE POLICY "tenant_isolation_patients" ON patients
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);

-- Set tenant context before queries
SELECT set_tenant_context('tenant-uuid');
```

## Tenant-Scoped Tables

| Table | RLS Enabled | Notes |
|-------|-------------|-------|
| `patients` | ✅ | Core patient data |
| `appointments` | ✅ | Scheduling data |
| `invoices` | ✅ | Billing data |
| `inventory` | ✅ | Stock management |
| `documents` | ✅ | PHI documents |
| `tasks` | ✅ | Workflow tasks |
| `audit_logs` | ✅ | Append-only |
| `consent_artifacts` | ✅ | ABDM compliance |

## Security Layers

### Layer 1: Application
- JWT validation
- Tenant context extraction
- Role-based access control

### Layer 2: Repository
- Tenant scope enforcement
- Query filtering
- Entity validation

### Layer 3: Database (RLS)
- Row-level policies
- Automatic filtering
- Deny by default

## Testing Cross-Tenant Isolation

```bash
# Test 1: Same tenant access (should succeed)
curl -H "Authorization: Bearer $TENANT_A_TOKEN" \
     -H "X-Tenant-ID: tenant-a" \
     /api/v1/patients/tenant-a-patient

# Test 2: Cross-tenant access (should fail with 403)
curl -H "Authorization: Bearer $TENANT_A_TOKEN" \
     -H "X-Tenant-ID: tenant-a" \
     /api/v1/patients/tenant-b-patient
```

## Known Gaps (as of 2026-03-23)

- **Backend audit logging is stubbed.** The `auditLog()` method in `patients`, `appointments`, `billing`, `inventory`, and `reports` services contains only TODO comments. No audit trail is produced by Go backend operations.
- **OpenFGA not enforced.** Fine-grained authorization via OpenFGA is coded but not deployed. `authorizeAccess()` falls back to allow-all. See [OpenFGA Coverage Preflight](./openfga-coverage-preflight.md).
- **RLS is the primary isolation barrier.** Application-layer tenant scoping (Go `ValidateTenantAccess()`) and Supabase RLS policies are active and enforced. These two layers are the only tenant isolation mechanisms currently operational.

## Compliance

| Framework | Requirement | Implementation |
|-----------|-------------|----------------|
| HIPAA | Minimum necessary | RLS + role-based filtering |
| DPDP 2023 | Purpose limitation | Tenant-scoped queries |
| SOC 2 | Logical separation | Multi-layer isolation |

## Deny Telemetry

> **Current state (2026-03-23):** Backend audit logging is **stubbed** across all five Go domain services (`patients`, `appointments`, `billing`, `inventory`, `reports`). Each service has `auditLog()` functions with `// TODO: Implement audit logging` comments that do nothing. Cross-tenant access *denial* is enforced by `ValidateTenantAccess()` in the tenant package, but the denial is not written to any audit log by the backend.
>
> The web app's compliance audit logger (`apps/web/src/lib/compliance/audit/audit-logger.ts`) does write audit events to Supabase, and is used by the OpenFGA observability layer. However, since OpenFGA is not deployed, these events are not generated in practice.

The intended design is for all cross-tenant access attempts to be logged:

```go
// Log denied access (NOT YET IMPLEMENTED in domain services)
logger.Warn("Cross-tenant access denied",
    zap.String("attempted_tenant", dataTenantID),
    zap.String("user_tenant", userTenantID),
    zap.String("user_id", userID),
    zap.String("resource", resource),
)
```

## Best Practices

1. **Always use repository helpers** - Don't manually filter by tenant_id
2. **Validate at multiple layers** - App + Repository + DB
3. **Test with adversarial scenarios** - See `services/backend/tenant/security_test.go`
4. **Log all access denials** - For security monitoring (note: backend audit logging not yet implemented)
5. **Never expose tenant IDs** - In error messages or logs

## Emergency Procedures

### Disable RLS (Emergency Only)

```sql
-- DANGER: Disables tenant isolation
ALTER TABLE patients DISABLE ROW LEVEL SECURITY;
```

### Check RLS Status

```sql
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE rowsecurity = true;
```

## Related Documents

- [Auth Configuration](./auth-configuration.md)
- [Replay Protection](./replay-protection.md)
- Phase 12 Evidence: `projects/feature-stack-migration/evidence/phase-12/`
