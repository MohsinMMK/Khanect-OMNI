# Reports Service

> Phase 16 Implementation
> Status: Structure Created - Implementation Pending

## Service Structure

```
reports/
├── service.go       # Encore service with report endpoints
├── types.go         # Report types
├── repository.go    # Report queries
└── service_test.go  # Unit tests
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /reports/inventory/summary | Inventory summary |
| GET | /reports/inventory/low-stock | Low stock report |
| GET | /reports/inventory/usage | Usage report |
| GET | /reports/inventory/valuation | Valuation report |
| GET | /reports/appointments | Appointment statistics |
| GET | /reports/billing | Billing summary |

## Database Schema

```sql
CREATE TABLE scheduled_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    name VARCHAR(255) NOT NULL,
    report_type VARCHAR(50) NOT NULL,
    cron_expression VARCHAR(100),
    parameters JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Security

- RLS policy on all report tables
- RBAC: Admin, Analyst roles
- Tenant-scoped data only

## Implementation Checklist

- [ ] service.go - Encore service definition
- [ ] types.go - Report types
- [ ] repository.go - Report queries
- [ ] service_test.go - Unit tests
- [ ] Database migration
- [ ] Integration tests
