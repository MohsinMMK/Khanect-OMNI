# Billing Domain Service

> Phase 15 Implementation
> Status: Structure Created - Implementation Pending

## Service Structure

```
billing/
├── service.go       # Encore service with CRUD endpoints
├── types.go         # Request/response types
├── repository.go    # DB operations with tenant context
└── service_test.go  # Unit tests
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /invoices | Create invoice |
| GET | /invoices/:id | Get invoice |
| PUT | /invoices/:id | Update invoice |
| POST | /invoices/:id/pay | Record payment |
| GET | /invoices | List invoices |
| POST | /insurance-claims | Submit insurance claim |

## Database Schema

```sql
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    patient_id UUID NOT NULL REFERENCES patients(id),
    appointment_id UUID REFERENCES appointments(id),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    amount_paise BIGINT NOT NULL,
    tax_paise BIGINT DEFAULT 0,
    total_paise BIGINT NOT NULL,
    gst_number VARCHAR(15),
    status VARCHAR(20) DEFAULT 'pending',
    due_date DATE,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Security

- RLS policy: `tenant_isolation_invoices`
- RBAC: Admin, Billing staff roles
- GST calculation in paise (integer arithmetic)

## Implementation Checklist

- [ ] service.go - Encore service definition
- [ ] types.go - Request/response types with validation
- [ ] repository.go - DB operations with tenant context
- [ ] service_test.go - Unit tests
- [ ] Database migration
- [ ] Integration tests
