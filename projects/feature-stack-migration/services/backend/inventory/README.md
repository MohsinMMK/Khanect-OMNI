# Inventory Domain Service

> Phase 16 Implementation
> Status: Structure Created - Implementation Pending

## Service Structure

```
inventory/
├── service.go       # Encore service with CRUD endpoints
├── types.go         # Request/response types
├── repository.go    # DB operations with tenant context
└── service_test.go  # Unit tests
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /inventory | Create inventory item |
| GET | /inventory/:id | Get item |
| PUT | /inventory/:id | Update item |
| DELETE | /inventory/:id | Delete item |
| GET | /inventory | List items |
| POST | /inventory/:id/adjust | Adjust stock |
| GET | /inventory/low-stock | Get low stock alerts |

## Database Schema

```sql
CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    sku VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    quantity INTEGER DEFAULT 0,
    unit VARCHAR(20),
    reorder_point INTEGER DEFAULT 10,
    reorder_quantity INTEGER DEFAULT 50,
    location VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, sku)
);
```

## Security

- RLS policy: `tenant_isolation_inventory_items`
- RBAC: Admin, Inventory staff roles
- Audit logging for stock adjustments

## Implementation Checklist

- [ ] service.go - Encore service definition
- [ ] types.go - Request/response types with validation
- [ ] repository.go - DB operations with tenant context
- [ ] service_test.go - Unit tests
- [ ] Database migration
- [ ] Integration tests
