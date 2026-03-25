# External Integrations

**Analysis Date:** 2026-03-25

## Authentication & Authorization

### Supabase Auth (GoTrue)

**Purpose:** User authentication for web and mobile apps
- K8s deployment: `infra/k8s/supabase/gotrue.yaml` (self-hosted on DOKS)
- Web client: `apps/web/src/lib/supabase/client.ts` (browser), `apps/web/src/lib/supabase/server.ts` (server)
- Service role client: `apps/web/src/lib/supabase/service-role.ts` (elevated access)
- Browser auth recovery: `apps/web/src/lib/supabase/browser-auth-recovery.ts`
- SDK: `@supabase/supabase-js` v2.99.0, `@supabase/ssr` v0.9.0

**Auth Flow:**
1. Edge middleware validates JWT from Supabase
2. tRPC context extracts `userId`, `tenantId`, `role`, `patientId`, `isSuperAdmin`
3. `roleProcedure` enforces role requirements
4. `authorizeAccess()` checks OpenFGA (if configured)

**Super Admin Detection:**
- JWT `app_metadata.is_super_admin` flag
- Middleware redirects super admins to `/platform` on login

**Required Env Vars:**
- `NEXT_PUBLIC_SUPABASE_URL` - Public Supabase URL (safe for frontend)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public anon key (RLS enforces security)
- `SUPABASE_SERVICE_ROLE_KEY` - Server-side only, full database access

### OpenFGA

**Purpose:** Fine-grained authorization (relationship-based access control)
- Implementation: `apps/web/src/lib/auth/openfga.ts`
- Observability: `apps/web/src/lib/auth/openfga-observability.ts`
- Model: `config/openfga/authorization-model.fga`
- Lifecycle: `config/openfga/lifecycle.json`
- Role capabilities: `apps/web/src/lib/auth/role-capabilities.ts`

**Enforcement Modes:** `OPENFGA_ENFORCEMENT_MODE` env var
- `disabled` - No checks, allow all (current production state)
- `shadow` - Log denials but allow (monitoring mode, default)
- `enforce` - Strict authorization

**Actions Supported:**
- `patient.read`, `patient.register`, `patient.edit_profile`, `patient.edit_clinical`
- `appointment.book`, `appointment.update`
- `report.upload`, `scan.lookup`

**Current Status:** Server deployed to DOKS `auth` namespace but not fully configured. Falls back to allow-all. See `CONCERNS.md` for rollout plan.

**Required Env Vars:**
- `OPENFGA_API_URL` - Server endpoint
- `OPENFGA_STORE_ID` - Store identifier
- `OPENFGA_AUTHORIZATION_MODEL_ID` - Model version
- `OPENFGA_API_TOKEN` - API authentication
- `OPENFGA_REQUEST_TIMEOUT_MS` - Request timeout (default: 2500ms)

## Healthcare Standards

### ABDM (Ayushman Bharat Digital Mission)

**Purpose:** Health data exchange via ABHA IDs, consent management, FHIR R4 compliance

**Backend Service:** `services/backend/abdm/`
- Client: `services/backend/abdm/client.go` - HTTP client for ABDM Gateway API
- Service: `services/backend/abdm/service.go` - Business logic
- Linking: `services/backend/abdm/linking.go` - ABHA ID linking
- Security: `services/backend/abdm/security.go` - HMAC-SHA256 callback verification
- FHIR documents: `services/backend/abdm/fhir_document.go`
- Read model: `services/backend/abdm/read_model.go`
- Logging: `services/backend/abdm/logging.go` - Structured audit logging
- Repository: `services/backend/abdm/repository.go` - Database operations
- Tests: `services/backend/abdm/service_test.go`, `exchange_test.go`, `callback_integration_test.go`

**Web Adapter:** `apps/web/src/lib/abdm/`
- Adapter: `apps/web/src/lib/abdm/adapter.ts` - HIU/HIP functionality with consent verification
- FHIR mapper: `apps/web/src/lib/abdm/fhir-mapper.ts` - Maps internal data to FHIR R4 resources
- FHIR mapper tests: `apps/web/src/lib/abdm/fhir-mapper.test.ts`

**FHIR R4 Resources Generated:**
- Patient, Encounter, Consent, Condition, Observation, DocumentReference

**tRPC Router:** `apps/web/src/server/trpc/routers/abdm.ts`

**Required Env Vars:**
- `ABDM_CLIENT_ID` - ABDM sandbox/production client ID
- `ABDM_CLIENT_SECRET` - ABDM client secret
- `ABDM_CALLBACK_KEY` - HMAC key for callback verification

**Current Status:** Sandbox integration complete. Callback verification pending smoke test with real ABDM sandbox credentials.

### FHIR R4

**Purpose:** Healthcare data interoperability standard

**Implementation:** Integrated within ABDM module
- FHIR resource mapping: `apps/web/src/lib/abdm/fhir-mapper.ts`
- FHIR document generation: `services/backend/abdm/fhir_document.go`
- Resources: Patient, Encounter, Consent, Condition, Observation, DocumentReference
- Used for: Health record discovery, consent-gated data exchange

## AI & LLM Providers

### Anthropic (Claude)

**Purpose:** Primary AI model provider for agent service
- SDK: `github.com/anthropics/anthropic-sdk-go` v1.19.0 (indirect via Genkit)
- Genkit plugin: `github.com/firebase/genkit/go/plugins/anthropic`
- Default model: `claude-3-7-sonnet-20250219`
- Configuration: `services/backend/agent/genkit.go`

**Required Env Vars:**
- `ANTHROPIC_API_KEY` - API key
- `ANTHROPIC_BASE_URL` - Base URL (default: `https://api.anthropic.com`)

### Google AI (Gemini)

**Purpose:** Secondary AI model provider for agent service
- SDK: `google.golang.org/genai` v1.41.0 (indirect via Genkit)
- Genkit plugin: `github.com/firebase/genkit/go/plugins/googlegenai`
- Default model: `gemini-2.5-flash`
- Configuration: `services/backend/agent/genkit.go`

**Required Env Vars:**
- `GOOGLE_AI_API_KEY` - Google AI Studio API key

### Sarvam AI

**Purpose:** Indian language speech-to-text and text-to-speech

**STT Client:** `services/backend/agent/stt_client.go`
- Model: saaras:v3
- Languages: en-IN, hi-IN, te-IN, ta-IN, kn-IN, ur-IN
- Modes: transcribe, translate, verbatim, translit, codemix
- Protected by circuit breaker (gobreaker)

**TTS Client:** `services/backend/agent/tts_client.go`
- Model: bulbul:v3
- Speaker styles: default, friendly, professional
- Pace options: slow, medium, fast
- Protected by circuit breaker (gobreaker)

**Required Env Vars:**
- `SARVAM_STT_API_KEY` - STT API key
- `SARVAM_TTS_API_KEY` - TTS API key
- Plus optional tuning vars (model, language, sample rate, confidence threshold, etc.)

## Communication

### LiveKit (Voice/Video)

**Purpose:** Real-time voice gateway for AI agent conversations

**Backend:**
- Config: `services/backend/agent/livekit_config.go`
- Token generation: `services/backend/agent/livekit_token.go`
- Agent: `services/backend/agent/livekit_agent.go`
- Voice gateway: `services/backend/agent/voice_gateway.go`
- Voice pipeline: `services/backend/agent/genkit_voice_pipeline.go`
- Audio publishing: `services/backend/agent/audio_publish.go` (CGO + stub variants)
- Voice session management: `services/backend/agent/voice_session.go`
- Metrics: LiveKitMetricsCollector interface (room joins, disconnects, reconnects, audio failures)
- Tests: `services/backend/agent/voice_gateway_test.go`, `voice_session_test.go`

**Mobile (Patient App):**
- `@livekit/react-native` v2.9.6 - React Native LiveKit SDK
- `@livekit/react-native-webrtc` v137.0.2 - WebRTC for React Native
- `livekit-client` v2.17.3 - LiveKit JS client

**API Endpoint:** `POST /api/ai/voice/token` - Generate LiveKit room tokens

**Required Env Vars:**
- `LIVEKIT_URL` - WebSocket URL (e.g., `wss://project.livekit.cloud`)
- `LIVEKIT_API_KEY` - API key
- `LIVEKIT_API_SECRET` - API secret

**Current Status:** Deployed to staging. Physical device testing pending (Expo Go unsupported for WebRTC).

### Push Notifications

**Purpose:** Mobile push notification delivery

**Implementation:** `apps/web/src/lib/notifications/push.ts`
- Token registration/unregistration via Supabase tables (`push_tokens`)
- Notification queuing via `push_notification_queue` table
- Multi-platform support: iOS, Android, Web
- Automatic token cleanup for invalid tokens
- Device deduplication via `device_info.device_id`

**Mobile:**
- Patient app: `expo-notifications` v55.0.11

### Email (Resend)

**Purpose:** Transactional email notifications

**Required Env Vars:**
- `RESEND_API_KEY` - Resend API key
- `RESEND_FROM_EMAIL` - Sender address (default: `notifications@khanect.health`)

### WhatsApp Business API

**Purpose:** Patient communication via WhatsApp

**Required Env Vars:**
- `WHATSAPP_TOKEN` - Meta WhatsApp Business API token
- `WHATSAPP_PHONE_NUMBER_ID` - WhatsApp phone number ID

### Slack Webhooks

**Purpose:** Job failure alerts for operations team

**Implementation:** `apps/web/src/lib/jobs/trigger.ts` (`sendWebhookAlert` function)
- Sends JSON payload on job failure after all retries exhausted
- Non-blocking: transport failures silently ignored

**Required Env Vars:**
- `JOB_FAILURE_WEBHOOK_URL` - Slack incoming webhook URL

## Infrastructure Services

### DigitalOcean

**DOKS (Kubernetes):**
- Cluster: BLR1 region (India data residency)
- Cluster ID: `333fde02-fa8d-421a-9df6-245640e1fb11` (staging)
- kubectl context: `do-blr1-khanect-omni-staging`
- Namespaces: platform, supabase, data, apps-staging, apps-production, observability, auth
- Deployment topology: backend + web run on DOKS in `apps-staging` / `apps-production`; GitHub Actions executes on self-hosted runners hosted on the Hostinger VPS

**DOCR (Container Registry):**
- Registry: `registry.digitalocean.com/khanect-omni`
- Repositories: `backend`, `web`
- Tag strategy: immutable commit SHA tags are the primary deploy artifact; staging may still publish `backend:staging` for convenience, but production promotion now deploys by SHA and no longer depends on mutable `backend:production` or `web:production` pushes
- Old tag cleanup no longer removes the immutable staging SHA needed for later production promotion

**Required Env Vars (CI):**
- `DIGITALOCEAN_ACCESS_TOKEN` - API token
- `DOKS_CLUSTER_ID` - Staging cluster ID
- `DOKS_CLUSTER_ID_PROD` - Production cluster ID (optional)

### Supabase Services (Self-Hosted on DOKS)

**GoTrue:** `infra/k8s/supabase/gotrue.yaml`
- Authentication service
- JWT-based session management

**PostgREST:** `infra/k8s/supabase/postgrest.yaml`
- Auto-generated REST API from PostgreSQL schema
- Used by Supabase JS client

**Realtime:** `infra/k8s/supabase/realtime.yaml`
- WebSocket-based real-time subscriptions
- Feature flag: `NEXT_PUBLIC_FEATURE_REALTIME` (default: true)

**Kong:** `infra/k8s/supabase/kong.yaml`
- API gateway for Supabase services
- Exposed at `db.khanect.com`

**Secrets:** `infra/k8s/supabase/secrets.yaml`
- JWT keys generated via `scripts/generate-supabase-jwt.sh`
- `kong-config` is checked in with placeholders only; the real key-auth credentials are reconciled from the live `supabase-jwt` secret after Supabase manifests apply
- Staging/production web deploys source `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the live `supabase/supabase-jwt` secret and patch the target namespace's `web-env` secret before rolling the web deployment

### Redis

**Development:** Upstash Redis (cloud, REST API)
- Env vars: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`

**Production:** Self-hosted Redis 7.4 on DOKS
- Namespace: `data`
- K8s resource: StatefulSet
- Secret: `redis-credentials` in `data` namespace
- Internal URL: `redis://redis.data.svc.cluster.local:6379`

**Web Client Config** (`apps/web/src/lib/redis/client.ts`):
- Singleton pattern with lazy connect
- maxRetriesPerRequest: 3
- connectTimeout: 5000ms
- commandTimeout: 2000ms
- Graceful fallback: returns null when `REDIS_URL` not configured

### CloudNativePG

**Operator:** v1.25.1 (installed via CI deploy workflow)
- Config: `infra/k8s/supabase/cloudnative-pg.yaml`
- Cluster name: `khanect-pg`
- Namespace: `supabase`
- 10 databases bootstrapped via init SQL

**Database Users:**
- `postgres` - Superuser
- `encore_backend` - Backend service access (9 databases)
- `supabase_services` - Supabase stack access

### Encore Cloud

**Purpose:** Backend build tooling and service management
- App ID: `khanect-backend-66p2`
- Auto-deploy: disabled (manual only)
- Test environment: has migration ordering issue (doesn't affect self-hosted)
- Auth: `ENCORE_AUTH_KEY` GitHub Secret

## Error Tracking

### Sentry

**Web:**
- SDK: `@sentry/nextjs` v10.43.0
- Config: `apps/web/next.config.ts` (conditional on `SENTRY_DSN`)
- API telemetry: `apps/web/src/lib/observability/api-telemetry.ts`
- Job error capture: `apps/web/src/lib/jobs/trigger.ts`

**Backend:**
- SDK: `github.com/getsentry/sentry-go` v0.43.0
- Config: `services/backend/agent/sentry.go`
- Event sanitization before send
- Configurable sample rate and environment

**Required Env Vars:**
- `SENTRY_DSN` - Sentry Data Source Name (optional - Sentry disabled when absent)

## Payment & Billing

**Payment Gateways:** Not detected. Billing service exists (`services/backend/billing/`) but no external payment gateway integration found. Billing agent handles queries, not payment processing.

## Integration Patterns

### API Contracts

**Web to Backend:**
- tRPC v11.12.0 via `/api/trpc` - Type-safe RPC with Zod schemas
- AI endpoints on Go: `/api/ai/*` (including `POST /api/ai/voice/token`)
- Shared schemas: `packages/api-client/src/schemas.ts`
- Mobile contract: `packages/api-client/src/mobile-contract.ts`

**Mobile to Web:**
- tRPC client over HTTP (`EXPO_PUBLIC_TRPC_URL`)
- Rate limited: configurable window (default 60s) and max requests (default 100/user)

### Error Handling at Boundaries

**SafeMessage Pattern:**
- Error types: `apps/web/src/lib/errors/types.ts`
- User-safe messages: `apps/web/src/lib/errors/messages.ts`
- Correlation IDs: `apps/web/src/lib/errors/correlation.ts`
- Retry utilities: `apps/web/src/lib/errors/retry.ts`
- Never expose internal error details to clients

**API Telemetry:**
- `withApiTelemetry()` wrapper (`apps/web/src/lib/observability/api-telemetry.ts`)
- Logs route, method, duration, success/failure
- Captures Sentry exception on failure

### Retry / Circuit Breaker Patterns

**Job System (TypeScript):**
- Exponential backoff: configurable initial delay, multiplier, max delay
- Timeout per execution: default 45s
- Max retries: default 3
- Failure alerts: Sentry + Slack webhook

**Voice Pipeline (Go):**
- Circuit breakers via gobreaker (`services/backend/agent/circuit_breaker.go`)
- Separate breakers for STT and TTS (`sarvam-stt`, `sarvam-tts`)
- Config: 5 consecutive failures to trip, 60s statistical window, 30s open timeout, 3 max requests in half-open
- Client errors (4xx) do not count toward failure threshold
- Fallback execution when circuit is open
- Configurable via env vars: `CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD`, `CIRCUIT_BREAKER_STT_INTERVAL_SECONDS`, `CIRCUIT_BREAKER_STT_TIMEOUT_SECONDS`

**ABDM Client (Go):**
- Retry with backoff in `services/backend/abdm/client.go`
- Configurable request timeout (default 30s)
- Structured logging of retry attempts

### Data Isolation

**Multi-Tenant RLS:**
- All Supabase queries filtered by `tenant_id`
- tRPC context provides `tenantId` from JWT
- Never cross tenant boundaries in queries

**PII Protection:**
- Job system sanitizes sensitive fields before logging
- Masked keys: name, email, phone, dob, aadhaar, abha, mrn, diagnosis, notes, token, password, secret, authorization
- Sentry events sanitized before send (backend)

## Environment Configuration Summary

**Required for all environments:**
| Var | Purpose |
|-----|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase endpoint |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase admin key (server only) |

**Required for production:**
| Var | Purpose |
|-----|---------|
| `REDIS_URL` | Redis connection |
| `DIGITALOCEAN_ACCESS_TOKEN` | DO API (CI) |
| `DOKS_CLUSTER_ID` | K8s cluster (CI) |
| `ENCORE_AUTH_KEY` | Encore CLI auth (CI) |
| `MANAGED_PG_PASSWORD` | CloudNativePG password (CI) |
| `REDIS_PASSWORD` | Redis auth (CI) |

**Optional integrations:**
| Var | Purpose |
|-----|---------|
| `SENTRY_DSN` | Error tracking |
| `RESEND_API_KEY` | Email notifications |
| `WHATSAPP_TOKEN` | WhatsApp messaging |
| `ANTHROPIC_API_KEY` | AI agent (Claude) |
| `GOOGLE_AI_API_KEY` | AI agent (Gemini) |
| `SARVAM_STT_API_KEY` | Voice STT |
| `SARVAM_TTS_API_KEY` | Voice TTS |
| `LIVEKIT_URL/API_KEY/API_SECRET` | Voice gateway |
| `ABDM_CLIENT_ID/SECRET/CALLBACK_KEY` | ABDM health exchange |
| `OPENFGA_API_URL/STORE_ID/MODEL_ID` | Fine-grained auth |
| `JOB_FAILURE_WEBHOOK_URL` | Slack job alerts |

---

*Integration audit: 2026-03-25*
