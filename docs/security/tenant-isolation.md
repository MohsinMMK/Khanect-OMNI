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

## Compliance

| Framework | Requirement | Implementation |
|-----------|-------------|----------------|
| HIPAA | Minimum necessary | RLS + role-based filtering |
| DPDP 2023 | Purpose limitation | Tenant-scoped queries |
| SOC 2 | Logical separation | Multi-layer isolation |

## Deny Telemetry

All cross-tenant access attempts are logged:

```go
// Log denied access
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
3. **Test with adversarial scenarios** - See `security_test.go`
4. **Log all access denials** - For security monitoring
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
