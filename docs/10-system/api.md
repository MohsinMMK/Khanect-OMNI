# API Documentation

Go + Encore.go backend services for Khanect Omni Health.

---

## Service Overview

Encore.go **monolith** under `services/backend/`. Prefer `graphify query` / `encore` API docs for live endpoints — tables below may lag.

### Encore services (`//encore:service`)

| Service | Description | Typical surface |
|---------|-------------|-----------------|
| **agent** | AI agents, voice (LiveKit), triage | `/api/ai/*` |
| **auth** | Auth / JWT helpers | `/auth/*` |
| **patients** | Patient management | `/patients/*` |
| **appointments** | Scheduling, availability | `/appointments/*` |
| **billing** | Invoices, payments, claims | `/billing/*` |
| **abdm** | ABDM integration | `/abdm/*` |
| **inventory** | Hospital inventory | `/inventory/*` |
| **fulfillment** | Ward requisitions / fulfillment | `/fulfillment/*` |
| **reports** | Analytics & reporting | `/reports/*` |
| **jobs** | Background jobs | `/jobs/*` |
| **inpatient** | Beds, wards, specialty modules | `/inpatient/*` (many `api_*.go`) |
| **mobile** | Mobile patient/staff APIs | `/mobile/*` |
| **referrals** | Referrals | `/referrals/*` |
| **compliance** | Consent / compliance | `/compliance/*` |
| **engagement** | Engagement | `/engagement/*` |
| **idempotency** | Idempotency middleware service | internal |

### Support packages (not standalone HTTP product surfaces)

`tenant`, `rbac`, `security`, `observability`, `auditlog`, `internal/requestctx` — shared libraries used by services.

**Local Development API Base URL**: `http://localhost:4000`

**Local Development Dashboard / API Docs**: `http://localhost:9400`

---

## Authentication

All API endpoints require JWT authentication via `Authorization: Bearer <token>` header.

The JWT token is obtained from Supabase Auth and contains:
- `sub`: User ID
- `tenant_id`: User's tenant
- `role`: User role (staff, provider, admin, nurse)

### Auth Service Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/verify` | POST | Verify JWT token validity |
| `/auth/introspect` | POST | RFC 7662 token introspection |
| `/auth/refresh` | POST | Refresh access token |
| `/auth/revoke` | POST | Revoke current token |
| `/auth/me` | GET | Get current user info |
| `/auth/health` | GET | Health check |

**Verify Token**:
```bash
curl -X POST http://localhost:4000/auth/verify \
  -H "Authorization: Bearer <token>"
```

---

## Patients Service

**Source**: `services/backend/patients/`

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/patients` | GET | List patients (paginated, searchable) | ✅ |
| `/patients` | POST | Create new patient | ✅ |
| `/patients/:id` | GET | Get patient by ID | ✅ |
| `/patients/:id` | PUT | Update patient | ✅ |
| `/patients/:id` | DELETE | Soft-delete patient | ✅ |
| `/patients/:id/consents` | GET | Get patient consents | ✅ |

### List Patients

```bash
GET /patients?query=john&phone=+91&limit=20&offset=0
```

**Query Parameters**:
| Param | Type | Description |
|-------|------|-------------|
| `query` | string | Search by name (first or last) |
| `phone` | string | Filter by phone number |
| `abha_number` | string | Filter by ABHA ID |
| `limit` | integer | Max results (default: 20, max: 100) |
| `offset` | integer | Pagination offset |

**Response**:
```json
{
  "patients": [...],
  "total": 150,
  "limit": 20,
  "offset": 0
}
```

### Create Patient

```bash
POST /patients
Content-Type: application/json

{
  "first_name": "Rahul",
  "last_name": "Sharma",
  "phone": "+919876543210",
  "gender": "male",
  "date_of_birth": "1985-03-15",
  "blood_group": "O+",
  "allergies": ["penicillin"],
  "emergency_contact": {
    "name": "Priya Sharma",
    "phone": "+919876543211",
    "relationship": "spouse"
  }
}
```

**Idempotency**: Pass `Idempotency-Key: <uuid>` header to prevent duplicate creation.

---

## Appointments Service

**Source**: `services/backend/appointments/`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/appointments` | GET | List appointments |
| `/appointments` | POST | Create appointment |
| `/appointments/:id` | GET | Get appointment |
| `/appointments/:id` | PATCH | Update appointment |
| `/appointments/:id` | DELETE | Cancel appointment |
| `/appointments/:id/status` | PATCH | Update status |
| `/appointments/:id/check-in` | POST | Check in patient |
| `/availability/providers/:id` | GET | Get provider availability |
| `/availability/providers` | POST | Check multiple providers |
| `/schedule/timeline` | GET | Unified schedule timeline |

### Create Appointment

```bash
POST /appointments
Content-Type: application/json

{
  "patient_id": "uuid",
  "provider_id": "uuid",
  "scheduled_at": "2026-04-15T09:00:00Z",
  "duration_minutes": 30,
  "reason": "Annual checkup",
  "notes": "Patient requested morning slot",
  "department_id": "uuid"
}
```

**Conflict Detection**: Returns `409 Conflict` if provider has overlapping appointment.

### Update Status

```bash
PATCH /appointments/:id/status
Content-Type: application/json

{
  "status": "confirmed"
}
```

**Valid Status Values**:
- `scheduled` → `confirmed` → `checked_in` → `in_progress` → `completed`
- `scheduled` → `cancelled`
- `scheduled` → `no_show`

### Get Availability

```bash
GET /availability/providers/:id?date=2026-04-15
```

**Response**:
```json
{
  "provider_id": "uuid",
  "date": "2026-04-15",
  "working_hours": { "start": "09:00", "end": "17:00" },
  "slots": [
    { "start_time": "09:00", "end_time": "09:30", "is_available": false, "reason": "BOOKED" },
    { "start_time": "09:30", "end_time": "10:00", "is_available": true, "reason": "AVAILABLE" }
  ]
}
```

---

## Billing Service

**Source**: `services/backend/billing/`

### Invoices

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/billing/invoices` | GET | List invoices |
| `/billing/invoices` | POST | Create invoice |
| `/billing/invoices/:id` | GET | Get invoice |
| `/billing/invoices/:id` | PUT | Update invoice |
| `/billing/invoices/:id/void` | POST | Void invoice |
| `/billing/invoices/:id/generate-pdf` | POST | Generate PDF |

### Payments

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/billing/payments` | GET | List payments |
| `/billing/payments` | POST | Process payment |
| `/billing/payments/:id/refund` | POST | Refund payment |

### Insurance Claims

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/billing/claims` | GET | List claims |
| `/billing/claims` | POST | Submit claim |
| `/billing/claims/:id` | GET | Get claim |
| `/billing/claims/:id/status` | PATCH | Update claim status |

### Create Invoice

```bash
POST /billing/invoices
Content-Type: application/json

{
  "patient_id": "uuid",
  "invoice_date": "2026-04-10",
  "due_date": "2026-04-24",
  "items": [
    {
      "description": "Consultation",
      "quantity": 1,
      "unit_price": 50000,
      "tax_rate": 0.18
    }
  ],
  "notes": "Payable within 14 days"
}
```

**Amounts**: All monetary values in **paisa** (1 INR = 100 paisa) to avoid floating-point errors.

---

## Inventory Service

**Source**: `services/backend/inventory/`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/inventory` | GET | List inventory items |
| `/inventory` | POST | Create inventory item |
| `/inventory/:id` | GET | Get item |
| `/inventory/:id` | PUT | Update item |
| `/inventory/:id/adjust` | POST | Adjust stock quantity |
| `/inventory/low-stock` | GET | Get low stock alerts |
| `/inventory/categories` | GET | List categories |

### Adjust Stock

```bash
POST /inventory/:id/adjust
Content-Type: application/json

{
  "new_quantity": 50,
  "reason": "physical_count",
  "notes": "Annual inventory count"
}
```

**Reason Values**: `physical_count`, `damaged`, `expired`, `returned`, `received`, `transfer`

---

## Reports Service

**Source**: `services/backend/reports/`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/reports` | GET | List available reports |
| `/reports/generate` | POST | Generate on-demand report |
| `/reports/scheduled` | GET | List scheduled reports |
| `/reports/scheduled` | POST | Create scheduled report |
| `/reports/history` | GET | Get report history |

### Generate Report

```bash
POST /reports/generate
Content-Type: application/json

{
  "report_type": "patient_summary",
  "format": "pdf",
  "parameters": {
    "start_date": "2026-04-01",
    "end_date": "2026-04-30"
  }
}
```

**Report Types**:
- `patient_summary` - Patient demographics and visits
- `appointment_analytics` - Booking patterns and no-shows
- `billing_summary` - Revenue and outstanding payments
- `inventory_status` - Current stock levels

---

## AI/Agent Service

**Source**: `services/backend/agent/`

### Query Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai/query` | POST | Synchronous AI query |
| `/api/ai/query/stream` | POST | Streaming AI response (SSE) |
| `/api/ai/tools` | GET | List available tools |
| `/api/ai/tools/categories` | GET | List tool categories |

### Agent-Specific Endpoints

| Agent | Endpoint | Access |
|-------|----------|--------|
| **Triage** | `/api/ai/triage/assess` | All roles |
| **Booking** | `/api/ai/booking/*` | All roles |
| **Clinical** | `/api/ai/clinical/*` | Patient (read), Staff (full) |
| **Billing** | `/api/ai/billing/*` | Patient/Staff (read), Admin (full) |
| **Compliance** | `/api/ai/compliance/*` | Provider (read), Admin (full) |

### Voice Gateway

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai/voice/token` | POST | Get LiveKit access token |
| `/api/ai/voice/session` | POST | Create voice session |
| `/api/ai/voice/stream` | GET | Deprecated (returns 410 Gone) |

### Deep Work Jobs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai/deep-work` | POST | Create deep-work job |
| `/api/ai/jobs` | GET | List jobs |
| `/api/ai/jobs/:id` | GET | Get job status |
| `/api/ai/jobs/:id/steps` | GET | Get job steps |

### AI Query Example

```bash
POST /api/ai/query
Content-Type: application/json

{
  "agent_type": "booking",
  "query": "Find available slots for Dr. Sharma tomorrow",
  "context": {
    "patient_id": "uuid",
    "department": "cardiology"
  }
}
```

---

## ABDM Service

**Source**: `services/backend/abdm/`

Ayushman Bharat Digital Mission integration for health ID management.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/abdm/health-id/search` | POST | Search ABHA address |
| `/abdm/health-id/create` | POST | Create ABHA ID |
| `/abdm/link/patient` | POST | Link patient to ABHA |
| `/abdm/consent/request` | POST | Request health data consent |
| `/abdm/callback` | POST | ABDM callback handler |

---

## Jobs Service

**Source**: `services/backend/jobs/`

Background job management and worker coordination.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/jobs` | GET | List jobs |
| `/jobs` | POST | Create job |
| `/jobs/:id` | GET | Get job status |
| `/jobs/:id/cancel` | POST | Cancel job |
| `/jobs/worker/health` | GET | Worker health check |

---

## Request/Response Patterns

### Standard Response Format

**Success**:
```json
{
  "id": "uuid",
  "tenant_id": "uuid",
  "created_at": "2026-04-10T08:30:00Z",
  ...
}
```

**List Response**:
```json
{
  "data": [...],
  "total": 150,
  "page": 1,
  "limit": 20,
  "total_pages": 8
}
```

**Error**:
```json
{
  "code": "invalid_argument",
  "message": "Validation failed",
  "details": {
    "field": "phone",
    "error": "phone number is required"
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `invalid_argument` | 400 | Validation failed |
| `unauthenticated` | 401 | Missing/invalid token |
| `permission_denied` | 403 | Insufficient permissions |
| `not_found` | 404 | Resource not found |
| `already_exists` | 409 | Conflict (duplicate) |
| `failed_precondition` | 412 | Invalid state transition |
| `internal` | 500 | Server error |

### Pagination Pattern

```bash
GET /patients?limit=20&offset=40  # Page 3
```

**Cursor-based (for large datasets)**:
```bash
GET /appointments?limit=50&cursor=eyJpZCI6InV1aWQifQ
```

---

## Rate Limiting

API endpoints implement rate limiting:

| Tier | Requests/Window | Window |
|------|-----------------|--------|
| Standard | 100 | 60 seconds |
| Burst | 10 | 1 second |

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1712732400
```

---

## Testing the API

### Using curl

```bash
# Set your token
TOKEN="your-jwt-token"

# List patients
curl http://localhost:4000/patients \
  -H "Authorization: Bearer $TOKEN"

# Create patient
curl -X POST http://localhost:4000/patients \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "Patient",
    "phone": "+919999999999",
    "gender": "male"
  }'
```

### Using Encore CLI

```bash
cd services/backend

# List all endpoints
encore endpoints

# Make a test request
encore request GET /patients

# With body
encore request POST /patients -d '{
  "first_name": "Test",
  "last_name": "Patient",
  "phone": "+919999999999",
  "gender": "male"
}'
```

---

## Encore.go Service Structure

```
services/backend/
├── agent/              # AI service
│   ├── api.go          # API endpoints
│   ├── service.go      # Business logic
│   ├── repository.go   # Database access
│   └── migrations/     # Database migrations
├── auth/
│   ├── api.go
│   ├── service.go
│   └── verifier.go     # JWT verification
├── patients/
├── appointments/
├── billing/
└── ...
```

---

## Database Migrations

Each service manages its own migrations:

```sql
-- appointments/migrations/001_appointments_tables.up.sql
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patients(id),
  provider_id UUID NOT NULL REFERENCES staff(id),
  scheduled_at TIMESTAMPTZ NOT NULL,
  status appointment_status NOT NULL DEFAULT 'scheduled',
  tenant_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

**Last Updated**: 2026-04-09  
**Verified Against**: services/backend/*/service.go, services/backend/*/api.go
