# External Integrations

> Documentation of all external services, APIs, databases, and third-party integrations used in Khanect OMNI.

---

## Database & Storage

### PostgreSQL (CloudNativePG)

| Attribute | Details |
|-----------|---------|
| **Version** | PostgreSQL 16 |
| **Operator** | CloudNativePG |
| **Hosting** | In-cluster on DOKS BLR1 |
| **Storage** | 10Gi data + 2Gi WAL (do-block-storage) |

**Databases:**
| Database | Service | Purpose |
|----------|---------|---------|
| `supabase_web` | Web App | Supabase Auth, RLS policies |
| `agent` | Backend | AI agent service |
| `abdm` | Backend | ABDM integration |
| `appointments` | Backend | Scheduling |
| `auth` | Backend | Authentication |
| `billing` | Backend | Billing & invoicing |
| `inventory` | Backend | Inventory management |
| `jobs` | Backend | Background jobs |
| `patients` | Backend | Patient records |
| `reports` | Backend | Medical reports |

**Configuration:**
- File: `infra/k8s/supabase/cloudnative-pg.yaml`
- Users: `postgres` (superuser), `encore_backend`, `supabase_services`
- Roles: `anon`, `authenticated`, `service_role`

**Environment Variables:**
```bash
MANAGED_PG_PASSWORD  # GitHub Secret / K8s Secret
DATABASE_URL         # Auto-generated
```

---

## Supabase Stack

Self-hosted Supabase services on DOKS BLR1 (DPDP Act 2023 compliance).

| Service | Component | Purpose | File |
|---------|-----------|---------|------|
| **GoTrue** | Auth server | JWT-based authentication | `infra/k8s/supabase/gotrue.yaml` |
| **PostgREST** | API gateway | RESTful PostgreSQL API | `infra/k8s/supabase/postgrest.yaml` |
| **Realtime** | WebSocket | Real-time database changes | `infra/k8s/supabase/realtime.yaml` |
| **Kong** | API Gateway | Routing, rate limiting | `infra/k8s/supabase/kong.yaml` |

**Client Configuration:**
- Browser: `apps/web/src/lib/supabase/client.ts` (uses `@supabase/ssr`)
- Server: `apps/web/src/lib/supabase/server.ts`
- Service Role: `apps/web/src/lib/supabase/service-role.ts`

**Environment Variables:**
```bash
# Public (safe for frontend)
NEXT_PUBLIC_SUPABASE_URL=https://db.khanect.com
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx

# Private (server-only)
SUPABASE_SERVICE_ROLE_KEY=xxx  # Never expose to frontend
```

**Dependencies:**
| Package | Version | Usage |
|---------|---------|-------|
| `@supabase/supabase-js` | ^2.99.0 | JavaScript client |
| `@supabase/ssr` | ^0.9.0 | SSR support for Next.js |

---

## Authorization (OpenFGA)

Fine-grained authorization with relationship-based access control (ReBAC).

| Attribute | Details |
|-----------|---------|
| **Technology** | OpenFGA |
| **Status** | Model deployed, server pending |
| **Mode** | `disabled` \| `shadow` \| `enforce` |

**Configuration Files:**
| File | Purpose |
|------|---------|
| `config/openfga/authorization-model.fga` | Authorization model definition |
| `config/openfga/lifecycle.json` | Lifecycle configuration |
| `apps/web/src/lib/auth/openfga.ts` | TypeScript client implementation |

**Authorization Model:**
```fga
model
  schema 1.1

type user

type tenant
  relations
    define member: [user]
    define admin: [user]
    define provider: [user]
    define receptionist: [user]
    define fulfillment: [user]
    define patient: [user]
    define can_read_patient: admin or provider or receptionist or fulfillment
    define can_register_patient: admin or provider or receptionist
    define can_book_appointment: admin or provider or receptionist
```

**Actions Supported:**
- `patient.read`
- `patient.register`
- `patient.edit_profile`
- `patient.edit_clinical`
- `appointment.book`
- `appointment.update`
- `report.upload`
- `scan.lookup`

**Environment Variables:**
```bash
OPENFGA_ENFORCEMENT_MODE=shadow          # disabled | shadow | enforce
OPENFGA_API_URL=http://localhost:8080
OPENFGA_STORE_ID=your-store-id
OPENFGA_AUTHORIZATION_MODEL_ID=your-model-id
OPENFGA_API_TOKEN=your-token
```

**Important:** OpenFGA server is not yet deployed (as of 2026-03-18). Current mode is shadow with fallback to allow-all.

---

## Caching (Redis)

### In-Cluster Redis (DOKS)

| Attribute | Details |
|-----------|---------|
| **Version** | Redis 7.4-alpine |
| **Deployment** | StatefulSet |
| **Namespace** | `data` |
| **Storage** | 2Gi PVC |

**Configuration:** `infra/k8s/base/redis.yaml`

**Client:**
- Web: `apps/web/src/lib/redis/client.ts` (using `ioredis`)
- Go: `services/backend/*/redis.go` (using `go-redis/v9`)

**Environment Variables:**
```bash
# Self-hosted / Docker
REDIS_URL=redis://localhost:6379

# Upstash (alternative for local dev)
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxx

# K8s (in-cluster)
REDIS_PASSWORD=xxx  # K8s Secret: redis-credentials
```

**Dependencies:**
| Package | Version | Usage |
|---------|---------|-------|
| `ioredis` | ^5.10.0 | Node.js Redis client |
| `go-redis/v9` | v9.18.0 | Go Redis client |

---

## AI & LLM Providers

### Genkit Framework

| Attribute | Details |
|-----------|---------|
| **Framework** | Firebase Genkit Go |
| **Version** | v1.4.0 |
| **Location** | `services/backend/agent/genkit.go` |

**Supported Providers:**
| Provider | Environment Variable | Default Model |
|----------|---------------------|---------------|
| **Anthropic** | `ANTHROPIC_API_KEY` | claude-3-7-sonnet-20250219 |
| **Google AI** | `GOOGLE_AI_API_KEY` | gemini-2.5-flash |

**Configuration:**
```bash
AI_PROVIDER_MODE=anthropic    # anthropic | google | mock
ANTHROPIC_API_KEY=sk-ant-xxx
ANTHROPIC_BASE_URL=https://api.anthropic.com
GOOGLE_AI_API_KEY=AIzaSyxxx

# Model overrides
AI_MODEL_TRIAGE_ANTHROPIC=claude-3-opus-20240229
AI_MODEL_BOOKING_GOOGLE=gemini-2.5-flash
```

**Agent Types:**
| Agent | Preferred Provider | Purpose |
|-------|-------------------|---------|
| `triage_agent` | Anthropic | Patient triage |
| `booking_agent` | Google | Appointment booking |
| `billing_copilot` | Google | Billing assistance |
| `clinical_copilot` | Anthropic | Clinical support |
| `compliance_copilot` | Anthropic | Compliance guidance |
| `voice_agent` | Google | Voice interactions |

---

## Voice Services

### LiveKit (WebRTC/SFU)

| Attribute | Details |
|-----------|---------|
| **Technology** | LiveKit Cloud |
| **SDK** | server-sdk-go/v2 v2.16.0 |
| **Protocol** | v1.45.0 |
| **WebRTC** | Pion/webrtc v4.2.6 |

**Components:**
| File | Purpose |
|------|---------|
| `services/backend/agent/livekit_config.go` | Configuration loading |
| `services/backend/agent/livekit_token.go` | JWT token generation |
| `services/backend/agent/livekit_agent.go` | Room agent implementation |
| `services/backend/agent/audio_publish_*.go` | Audio publishing (build tags) |

**Mobile Integration:**
| Package | Version |
|---------|---------|
| `@livekit/react-native` | ^2.9.6 |
| `@livekit/react-native-webrtc` | ^137.0.2 |
| `livekit-client` | ^2.17.3 |

**API Endpoint:**
```
POST /api/ai/voice/token
```

**Environment Variables:**
```bash
LIVEKIT_URL=wss://project.livekit.cloud
LIVEKIT_API_KEY=xxx
LIVEKIT_API_SECRET=xxx
```

**Build Tags:**
- `livekit_audio`: Enables CGO audio publishing with Opus
- `!livekit_audio`: Stub implementation (transcripts only)

### Sarvam AI (STT/TTS)

| Attribute | Details |
|-----------|---------|
| **Service** | Sarvam AI |
| **Endpoint** | `wss://api.sarvam.ai` |
| **Purpose** | Indian language STT/TTS |

**STT Client:** `services/backend/agent/stt_client.go`

**Configuration:**
```bash
SARVAM_STT_API_KEY=xxx
SARVAM_STT_MODEL=saaras:v3
SARVAM_STT_DEFAULT_LANGUAGE=en-IN
SARVAM_STT_SAMPLE_RATE=16000
SARVAM_STT_DEFAULT_MODE=transcribe
SARVAM_STT_CONFIDENCE_THRESHOLD=0.7
SARVAM_STT_HIGH_VAD_SENSITIVITY=true
SARVAM_STT_ENABLE_PUNCTUATION=true
```

**TTS Client:** `services/backend/agent/tts_client.go`

**Configuration:**
```bash
SARVAM_TTS_API_KEY=xxx
SARVAM_TTS_MODEL=bulbul:v3
SARVAM_TTS_DEFAULT_LANGUAGE=en-IN
SARVAM_TTS_DEFAULT_SPEAKER=default
SARVAM_TTS_DEFAULT_PACE=medium
SARVAM_TTS_DEFAULT_TEMPERATURE=0.5
SARVAM_TTS_SAMPLE_RATE=16000
SARVAM_TTS_ENABLE_PREPROCESSING=true
```

**Supported Languages:**
- `en-IN`: English (India)
- `hi-IN`: Hindi
- `te-IN`: Telugu
- `ta-IN`: Tamil
- `kn-IN`: Kannada
- `ur-IN`: Urdu

---

## ABDM (Ayushman Bharat Digital Mission)

| Attribute | Details |
|-----------|---------|
| **Purpose** | Health data exchange via ABHA IDs |
| **Standard** | FHIR R4 |
| **Location** | `services/backend/abdm/` |

**Environment Variables:**
```bash
ABDM_CLIENT_ID=your-abdm-client-id
ABDM_CLIENT_SECRET=your-abdm-secret
ABDM_CALLBACK_KEY=your-callback-key
```

**Components:**
| File | Purpose |
|------|---------|
| `apps/web/src/lib/abdm/adapter.ts` | Web adapter |
| `apps/web/src/lib/abdm/fhir-mapper.ts` | FHIR mapping |
| `services/backend/abdm/` | Backend service |

---

## Communication Services

### Email (Resend)

| Attribute | Details |
|-----------|---------|
| **Provider** | Resend |
| **Location** | `apps/web/src/lib/notifications/` |

**Configuration:**
```bash
RESEND_API_KEY=re_xxx
RESEND_FROM_EMAIL=notifications@khanect.health
```

### WhatsApp Business API

| Attribute | Details |
|-----------|---------|
| **Provider** | Meta |
| **Location** | `apps/web/src/lib/notifications/` |

**Configuration:**
```bash
WHATSAPP_TOKEN=your-whatsapp-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
```

### Push Notifications (Expo)

| Package | Version | Usage |
|---------|---------|-------|
| `expo-notifications` | ~55.0.11 | Push notifications |

---

## Error Tracking & Monitoring

### Sentry

| Attribute | Details |
|-----------|---------|
| **Package** | `@sentry/nextjs` |
| **Version** | ^10.43.0 |

**Configuration:**
```bash
SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
```

### Prometheus

| Attribute | Details |
|-----------|---------|
| **Go Client** | `prometheus/client_golang` v1.23.2 |
| **Deployment** | In-cluster on DOKS |

---

## Infrastructure & Hosting

### DigitalOcean

| Service | Usage | Configuration |
|---------|-------|---------------|
| **DOKS** | Kubernetes cluster | `infra/terraform/` |
| **Container Registry** | Docker images | `khanect-omni` |
| **VPC** | Network isolation | `khanect-omni-staging-vpc` |

**Environment Variables:**
```bash
DIGITALOCEAN_ACCESS_TOKEN=dop_v1_xxx
DOKS_CLUSTER_ID=your-staging-cluster-id
DOKS_CLUSTER_ID_PROD=your-production-cluster-id
```

### Hostinger VPS

| Attribute | Details |
|-----------|---------|
| **IP** | 194.164.149.3 |
| **OS** | Ubuntu 24.04.4 LTS |
| **Specs** | 8GB RAM, 96GB disk |
| **Usage** | Web app hosting, CI runners |

**Web App Deployment:**
- Container: `khanect-web`
- Port: 3000 (Traefik-routed)
- URL: `https://omni.khanect.com`

---

## CI/CD & DevOps

### GitHub Actions

**Self-Hosted Runners:**
| Runner | Labels | Memory | Purpose |
|--------|--------|--------|---------|
| `hostinger-khanect-omni` | `self-hosted`, `Linux`, `X64`, `khanect-omni`, `v11` | 3GB | Primary CI |
| `hostinger-khanect-omni-2` | `self-hosted`, `Linux`, `X64`, `khanect-omni`, `v11` | 3GB | Secondary CI |

**Workflows:**
| Workflow | File | Purpose |
|----------|------|---------|
| CI | `.github/workflows/ci.yml` | Lint, typecheck, test, build |
| Deploy Staging | `.github/workflows/deploy-staging.yml` | Deploy to DOKS |
| Deploy Production | `.github/workflows/deploy-production.yml` | Manual production deploy |

---

## Rate Limiting & Security

**Configuration:**
```bash
# Rate limiting (mobile API)
MOBILE_API_RATE_LIMIT_WINDOW_MS=60000
MOBILE_API_RATE_LIMIT_MAX=100
```

---

## Environment Variables Reference

### Required for Local Development

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Redis
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
# OR
REDIS_URL=

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# OpenFGA (optional)
OPENFGA_ENFORCEMENT_MODE=shadow
OPENFGA_API_URL=
OPENFGA_STORE_ID=
OPENFGA_AUTHORIZATION_MODEL_ID=
OPENFGA_API_TOKEN=

# AI (optional - mock mode available)
AI_PROVIDER_MODE=mock
ANTHROPIC_API_KEY=
GOOGLE_AI_API_KEY=

# Sarvam (optional - mock mode available)
SARVAM_STT_API_KEY=
SARVAM_TTS_API_KEY=

# LiveKit (optional)
LIVEKIT_URL=
LIVEKIT_API_KEY=
LIVEKIT_API_SECRET=
```

### Required for Production (GitHub Secrets)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY

# Database
MANAGED_PG_PASSWORD
REDIS_PASSWORD

# Infrastructure
DIGITALOCEAN_ACCESS_TOKEN
DOKS_CLUSTER_ID

# Optional
SENTRY_DSN
RESEND_API_KEY
ANTHROPIC_API_KEY
ABDM_CLIENT_ID
ABDM_CLIENT_SECRET
ABDM_CALLBACK_KEY
UPSTASH_REDIS_REST_TOKEN
```

---

## Integration Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Web Client    │     │ Mobile Client   │     │  Mobile Client  │
│   (Next.js)     │     │  (Patient App)  │     │  (Staff App)    │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                       │
         │ tRPC/REST             │ tRPC/REST             │ tRPC/REST
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │      Hostinger VPS        │
                    │    (Next.js Web App)      │
                    │       omni.khanect.com    │
                    └─────────────┬─────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │   DigitalOcean DOKS       │
                    │      (BLR1 Region)        │
                    │  ┌─────────────────────┐  │
                    │  │  Encore Go Backend  │  │
                    │  │  /api/ai/* endpoints│  │
                    │  └─────────────────────┘  │
                    │  ┌─────────────────────┐  │
                    │  │   Supabase Stack    │  │
                    │  │  (GoTrue/PostgREST) │  │
                    │  └─────────────────────┘  │
                    │  ┌─────────────────────┐  │
                    │  │  CloudNativePG      │  │
                    │  │  (PostgreSQL 16)    │  │
                    │  └─────────────────────┘  │
                    └───────────────────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Sarvam AI     │  │    LiveKit      │  │   OpenFGA       │
│  (STT/TTS)      │  │   (WebRTC)      │  │  (Pending)      │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

---

## Compliance Notes

- **DPDP Act 2023:** All data stored in India (DOKS BLR1 region)
- **ABDM:** Health data exchange follows FHIR R4 standards
- **Multi-tenant:** Strict RLS policies enforce tenant isolation
