# External Integrations

**Analysis Date:** 2026-02-28

## APIs & External Services

**Email Delivery:**
- Resend - Email service for appointment reminders
  - SDK/Client: REST API via `fetch`
  - Auth: `RESEND_API_KEY` environment variable
  - Implementation: `apps/web/src/jobs/appointment-reminders.ts`
  - Usage: Sends HTML email reminders before appointments
  - Header: `Authorization: Bearer <RESEND_API_KEY>`

**SMS/WhatsApp Messaging:**
- WhatsApp Business API - Message delivery for appointment reminders
  - SDK/Client: REST API via `fetch` to `https://graph.instagram.com/v18.0/`
  - Auth: Bearer token in `Authorization` header (`WHATSAPP_TOKEN`)
  - Config: `WHATSAPP_PHONE_NUMBER_ID` for sender identification
  - Implementation: `apps/web/src/jobs/appointment-reminders.ts`
  - Usage: Sends WhatsApp messages to patients for appointment notifications
  - Payload: JSON with recipient phone and message template

**ABDM (Ayushman Bharat Digital Mission):**
- India health data exchange compliance
  - Implementation: `apps/web/src/lib/abdm/adapter.ts`
  - Features: Health records discovery, consent management, audit logging
  - API endpoints:
    - `POST /api/v1/abdm/consent/request` - Initiate consent
    - `GET /api/v1/abdm/consent/[id]` - Fetch consent details
    - `POST /api/v1/abdm/consent/[id]/revoke` - Revoke consent
    - `POST /api/v1/abdm/health-records/discover` - Discover available records
    - `POST /api/v1/abdm/health-records/fetch` - Fetch health records
    - `GET /api/v1/abdm/audit/log` - Compliance audit logs

## Data Storage

**Databases:**
- Supabase/PostgreSQL 15+ - Primary relational database
  - Connection: `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Server access: `SUPABASE_SERVICE_ROLE_KEY`
  - Client libraries:
    - Web: `@supabase/ssr@0.8.0` (server-side rendering)
    - Web: `@supabase/supabase-js@2.97.0` (client-side)
    - Mobile: `@supabase/supabase-js@2.97.0`
  - ORM: Direct SQL via Supabase client (PostgREST API)
  - Tables: patients, appointments, invoices, users, push_tokens, audit_logs, consent_records, wards, inventory, reports, etc.
  - Functions: Database functions for booking system, cleanup, appointment validation
  - Policies: Row-level security (RLS) with tenant isolation
  - Service: Hosted on Supabase infrastructure

**File Storage:**
- Supabase Storage - Object storage for patient documents and uploads
  - Implementation: Referenced in mobile sync and upload routes
  - Routes: `POST /api/v1/mobile/upload`, `GET /api/v1/mobile/upload/[id]/status`
  - Chunked uploads supported via `apps/web/src/lib/mobile/upload/chunked-upload.ts`

**Caching:**
- Upstash Redis - Distributed cache for rate limiting
  - Connection: `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
  - Implementation: `apps/web/src/lib/mobile/rate-limit.ts`
  - Usage: Rate limiting for mobile API endpoints
  - Protocol: REST API (not native Redis protocol)
  - Fallback: In-memory rate limiting when Redis unavailable

**Message Queue:**
- Job triggering via Supabase Functions/external webhook system
  - Implementation: `apps/web/src/lib/jobs/trigger.ts`
  - Jobs: appointment-reminders, pdf-generator
  - Payload: Sanitized with sensitive data redaction
  - Webhooks: `JOB_FAILURE_WEBHOOK_URL` environment variable for failure notifications
  - Retry logic: Configurable max attempts, exponential backoff (default 3 retries, 1.5s initial delay, 2x multiplier)

## Authentication & Identity

**Auth Provider:**
- Supabase Auth (built-in) - Email/password based
  - Implementation: `apps/web/src/lib/auth/`
  - Features: Session management, JWT token handling, token refresh
  - Token management: `apps/web/src/lib/auth/token-manager.ts`
  - JWT utilities: `apps/web/src/lib/auth/jwt.ts`
  - Server-side: Server client creation in `apps/web/src/lib/supabase/server.ts`
  - Client-side: Browser client in `apps/web/src/lib/supabase/client.ts`
  - Session context: React Context via `SessionProvider`
  - Mobile secure storage: Expo Secure Store for tokens

**Authorization:**
- Role-based access control (RBAC)
  - Implementation: `apps/web/src/lib/auth/` with JWT claim inspection
  - Tenant isolation: Multi-tenant support with tenant ID in JWT
  - API headers: `X-Tenant-ID`, `X-User-ID`, `X-Correlation-ID`
  - Server-side validation: `apps/web/src/lib/auth/require-tenant-access.ts`

**Biometric Auth (Mobile):**
- Expo Local Authentication - Fingerprint/Face ID support
  - Package: `expo-local-authentication@~16.0.0`
  - Platform: iOS (Face ID), Android (Fingerprint)

## Monitoring & Observability

**Error Tracking:**
- Sentry - Application error tracking and performance monitoring
  - SDK: `@sentry/nextjs@10.39.0`
  - Config: `apps/web/next.config.ts` (conditional with `withSentryConfig`)
  - Activation: Requires `SENTRY_DSN` environment variable
  - Behavior: Graceful degradation if Sentry unavailable
  - Implementation:
    - Job error capture: `apps/web/src/lib/jobs/trigger.ts`
    - API telemetry: `apps/web/src/lib/observability/api-telemetry.ts`
  - Tags: component, route, method, duration metrics

**Logging:**
- Console logging with structured data
  - Info logs: API request/response metrics
  - Error logs: Job failures, auth issues, validation errors
  - Implementation: `apps/web/src/lib/observability/api-telemetry.ts`
  - Audit logging: Compliance audit logs in `apps/web/src/lib/compliance/audit/audit-logger.ts`

**Observability:**
- Correlation IDs: Trace requests across system boundaries
- Request tracking: API telemetry with route, method, duration, success status
- Database observability: Via Supabase dashboard metrics

## CI/CD & Deployment

**Hosting:**
- Vercel or similar Next.js-compatible platform (web app)
- Supabase (database and auth)
- Expo (mobile app distribution)

**CI Pipeline:**
- None explicitly configured (repository uses ESLint and TypeScript compilation)
- Test command: `vitest` for unit/integration tests
- Build preflight: `scripts/preflight-web-runtime.mjs` with mode=verify|deploy

**Build Process:**
- Root-level: `bun run build` - Builds all workspace packages
- Web-specific: `bun run build:web` - Builds Next.js app
- Deploy: `bun run build:web:deploy` - Runs preflight checks then builds
- Type checking: `bun run typecheck` - Runs TypeScript compiler across workspace

## Environment Configuration

**Required env vars (Production):**
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project endpoint
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public authentication key
- `SUPABASE_SERVICE_ROLE_KEY` - Server-side database access
- `UPSTASH_REDIS_REST_URL` - Redis endpoint
- `UPSTASH_REDIS_REST_TOKEN` - Redis auth token

**Optional but recommended:**
- `SENTRY_DSN` - Error tracking (gracefully disabled if missing)
- `RESEND_API_KEY` - Email delivery (required for email reminders)
- `RESEND_FROM_EMAIL` - Sender email address
- `WHATSAPP_TOKEN` - WhatsApp messaging (required for SMS reminders)
- `WHATSAPP_PHONE_NUMBER_ID` - WhatsApp sender ID
- `JOB_FAILURE_WEBHOOK_URL` - Failure notifications

**Development:**
- `.env.local` file for local development
- Build-time fallback: Supabase local emulator for tests (http://127.0.0.1:54321)

**Secrets location:**
- Environment variables in `.env`, `.env.local`, `.env.production`
- Supabase service role key stored in `.env` / deployment platform secrets
- Mobile app secrets: Supabase keys exposed as `EXPO_PUBLIC_*` (cannot be hidden in Expo apps)
- Never committed to git (listed in `.gitignore`)

## Webhooks & Callbacks

**Incoming Webhooks:**
- Job failure notifications: `JOB_FAILURE_WEBHOOK_URL` environment variable
- Supabase realtime: Available for reactive updates (not actively configured)

**Outgoing Webhooks:**
- Appointment reminder job: External endpoint triggered for reminder distribution
- Failure reporting: POST to `JOB_FAILURE_WEBHOOK_URL` with sanitized error data

**Authentication Callbacks:**
- Supabase callback: `POST /auth/callback` for OAuth/session establishment
- Implementation: `apps/web/src/app/auth/callback/route.ts`

## Data Synchronization

**Mobile Sync:**
- Delta sync for efficient data transfer: `apps/web/src/lib/mobile/sync/delta-sync.ts`
- API endpoint: `POST /api/v1/mobile/sync`
- Payload: Compact delta changes with timestamps
- Storage: Local AsyncStorage on device, Supabase for server

**Push Notifications:**
- Push token registration: `POST /api/v1/mobile/push/register`
- Push token removal: `POST /api/v1/mobile/push/unregister`
- Implementation: `apps/web/src/lib/notifications/push.ts`
- Storage: Supabase `push_tokens` table with platform-specific tracking (iOS, Android, Web)
- Expo Notifications: Native implementation with `expo-notifications`

---

*Integration audit: 2026-02-28*
