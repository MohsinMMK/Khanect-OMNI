# External Integrations

**Analysis Date:** 2026-02-28

## APIs & External Services

**Email Delivery:**
- **Resend** - Transactional email service
  - SDK: REST API via `fetch`
  - Auth: `Authorization: Bearer <RESEND_API_KEY>`
  - Implementation: `apps/web/src/jobs/appointment-reminders.ts`
  - Endpoint: `https://api.resend.com/emails`
  - Usage: Appointment reminder emails
  - Config: `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (default: `notifications@khanect.health`)

**SMS/WhatsApp Messaging:**
- **WhatsApp Business API** - Messaging for appointment reminders
  - SDK: REST API via `fetch`
  - Auth: `Authorization: Bearer <WHATSAPP_TOKEN>`
  - Implementation: `apps/web/src/jobs/appointment-reminders.ts`
  - Endpoint: `https://graph.facebook.com/v22.0/{phoneNumberId}/messages`
  - Config: `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`
  - Payload: JSON with messaging_product, recipient_type, phone, message text

**AI/LLM Services:**
- **OpenAI** - AI model provider
  - SDK: `openai==1.52.0` (Python)
  - Auth: `OPENAI_API_KEY` environment variable
  - Model: Configurable (default: gpt-4o)
  - Implementation: `projects/feature-stack-migration/services/ai/`
  - Usage: AI agents, copilot features

- **Anthropic Claude** - Alternative AI provider
  - SDK: `anthropic==0.39.0` (Python)
  - Auth: `ANTHROPIC_API_KEY` environment variable
  - Model: Configurable (default: claude-3-5-sonnet-20241022)
  - Implementation: `projects/feature-stack-migration/services/ai/`
  - Usage: AI agent fallback

**ABDM (India Health Data Exchange):**
- India compliance for health records exchange
  - Implementation: `apps/web/src/lib/abdm/adapter.ts`
  - Backend: `services/backend/abdm/` (Go)
  - API endpoints:
    - `POST /api/v1/abdm/consent/request` - Initiate consent
    - `GET /api/v1/abdm/consent/[id]` - Fetch consent
    - `POST /api/v1/abdm/consent/[id]/revoke` - Revoke consent
    - `POST /api/v1/abdm/health-records/discover` - Discover records
    - `POST /api/v1/abdm/health-records/fetch` - Fetch records
    - `GET /api/v1/abdm/audit/log` - Audit logs

## Data Storage

**Databases:**
- **Supabase/PostgreSQL 15+** - Primary relational database
  - Connection: `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Server access: `SUPABASE_SERVICE_ROLE_KEY`
  - Web client: `@supabase/supabase-js@2.97.0` + `@supabase/ssr@0.8.0`
  - Mobile client: `@supabase/supabase-js@2.97.0`
  - Backend: Direct connection via PostgreSQL driver (`github.com/jackc/pgx/v5`)
  - Access pattern: PostgREST API (web/mobile), SQL queries (backend)
  - Tables: patients, appointments, invoices, users, push_tokens, audit_logs, consent_records, wards, inventory, reports, bookings, booking_intents
  - Features: Row-level security (RLS), tenant isolation, real-time subscriptions
  - Migrations: `supabase/migrations/` with booking system, RBAC, audit logs, consent management
  - Functions: Database functions for appointments, booking validation, cleanup

**File Storage:**
- **Supabase Storage** - Object storage for documents
  - Implementation: Mobile sync and upload routes
  - Endpoints: `POST /api/v1/mobile/upload`, `GET /api/v1/mobile/upload/[id]/status`
  - Feature: Chunked uploads via `apps/web/src/lib/mobile/upload/chunked-upload.ts`

**Caching:**
- **Upstash Redis** - Serverless Redis for rate limiting
  - Connection: `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
  - Protocol: REST API (not native Redis)
  - Usage: Rate limiting for mobile APIs
  - Fallback: In-memory rate limiting when unavailable

**Message Queue/Jobs:**
- **Custom Job System** - Event-driven job execution
  - Implementation: `apps/web/src/lib/jobs/trigger.ts`
  - Mechanism: HTTP webhook-based or internal queue
  - Jobs: appointment-reminders, pdf-generator, appointment-reminder-dispatch
  - Payload: Sanitized with sensitive data redaction (MASKED_KEYS: email, phone, aadhaar, abha, diagnosis, etc.)
  - Webhook: `JOB_FAILURE_WEBHOOK_URL` for failure notifications
  - Retry: Configurable (default 3 retries, 1.5s backoff, 2x multiplier, max 30s backoff)
  - Timeout: Default 45s per execution

## Authentication & Identity

**Auth Provider:**
- **Supabase Auth** - Email/password based authentication
  - Implementation: `apps/web/src/lib/auth/`
  - Features: Session management, JWT tokens, token refresh, multi-tenant support
  - Token manager: `apps/web/src/lib/auth/token-manager.ts`
  - JWT utilities: `apps/web/src/lib/auth/jwt.ts`
  - Server setup: `apps/web/src/lib/supabase/server.ts`
  - Client setup: `apps/web/src/lib/supabase/client.ts`
  - React context: SessionProvider for session state
  - Mobile storage: Expo Secure Store for tokens
  - Session refresh: Automatic with exponential backoff

**Authorization:**
- **Role-Based Access Control (RBAC)**
  - Implementation: `apps/web/src/lib/auth/` with JWT claim inspection
  - Backend: `services/backend/rbac/` (Go)
  - Multi-tenant: Tenant ID in JWT claims (x-tenant-id)
  - Request headers: `X-Tenant-ID`, `X-User-ID`, `X-Correlation-ID`
  - Server validation: `apps/web/src/lib/auth/require-tenant-access.ts`
  - RLS policies: Database-level row security in Supabase

**Biometric Authentication (Mobile):**
- **Expo Local Authentication** - Native biometric support
  - Package: `expo-local-authentication@~16.0.0`
  - Platform: iOS (Face ID), Android (Fingerprint)
  - Implementation: Mobile patient app

**Backend Authentication:**
- **JWT Validation** - Go backend
  - Package: `github.com/golang-jwt/jwt/v5`
  - Middleware: `services/backend/auth/middleware.go`
  - Token validation: `services/backend/auth/security.go`
  - Implementation: `services/backend/auth/api.go`

## Monitoring & Observability

**Error Tracking:**
- **Sentry** - Application error tracking
  - SDK: `@sentry/nextjs@10.39.0`
  - Config: `apps/web/next.config.ts` (conditional on `SENTRY_DSN`)
  - Behavior: Graceful degradation if unavailable
  - Captured:
    - Job errors: `apps/web/src/lib/jobs/trigger.ts`
    - API errors: `apps/web/src/lib/observability/api-telemetry.ts`
  - Tags: component, route, method, duration metrics

**Logging:**
- **Console Logging** - Structured output
  - Implementation: `apps/web/src/lib/observability/api-telemetry.ts`
  - Levels: Info (metrics), Error (failures)
  - Data: API route, method, duration, success status

- **Structured Logging (Python)** - FastAPI AI service
  - Package: `structlog==24.4.0`
  - Config: JSON or text format with context

- **Audit Logging** - Compliance tracking
  - Implementation: `apps/web/src/lib/compliance/audit/audit-logger.ts`
  - Storage: Database audit_logs table
  - Supabase: `supabase/migrations/006_audit_logs.sql`

**Observability Features:**
- Correlation IDs: Cross-boundary request tracing
- Request tracking: API route, method, duration, status
- Database metrics: Via Supabase dashboard

## CI/CD & Deployment

**Hosting Platforms:**
- **Web:** Vercel or similar Next.js-compatible platform
- **Database:** Supabase (managed PostgreSQL)
- **Mobile:** Expo (iOS/Android distribution)
- **Kubernetes:** DigitalOcean Kubernetes Service (DOKS)

**Infrastructure (Terraform):**
- Location: `projects/feature-stack-migration/evidence/phase-06/`
- Provider: DigitalOcean (version 2.34.0+)
- Kubernetes provider: hashicorp/kubernetes 2.24.0+
- Configuration: `EVID-P06-terraform-doks-20260227.tf` and related files
- Features:
  - DOKS cluster (version 1.29.1-do.0)
  - Multiple node pools (system, app, data)
  - Kubernetes namespaces (ingress-nginx, cert-manager, monitoring, khanect)
  - RBAC (CI/CD service account)
  - High availability (production only)
  - Auto-upgrade with maintenance window
  - Surge upgrades enabled

**CI Pipeline:**
- Test runner: `vitest` for unit/integration tests
- Type checking: `bun run typecheck` across workspace
- Linting: ESLint 9
- Build preflight: `scripts/preflight-web-runtime.mjs` (verify/deploy modes)
- Build command: `bun run build:web:deploy`

**Kubernetes Configuration:**
- Networking: `EVID-P06-k8s-network-policies-20260227.yaml`
- RBAC: `EVID-P06-k8s-rbac-baseline-20260227.yaml`
- Resource Quotas: `EVID-P06-k8s-resource-quotas-20260227.yaml`
- Pod Security: `EVID-P06-security-pod-security-20260227.yaml`
- Service Accounts: `EVID-P06-security-service-accounts-20260227.yaml`
- Health Checks: `EVID-P06-sre-health-checks-20260227.yaml`
- Monitoring Hooks: `EVID-P06-sre-monitoring-hooks-20260227.yaml`

**Container Registry:**
- Implied Docker-based deployment
- CI/CD integration with GitHub Actions

## Environment Configuration

**Critical Environment Variables:**
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase endpoint
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public auth key
- `SUPABASE_SERVICE_ROLE_KEY` - Server database access
- `UPSTASH_REDIS_REST_URL` - Redis endpoint
- `UPSTASH_REDIS_REST_TOKEN` - Redis auth token

**Optional Integrations:**
- `SENTRY_DSN` - Error tracking (graceful if missing)
- `RESEND_API_KEY` - Email service (required for reminders)
- `RESEND_FROM_EMAIL` - Sender email
- `WHATSAPP_TOKEN` - WhatsApp API (required for SMS)
- `WHATSAPP_PHONE_NUMBER_ID` - WhatsApp sender ID
- `JOB_FAILURE_WEBHOOK_URL` - Failure notifications

**Mobile Specific:**
- `EXPO_PUBLIC_SUPABASE_URL` - Supabase endpoint
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` - Public auth key
- `EXPO_PUBLIC_API_URL` - Mobile API endpoint (default: http://localhost:3000/api/v1/mobile)

**Python AI Service:**
- `JWT_SECRET` - Supabase JWT secret (required)
- `JWT_ALGORITHM` - Algorithm (HS256)
- `JWT_AUDIENCE` - Audience (authenticated)
- `JWT_ISSUER` - Issuer (https://supabase.khanect.in/auth/v1)
- `OPENAI_API_KEY` - OpenAI key (required)
- `OPENAI_MODEL` - Model name (gpt-4o)
- `ANTHROPIC_API_KEY` - Claude key (optional)
- `MAX_TOKENS_PER_REQUEST` - Safety limit (4000)
- `PII_REDACTION_ENABLED` - PII masking (true)
- `RATE_LIMIT_REQUESTS` - Requests per window (100)
- `RATE_LIMIT_WINDOW` - Window in seconds (60)
- `LOG_LEVEL` - Logging (INFO)

**Secrets Management:**
- Environment files: `.env`, `.env.local`, `.env.production`
- Deployment platform secrets (Vercel, DigitalOcean)
- Never committed to git (`.gitignore`)
- Mobile apps: `EXPO_PUBLIC_*` prefix (cannot be hidden in Expo)

## Webhooks & Callbacks

**Incoming:**
- **Job Failure Notifications:** `POST` to `JOB_FAILURE_WEBHOOK_URL`
  - Payload: Sanitized error data with job name, message, attempts, tenant ID
- **Supabase Callbacks:** `POST /auth/callback`
  - Implementation: `apps/web/src/app/auth/callback/route.ts`
  - Usage: OAuth session establishment

**Outgoing:**
- **Appointment Reminders:** Trigger external job distribution
- **Job System:** POST failure alerts to configured webhook

## Data Synchronization

**Mobile Sync:**
- **Delta Sync** - Efficient mobile data transfer
  - Implementation: `apps/web/src/lib/mobile/sync/delta-sync.ts`
  - Endpoint: `POST /api/v1/mobile/sync`
  - Storage: AsyncStorage (device) ↔ Supabase (server)
  - Payload: Compact deltas with timestamps

**Push Notifications:**
- **Expo Notifications** - Native push delivery
  - Package: `expo-notifications@~0.30.0`
  - Registration: `POST /api/v1/mobile/push/register`
  - Unregistration: `POST /api/v1/mobile/push/unregister`
  - Implementation: `apps/web/src/lib/notifications/push.ts`
  - Storage: Supabase `push_tokens` table with platform tracking (iOS, Android, Web)

**Real-Time Updates:**
- **Supabase Realtime** - Available but not actively configured
  - Can be enabled for reactive UI updates

## Backend Services

**Go Microservices Architecture:**
- Framework: Encore.dev (v1.46.2)
- Project config: `services/backend/encore.app`
- Services:
  - `auth/` - Authentication and JWT validation
  - `appointments/` - Appointment scheduling and management
  - `patients/` - Patient data and profiles
  - `billing/` - Invoice and billing operations
  - `abdm/` - ABDM health record compliance
  - `inventory/` - Inventory management
  - `reports/` - Analytics and reporting
  - `rbac/` - Role-based access control
  - `tenant/` - Multi-tenancy support
  - `observability/` - Logging and monitoring
  - `fhir/` - FHIR standard support
  - `security/` - Security policies and validation
- Database: PostgreSQL via `github.com/jackc/pgx/v5`
- Protocol: HTTP via Encore auto-generated APIs
- Error handling: Encore error handling with context
- Logging: Encore logging with request context

**Python AI Service:**
- Framework: FastAPI 0.115.0
- Server: Uvicorn 0.32.0 (ASGI)
- Location: `projects/feature-stack-migration/services/ai/`
- Auth: JWT validation from Supabase
- AI Providers: OpenAI, Anthropic (fallback)
- Features: Token safety limits, PII redaction, rate limiting, structured logging
- Configuration: Environment-based with Pydantic settings

---

*Integration audit: 2026-02-28*
