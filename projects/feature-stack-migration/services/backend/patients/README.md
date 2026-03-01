# Patients Domain Service

> Phase 13 Implementation
> Status: Structure Created - Implementation Pending

## Service Structure

```
patients/
├── service.go       # Encore service with CRUD endpoints
├── types.go         # Request/response types
├── repository.go    # DB operations with tenant context
└── service_test.go  # Unit tests
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /patients | Create patient (idempotent) |
| GET | /patients/:id | Get patient by ID |
| PUT | /patients/:id | Update patient |
| DELETE | /patients/:id | Soft delete patient |
| GET | /patients | List patients (paginated) |

## Database Schema

```sql
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    abha_number VARCHAR(12) UNIQUE,
    name VARCHAR(255) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(10),
    phone VARCHAR(15),
    email VARCHAR(255),
    address JSONB,
    emergency_contact JSONB,
    medical_history JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);
```

## Security

- RLS policy: `tenant_isolation_patients`
- RBAC: Admin, Provider, Nurse roles
- Audit logging for sensitive changes

## Implementation Checklist

- [ ] service.go - Encore service definition
- [ ] types.go - Request/response types with validation
- [ ] repository.go - DB operations with tenant context
- [ ] service_test.go - Unit tests
- [ ] Database migration
- [ ] Integration tests
