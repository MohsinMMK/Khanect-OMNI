# Appointments Domain Service

> Phase 14 Implementation
> Status: Structure Created - Implementation Pending

## Service Structure

```
appointments/
├── service.go       # Encore service with CRUD endpoints
├── types.go         # Request/response types
├── repository.go    # DB operations with tenant context
└── service_test.go  # Unit tests
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /appointments | Create appointment |
| GET | /appointments/:id | Get appointment |
| PUT | /appointments/:id | Update appointment |
| DELETE | /appointments/:id | Cancel appointment |
| GET | /appointments | List appointments |
| GET | /availability | Check provider availability |

## Database Schema

```sql
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    patient_id UUID NOT NULL REFERENCES patients(id),
    provider_id UUID NOT NULL REFERENCES profiles(id),
    scheduled_at TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER DEFAULT 30,
    status VARCHAR(20) DEFAULT 'scheduled',
    reason TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Security

- RLS policy: `tenant_isolation_appointments`
- RBAC: All roles can view, Providers can modify
- Conflict detection with SELECT FOR UPDATE

## Implementation Checklist

- [ ] service.go - Encore service definition
- [ ] types.go - Request/response types with validation
- [ ] repository.go - DB operations with tenant context
- [ ] service_test.go - Unit tests
- [ ] Database migration
- [ ] Integration tests
