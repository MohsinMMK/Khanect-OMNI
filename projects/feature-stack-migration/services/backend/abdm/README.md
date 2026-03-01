# ABDM Adapter Service

> Phase 17 Implementation
> Status: Structure Created - Implementation Pending

## Service Structure

```
abdm/
├── service.go       # Encore service with ABDM endpoints
├── types.go         # ABDM types
├── repository.go    # DB operations
├── client.go        # ABDM HTTP client
├── security.go      # Signature verification
└── service_test.go  # Unit tests
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /abdm/abha/create | Create ABHA |
| POST | /abdm/abha/link | Link ABHA |
| POST | /abdm/abha/search | Search ABHA |
| POST | /abdm/consent/request | Request consent |
| POST | /abdm/callback/hip | HIP callback |
| POST | /abdm/callback/hiu | HIU callback |

## Database Schema

```sql
CREATE TABLE abdm_abha_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    patient_id UUID NOT NULL REFERENCES patients(id),
    abha_number VARCHAR(12) UNIQUE NOT NULL,
    abha_address VARCHAR(255),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE abdm_consent_artifacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    consent_id VARCHAR(100) UNIQUE NOT NULL,
    patient_id UUID NOT NULL REFERENCES patients(id),
    status VARCHAR(20) DEFAULT 'requested',
    request_details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Security

- RLS policy on all ABDM tables
- HMAC-SHA256 request signing
- ECDSA callback signature verification
- Idempotency checks

## Implementation Checklist

- [ ] service.go - Encore service definition
- [ ] types.go - ABDM types
- [ ] repository.go - DB operations
- [ ] client.go - ABDM HTTP client with retry
- [ ] security.go - Signature verification
- [ ] service_test.go - Unit tests
- [ ] Database migration
- [ ] Integration tests
