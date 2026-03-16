# Khanect OMNI Health - Integrations

> Comprehensive documentation of all external APIs, services, and infrastructure integrations.

## Table of Contents

1. [External APIs](#1-external-apis)
2. [Data Storage](#2-data-storage)
3. [Authentication](#3-authentication)
4. [Monitoring & Observability](#4-monitoring--observability)
5. [CI/CD & DevOps](#5-cicd--devops)
6. [Hosting & Infrastructure](#6-hosting--infrastructure)
7. [Environment Variables](#7-environment-variables)
8. [Webhooks](#8-webhooks)
9. [Security & Compliance](#9-security--compliance)

---

## 1. External APIs

### ABDM (Ayushman Bharat Digital Mission)
- **Purpose:** Indian national health stack integration for ABHA (Ayushman Bharat Health Account)
- **Location:** `services/backend/abdm/`
- **Files:**
  - `services/backend/abdm/client.go` - HTTP client
  - `services/backend/abdm/service.go` - Business logic
  - `services/backend/abdm/security.go` - Security headers
  - `services/backend/abdm/types.go` - API types
  - `services/backend/abdm/repository.go` - Data layer

**Environment Variables:**
```bash
ABDM_CLIENT_ID=          # Sandbox/production client ID
ABDM_CLIENT_SECRET=      # API secret
ABDM_CALLBACK_KEY=       # Webhook verification key
```

**Features:**
- ABHA number generation
- Health record exchange
- Consent management
- Provider discovery

### Retell AI
- **Purpose:** Voice AI endpoints for conversational appointment booking
- **Location:** `services/backend/agent/`
- **Integration:** `services/backend/agent/voice_gateway.go`

**Environment Variables:**
```bash
RETELL_WEBHOOK_SECRET=   # Webhook signature verification
RETELL_DEFAULT_LANGUAGES=en  # Default language codes
```

**API Endpoints:**
- `/api/ai/voice` - Voice session initiation
- `/api/ai/voice/:id` - Session management
- WebSocket upgrade for real-time audio

**Features:**
- Real-time speech-to-text
- Text-to-speech responses
- Multi-language support (Hindi, Telugu, English)
- Booking confirmation via voice

### Hostinger API (Deployment MCP)
- **Purpose:** VPS management and deployment automation
- **Integration:** MCP server for AI agent tooling
- **Documentation:** Hostinger hPanel API

**Features:**
- VPS lifecycle management
- Domain & DNS operations
- File manager API access

### DigitalOcean API
- **Purpose:** Cloud infrastructure management
- **Tools:** Terraform, doctl CLI, GitHub Actions
- **Region:** BLR1 (Bangalore, India) - DPDP compliant

**Resources Managed:**
- DOKS (Kubernetes clusters)
- VPC networking
- Container Registry
- Block Storage
- Firewalls

**Environment Variables:**
```bash
DIGITALOCEAN_ACCESS_TOKEN=    # API token
DOKS_CLUSTER_ID=              # Staging cluster
DOKS_CLUSTER_ID_PROD=         # Production cluster
```

### AI Providers

#### Anthropic (Claude)
- **Purpose:** LLM for agent conversations
- **Environment:**
  ```bash
  ANTHROPIC_API_KEY=           # API key
  ANTHROPIC_BASE_URL=          # Custom endpoint (optional)
  ```

#### Google AI (Gemini)
- **Purpose:** Alternative LLM provider
- **Environment:**
  ```bash
  GOOGLE_AI_API_KEY=           # Gemini API key
  GEMINI_API_KEY=              # Alias
  GOOGLE_API_KEY=              # General Google API
  ```

**Configuration Mode:**
```bash
AI_PROVIDER_MODE=             # Provider selection
```

### Communication APIs

#### WhatsApp Business API
- **Purpose:** Patient notifications and reminders
- **Environment:**
  ```bash
  WHATSAPP_TOKEN=              # Access token
  WHATSAPP_PHONE_NUMBER_ID=    # Phone number ID
  ```

#### Resend (Email)
- **Purpose:** Transactional email delivery
- **Environment:**
  ```bash
  RESEND_API_KEY=              # API key
  RESEND_FROM_EMAIL=notifications@khanect.health  # Sender
  ```

---

## 2. Data Storage

### PostgreSQL (CloudNativePG)
- **Location:** `infra/k8s/supabase/cloudnative-pg.yaml`
- **Version:** PostgreSQL 16.8
- **Operator:** CloudNativePG 1.25.1
- **Namespace:** `supabase`

**Cluster Configuration:**
```yaml
name: khanect-pg
instances: 1 (staging) / 3 (production HA)
storage: 10Gi data + 2Gi WAL
storageClass: do-block-storage
region: BLR1 (DPDP compliant)
```

**Databases:**
| Database | Service | Purpose |
|----------|---------|---------|
| agent | AI Agent | Voice sessions, LLM usage |
| abdm | ABDM | Health exchange data |
| appointments | Scheduling | Booking, slots |
| auth | Authentication | Sessions, JWT metadata |
| billing | Billing | Invoices, payments |
| inventory | Inventory | Stock, supplies |
| jobs | Background Jobs | Job queue |
| patients | Patients | Patient records |
| reports | Reporting | Analytics data |
| supabase_web | Supabase | Web app data |

**Database Users:**
| User | Access | Purpose |
|------|--------|---------|
| postgres | All | Superuser |
| encore_backend | 9 Encore DBs | Backend services |
| supabase_services | supabase_web | Supabase stack |

**Supabase Roles:**
| Role | Type | Purpose |
|------|------|---------|
| anon | NOLOGIN | Unauthenticated access |
| authenticated | NOLOGIN | Logged-in users |
| service_role | NOLOGIN | Service-to-service |

### Redis
- **Location:** `infra/k8s/base/redis.yaml`
- **Version:** Redis 7.4 Alpine
- **Deployment:** StatefulSet
- **Namespace:** `data`

**Configuration:**
```yaml
replicas: 1
storage: 2Gi PVC
persistence: AOF enabled
resources:
  requests: cpu 100m, memory 128Mi
  limits: cpu 250m, memory 256Mi
```

**Uses:**
- JWT blacklist storage
- Session state
- Rate limiting counters
- Job queue management

**Connection:**
```bash
REDIS_URL=redis://localhost:6379  # Native TCP
REDIS_PASSWORD=                   # From K8s secret
```

### Supabase Storage
- **Purpose:** File storage for medical documents, images
- **Self-hosted:** Via Kong gateway in K8s
- **Endpoint:** `https://db.khanect.com/storage/v1`

---

## 3. Authentication

### OpenFGA (Fine-Grained Authorization)
- **Location:** `config/openfga/`
- **Files:**
  - `config/openfga/authorization-model.fga` - Authorization model
  - `config/openfga/lifecycle.json` - Lifecycle configuration

**Authorization Model:**
```fga
type user
type tenant
  relations
    define member: [user]
    define admin: [user]
    define provider: [user]
    define receptionist: [user]
    define fulfillment: [user]
    define patient: [user]

type patient
  relations
    define tenant: [tenant]
    define self_user: [user]
    define assigned_provider: [user]
    define can_read: self_user or assigned_provider or tenant#can_read_patient
```

**Environment Variables:**
```bash
OPENFGA_ENFORCEMENT_MODE=shadow  # disabled | shadow | enforce
OPENFGA_API_URL=http://localhost:8080
OPENFGA_STORE_ID=                # Store UUID
OPENFGA_AUTHORIZATION_MODEL_ID=  # Model version
OPENFGA_API_TOKEN=               # API token
```

**Web Integration:** `apps/web/src/lib/auth/openfga.ts`

### Supabase GoTrue (Self-Hosted)
- **Purpose:** JWT-based authentication
- **Location:** `infra/k8s/supabase/gotrue.yaml`
- **Namespace:** `supabase`

**Features:**
- User signup/login
- JWT generation with custom claims
- Multi-tenant aware
- Refresh token rotation

**JWT Structure:**
```json
{
  "sub": "user-uuid",
  "role": "authenticated",
  "tenant_id": "tenant-uuid",
  "user_metadata": { ... }
}
```

### Custom JWT Validation
- **Location:** `services/backend/security/jwt/`
- **Files:**
  - `services/backend/security/jwt/validator.go` - Token validation
  - `services/backend/security/jwt/replay.go` - Replay protection
  - `services/backend/security/jwt/config.go` - Configuration

**Validation:**
- JWKS endpoint support
- RS256 signature verification
- Expiration checking
- Tenant context extraction

**Replay Protection:**
- Redis-backed nonce tracking
- 24-hour window
- Automatic cleanup

---

## 4. Monitoring & Observability

### Sentry
- **Package:** `@sentry/nextjs ^10.43.0`
- **Purpose:** Error tracking and performance monitoring
- **Environment:** `SENTRY_DSN=`

**Features:**
- React component error boundaries
- Performance tracing
- Release tracking
- Source maps

### Prometheus
- **Location:** Hostinger VPS (Docker)
- **Port:** 9090
- **Purpose:** Metrics collection

**Metrics Sources:**
- Go backend (Prometheus client)
- Node.js applications
- System metrics (cAdvisor)

### Grafana
- **Location:** Hostinger VPS (Docker)
- **Port:** 3000
- **Purpose:** Metrics visualization

**Dashboards:**
- Infrastructure overview
- Application performance
- Database metrics
- Custom business metrics

### cAdvisor
- **Location:** Hostinger VPS (Docker)
- **Port:** 8080
- **Purpose:** Container metrics

### Encore Built-in Observability
- **Features:**
  - Distributed tracing
  - Request logging
  - Performance metrics
  - Auto-generated API documentation

---

## 5. CI/CD & DevOps

### GitHub Actions
- **Location:** `.github/workflows/`
- **Runners:** Self-hosted on Hostinger VPS

**Workflows:**

#### CI (`ci.yaml`)
- **Trigger:** PR to main/master, workflow_dispatch
- **Jobs:**
  - Change detection (TypeScript vs Backend)
  - TypeScript CI: lint, typecheck, test, build
  - Backend CI: Encore check, tests
- **Runner:** `self-hosted`
- **Optimization:** NX affected builds, 57% faster

#### Deploy Staging (`deploy-staging.yaml`)
- **Trigger:** Push to main/master
- **Jobs:**
  1. CI gate (calls ci.yaml)
  2. Deploy prerequisite check
  3. Build & deploy:
     - Docker image build with Encore
     - Push to DOCR
     - CloudNativePG operator install
     - Namespace creation
     - Supabase manifests apply
     - PostgreSQL cluster wait
     - Migration application
     - JWT key generation
     - Backend rollout
- **Duration:** ~12 minutes

#### Deploy Production (`deploy-production.yaml`)
- **Trigger:** workflow_dispatch with image_tag
- **Jobs:**
  1. Deploy prerequisite check
  2. Deploy:
     - Image verification
     - Tag as production
     - Kubectl apply
     - Rollout wait

#### Deploy Vercel (`deploy-vercel.yaml`)
- **Trigger:** Push/PR affecting web packages
- **Jobs:**
  - Preview deployment (PRs)
  - Production deployment (main push)

### Self-Hosted Runners
- **Location:** Hostinger VPS (srv1222580)
- **Count:** 2 runners for Khanect-OMNI
- **Specs:** 3GB RAM each
- **Labels:** `self-hosted`, `Linux`, `X64`, `khanect-omni`, `v11`

**Runner Containers:**
| Container | Status | Memory |
|-----------|--------|--------|
| github-runner-omni | Up | 3GB |
| github-runner-omni-2 | Up | 3GB |

### DigitalOcean Container Registry
- **Name:** `khanect-omni`
- **Tier:** Starter
- **Endpoint:** `registry.digitalocean.com/khanect-omni`

**Images:**
- `backend` - Go Encore backend
- Tags: `{sha}`, `staging`, `production`

### Terraform
- **Location:** `infra/terraform/`
- **Provider:** DigitalOcean
- **Version:** >= 1.6.0

**Resources:**
| File | Resources |
|------|-----------|
| `main.tf` | VPC, Container Registry, Firewall |
| `doks.tf` | Kubernetes cluster, node pools |
| `database.tf` | Managed PostgreSQL (disabled) |
| `redis.tf` | Managed Redis (disabled) |
| `spaces.tf` | Object storage (disabled) |
| `variables.tf` | Variable definitions |

---

## 6. Hosting & Infrastructure

### Hostinger VPS
- **VM ID:** 1222580
- **Project:** `github-runner-khanect-omni-v2`
- **IP:** 194.164.149.3
- **OS:** Ubuntu 24.04.4 LTS
- **Specs:** 8GB RAM, 96GB disk (15% used)
- **Swap:** 4GB

**Hosted Services:**
| Service | Container | Port |
|---------|-----------|------|
| Web App | khanect-web | 3000 |
| API | omni-api | 4000 |
| Traefik | edge-traefik | 80/443 |
| Prometheus | prometheus | 9090 |
| Grafana | grafana | 3000 |
| cAdvisor | cadvisor | 8080 |
| CI Runners | github-runner-* | - |

**Web Domain:** `omni.khanect.com`

### DigitalOcean DOKS
- **Cluster Name:** khanect-omni-staging
- **Cluster ID:** `333fde02-fa8d-421a-9df6-245640e1fb11`
- **Region:** BLR1 (Bangalore, India)
- **K8s Version:** 1.32.13

**Node Pools:**
| Pool | Size | Count | Auto-scale |
|------|------|-------|------------|
| system | s-2vcpu-4gb | 1 | 1-1 |
| app | s-4vcpu-8gb | 1 | 1-2 |

**Namespaces:**
| Namespace | Purpose |
|-----------|---------|
| platform | Core platform services |
| supabase | Supabase stack (GoTrue, PostgREST, Realtime, Kong) |
| data | Redis, databases |
| apps-staging | Staging applications |
| apps-production | Production applications |
| observability | Monitoring stack |

**Network:**
- VPC: `khanect-omni-staging-vpc` (10.10.0.0/16)
- Pod CIDR: 10.244.0.0/16
- Ingress: cert-manager + Let's Encrypt

### Vercel
- **Project:** omni
- **Framework:** Next.js
- **Region:** bom1 (Mumbai)
- **Build Command:** `pnpm --filter @khanect/web run build`
- **Output:** `apps/web/.next`

---

## 7. Environment Variables

### Supabase (Required)
```bash
NEXT_PUBLIC_SUPABASE_URL=           # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=      # Public anon key
SUPABASE_SERVICE_ROLE_KEY=          # Service role (server-only)
```

### Mobile (Expo)
```bash
EXPO_PUBLIC_SUPABASE_URL=           # Same as web
EXPO_PUBLIC_SUPABASE_ANON_KEY=      # Same as web
EXPO_PUBLIC_API_URL=                # tRPC endpoint
EXPO_PUBLIC_TRPC_URL=               # tRPC endpoint
EXPO_PUBLIC_APP_VERSION=1.0.0       # App version
```

### Redis
```bash
REDIS_URL=redis://localhost:6379    # Native TCP connection
```

### MCP Servers
```bash
TAVILY_API_KEY=                     # Tavily search API
```

### Web Integrations
```bash
NEXT_PUBLIC_SITE_URL=               # Site URL
NEXT_PUBLIC_API_URL=                # API URL
SENTRY_DSN=                         # Error tracking
RESEND_API_KEY=                     # Email API
RESEND_FROM_EMAIL=                  # Sender email
WHATSAPP_TOKEN=                     # WhatsApp API
WHATSAPP_PHONE_NUMBER_ID=           # WhatsApp phone
JOB_FAILURE_WEBHOOK_URL=            # Job alert webhook
```

### Rate Limiting
```bash
MOBILE_API_RATE_LIMIT_WINDOW_MS=60000
MOBILE_API_RATE_LIMIT_MAX=100
```

### OpenFGA
```bash
OPENFGA_ENFORCEMENT_MODE=shadow     # disabled | shadow | enforce
OPENFGA_API_URL=                    # OpenFGA endpoint
OPENFGA_STORE_ID=                   # Store UUID
OPENFGA_AUTHORIZATION_MODEL_ID=     # Model version
OPENFGA_API_TOKEN=                  # API token
```

### AI Runtime
```bash
AI_PROVIDER_MODE=                   # Provider selection
ANTHROPIC_API_KEY=                  # Claude API
ANTHROPIC_BASE_URL=                 # Custom endpoint
GOOGLE_AI_API_KEY=                  # Gemini API
GEMINI_API_KEY=                     # Alias
GOOGLE_API_KEY=                     # General Google
RETELL_WEBHOOK_SECRET=              # Retell verification
RETELL_DEFAULT_LANGUAGES=en         # Languages
```

### DigitalOcean
```bash
DIGITALOCEAN_ACCESS_TOKEN=          # DO API token
DOKS_CLUSTER_ID=                    # Staging cluster
DOKS_CLUSTER_ID_PROD=               # Production cluster
```

### Infrastructure (`.env.infra`)
```bash
MANAGED_PG_PASSWORD=                # CloudNativePG password
REDIS_PASSWORD=                     # Redis password
ABDM_CLIENT_ID=                     # ABDM credentials
ABDM_CLIENT_SECRET=
ABDM_CALLBACK_KEY=
```

---

## 8. Webhooks

### Retell AI Webhooks
- **Endpoint:** `/api/ai/webhook`
- **Secret:** `RETELL_WEBHOOK_SECRET`
- **Events:**
  - Voice session started
  - Transcription completed
  - Booking confirmed

### ABDM Callbacks
- **Endpoint:** `/api/abdm/callback`
- **Secret:** `ABDM_CALLBACK_KEY`
- **Events:**
  - Health record notifications
  - Consent requests
  - ABHA linking status

### Job Failure Notifications
- **Webhook URL:** `JOB_FAILURE_WEBHOOK_URL`
- **Trigger:** Background job failures
- **Payload:** Job ID, error details, timestamp

---

## 9. Security & Compliance

### DPDP Act 2023 Compliance
- **Requirement:** All patient data must remain in India
- **Implementation:**
  - Primary region: BLR1 (Bangalore)
  - No cross-border data transfer
  - Encryption at rest and in transit

### Network Security
- **Firewall:** DigitalOcean Cloud Firewall
- **Rules:**
  - SSH (22): Admin CIDRs only
  - HTTP (80): Open
  - HTTPS (443): Open
- **K8s Network Policies:** `infra/k8s/base/network-policies.yaml`

### Encryption
- **TLS:** Let's Encrypt (cert-manager in K8s)
- **At Rest:** Block storage encryption (DO)
- **Database:** TLS connections enforced

### Secrets Management
- **K8s:** Sealed Secrets / External Secrets Operator
- **CI:** GitHub Secrets
- **Local:** `.env.local`, `.env.infra` (gitignored)

### Authentication Flow
```
User -> GoTrue (Supabase) -> JWT -> tRPC/Backend
                    |
                    v
              OpenFGA (authorization)
```

---

## Integration Summary

| Category | Services | Status |
|----------|----------|--------|
| Health Stack | ABDM | Configured |
| Voice AI | Retell AI | Active |
| Auth | OpenFGA, GoTrue | Staging |
| Database | CloudNativePG, Redis | Live |
| Monitoring | Sentry, Prometheus, Grafana | Live |
| CI/CD | GitHub Actions, DOCR | Live |
| Hosting | Hostinger VPS, DOKS, Vercel | Live |
| Communication | WhatsApp, Resend | Configured |
| AI | Anthropic, Google | Configured |

---

*Document generated: 2026-03-16*
*Integration version: Phase 7 Complete*
