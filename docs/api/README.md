# Backend API

Go + Encore.go backend services for Khanect OMNI.

## Overview

The backend is organized as microservices using Encore.go framework. Each service has its own database schema and API surface.

| Service | Description | API Prefix |
|---------|-------------|------------|
| **agent** | AI agents, voice, triage, booking | `/api/ai/*` |
| **auth** | JWT authentication | `/auth/*` |
| **patients** | Patient management | `/patients/*` |
| **appointments** | Scheduling, availability | `/appointments/*` |
| **billing** | Invoices, payments | `/billing/*` |
| **abdm** | ABDM integration | `/abdm/*` |
| **inventory** | Hospital inventory | `/inventory/*` |
| **reports** | Analytics & reporting | `/reports/*` |
| **tenant** | Multi-tenant management | `/tenants/*` |
| **rbac** | Role-based access control | `/rbac/*` |
| **jobs** | Background jobs | `/jobs/*` |

## Authentication

All APIs require JWT authentication via `Authorization: Bearer <token>` header.

### Token Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/verify` | POST | Verify JWT token validity |
| `/auth/introspect` | POST | RFC 7662 token introspection |
| `/auth/refresh` | POST | Refresh access token |
| `/auth/me` | GET | Get current user info |

## AI/Agent API

### Query Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai/query` | POST | Synchronous AI query |
| `/api/ai/query/stream` | POST | Streaming AI response (SSE) |
| `/api/ai/tools` | GET | List available agent tools |

### Agent Types

| Agent | Endpoint | Access |
|-------|----------|--------|
| Triage | `/api/ai/triage/assess` | All roles |
| Booking | `/api/ai/booking/*` | All roles |
| Clinical | `/api/ai/clinical/*` | Patient (read), Staff (full) |
| Billing | `/api/ai/billing/*` | Patient/Staff (read), Admin (full) |
| Compliance | `/api/ai/compliance/*` | Provider (read), Admin (full) |

### Voice Gateway

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai/voice/token` | POST | Get LiveKit access token |
| `/api/ai/voice/session` | POST | Create voice session |

## Patient API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/patients` | GET | List patients (with filters) |
| `/patients` | POST | Create new patient |
| `/patients/:id` | GET | Get patient by ID |
| `/patients/:id` | PUT | Update patient |
| `/patients/:id/consents` | GET | Get patient consents |

## Appointment API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/appointments` | GET | List appointments |
| `/appointments` | POST | Create appointment |
| `/appointments/:id` | GET | Get appointment |
| `/appointments/:id` | PATCH | Update appointment |
| `/appointments/:id/cancel` | POST | Cancel appointment |
| `/appointments/:id/check-in` | POST | Check in patient |
| `/availability/providers/:id` | GET | Get provider availability |

## Billing API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/billing/invoices` | GET | List invoices |
| `/billing/invoices` | POST | Create invoice |
| `/billing/invoices/:id` | GET | Get invoice |
| `/billing/payments` | POST | Process payment |
| `/billing/claims` | GET | List insurance claims |

## ABDM Integration

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/abdm/health-id/search` | POST | Search ABHA address |
| `/abdm/health-id/create` | POST | Create ABHA ID |
| `/abdm/link/patient` | POST | Link patient to ABHA |
| `/abdm/consent/request` | POST | Request health data consent |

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

## Testing

Run backend tests:

```bash
cd services/backend
go test ./...
```

## Local Development

Start Encore development server:

```bash
cd services/backend
encore run
```

The API will be available at `http://localhost:9400`.
