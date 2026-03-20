# CLAUDE.md - Khanect Omni Health

> Claude Code project instructions. Automatically loaded into context.

## Project Overview

Multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Monorepo with TypeScript clients and a Go Encore backend that also owns the AI compatibility surface.

**Codebase docs:** `.planning/codebase/` (4,500 lines total - refreshed 2026-03-18)
| Document | Lines | Purpose |
|----------|-------|---------|
| `STACK.md` (333) | Technology stack, frameworks, dependencies |
| `INTEGRATIONS.md` (570) | External APIs, databases, auth, monitoring |
| `ARCHITECTURE.md` (747) | System patterns, layers, data flows, abstractions |
| `STRUCTURE.md` (1,018) | Directory layout, file locations, naming conventions |
| `CONVENTIONS.md` (680) | Coding standards, error handling, imports |
| `TESTING.md` (630) | Test frameworks, patterns, coverage gaps |
| `CONCERNS.md` (522) | Tech debt, security, performance, known issues |

**UI reference docs:** `docs/reference/README.md`
- `01-color-and-theme/` - Palette, semantic tokens, runtime themes
- `02-spacing-and-layout/` - Spacing scale, grid, UniversalLayout (16px standard)
- `03-typography-and-data-display/` - Type scale, body text, codes
- `04-components-and-patterns/` - Reusable patterns, CVA, cards, forms
- `05-motion-and-interaction/` - Duration, easing, feedback
- `07-screen-specifications/` - Screen-level specs by persona (admin/provider/facilities/fulfillment)
- `08-design-system-quick-reference.md` - One-page cheat sheet
- `09-frontend-optimization.md` - Config system, feature flags, i18n, hooks
- `10-shadcn-compliance.md` - shadcn/ui rules and patterns
- `11-frontend-optimization-summary.md` - Optimization summary

**Operational docs:** `docs/auth/` (architecture, api-guide, troubleshooting, security-incident), `docs/security/` (auth-configuration, replay-protection, tenant-isolation)

## Architecture

```text
Client (web/mobile) -> /api/trpc -> tRPC routers -> service modules (lib/) -> Supabase + Go backend
                                      \
                                       -> /api/ai/* compatibility endpoints on the Go agent service
```

- **Web:** Next.js 16.1.6 dashboard (`apps/web/`) with React 19.2.4
- **Mobile:** Expo 55 / React Native 0.83.2 - patient (`apps/mobile-patient/`) + staff (`apps/mobile-staff/`)
- **Backend:** Go 1.24.1 modular monolith with Encore.go v1.52.1 (`services/backend/`)
- **AI:** Go `agent` service inside the Encore backend (`services/backend/agent/`) using Genkit v1.4.0, LiveKit voice gateway (`server-sdk-go/v2`)
- **Database:** CloudNativePG (PG 16) in-cluster on DOKS BLR1 — 8 Encore databases + 1 Supabase web database; self-hosted Supabase services (GoTrue, PostgREST, Realtime, Kong) on DOKS; 30 shared migrations in `supabase/migrations/` (includes 020_compliance_alerts, 021_compliance_scheduler) plus per-service Encore migrations
- **Auth:** OpenFGA fine-grained authorization with repo-owned model at `config/openfga/`

### Key file locations

| What | Where |
|---|---|
| tRPC routers | `apps/web/src/server/trpc/routers/{schedule,mobile,abdm,compliance}.ts` |
| tRPC context | `apps/web/src/server/trpc/context.ts` - provides `supabase`, `userId`, `tenantId`, `role`, `patientId` |
| Feature modules | `apps/web/src/features/{auth,billing,compliance,dashboard,documents,facilities,fulfillment,patients,provider,schedule,settings,statistics}/` |
| Service modules | `apps/web/src/lib/{abdm,auth,compliance,config,errors,jobs,mobile,notifications,observability,redis,schedule,supabase,trpc}/` |
| OpenFGA auth | `apps/web/src/lib/auth/openfga.ts` - `authorizeAccess()` |
| OpenFGA model | `config/openfga/authorization-model.fga` + `config/openfga/lifecycle.json` |
| Role capabilities | `apps/web/src/lib/auth/role-capabilities.ts` - role sets + guards |
| Error handling | `apps/web/src/lib/errors/` - SafeMessage, correlation IDs, boundaries, retry |
| Input schemas | `packages/api-client/src/schemas.ts` - Zod schemas for all tRPC procedures |
| Mobile contract | `packages/api-client/src/mobile-contract.ts` - typed shared tRPC contract |
| Shared package | `packages/shared/` - validators, env loaders, constants, types, Supabase helpers |
| Agent service | `services/backend/agent/` (26 Go files + 14 test files) |
| Voice gateway | `services/backend/agent/livekit_{config,token,agent}.go`, `genkit_voice_pipeline.go` |
| Agent adapters | `services/backend/{appointments,patients,jobs}/agent_adapter.go` |
| DB migrations | `supabase/migrations/` (shared) + `services/backend/*/migrations/` (per-service) |
| Encore app config | `services/backend/encore.app` (app ID: `khanect-backend-66p2`) |
| Encore infra config | `services/backend/infra-config.{staging,production}.json` (templates — CI fills secrets via envsubst) |
| Supabase K8s | `infra/k8s/supabase/` - GoTrue, PostgREST, Realtime, Kong manifests |
| UI reference docs | `docs/reference/` |
| Scripts | `scripts/` - preflight, env loading, Go/web runners, agent sync, Hostinger build |
| Infra | `infra/docker/`, `infra/k8s/`, `infra/terraform/` |

### Backend services

`auth`, `tenant`, `rbac`, `patients`, `appointments`, `billing`, `inventory`, `reports`, `abdm`, `jobs`, `security`, `observability`, `agent` - each with its own `migrations/` directory.

## Current State (2026-03-20)

Phases 1-7 complete. Phases 9-10 superseded by Phase 11. **Phases 11-18 complete** — LiveKit voice, Escalation & Safety, Adapters & Observability, Clinical Agent, Billing Agent, Compliance Agent, and Mobile & Compliance Enhancement all implemented. Current milestone **v2.16 complete** (all 18 phases). All agent types (Triage, Booking, Clinical, Billing, Compliance) now available with proper role-based access. Mobile patient app has compliance and billing views. Automated compliance alerts and scheduled audits operational. OpenFGA parity gaps closed. Mobile apps use typed shared contract. **CI/CD fully optimized** - 57% faster builds with NX affected. Recent work:

- **Phase 11 — LiveKit Voice Gateway (backend complete, deployed to staging):**
  - Replaced raw WebSocket voice gateway with LiveKit SFU architecture (WebRTC transport)
  - New files: `livekit_config.go`, `livekit_token.go`, `livekit_agent.go`, `genkit_voice_pipeline.go`
  - `POST /api/ai/voice/token` generates LiveKit JWT, creates room, dispatches agent
  - Server-side agent joins LiveKit rooms, subscribes to patient audio tracks
  - Multi-step Genkit voice pipeline: intent classification → entity extraction → tool calling → response generation
  - Deterministic keyword-based fallback when LLM is unavailable
  - Voice agent routes to Google provider (Gemini 2.5 Flash) for low-latency responses
  - 22 tests covering config, tokens, intent classification, pipeline, WAV helpers, agent lifecycle
  - LiveKit SDK: `server-sdk-go/v2 v2.16.0`, `protocol v1.45.0`, `pion/webrtc/v4 v4.2.6`
  - Existing STT/TTS clients, circuit breakers, session management, context manager all reused
  - **Remaining:** LiveKit Cloud API keys for production
- **Phase 11 — Mobile LiveKit Voice UI (complete):**
  - Replaced `useVoiceSocket.ts` (WebSocket) with `useVoiceRoom.ts` (LiveKit Room SDK)
  - New files: `useVoiceRoom.ts`, `VoiceButton.tsx`, `BookingConfirmation.tsx`, `voice-call.tsx`
  - Updated: `types/voice.ts` (removed WS types, added `VoiceTokenResponse`, `BookingPayload`, `DataMessage`), `config/audio.ts` (simplified for LiveKit), `VoiceContext.tsx` (passes transcript/booking), `_layout.tsx` (VoiceProvider wrapper), `(tabs)/index.tsx` (VoiceButton FAB)
  - LiveKit deps: `@livekit/react-native`, `@livekit/react-native-webrtc`, `livekit-client`
  - Requires development build (not Expo Go) — native WebRTC modules
  - Zustand `voiceStore.ts` reused unchanged
- **Phase 11 — TTS Audio Publish (complete):**
  - Build-tag-guarded audio publish: `audio_publish.go` (interface), `audio_publish_cgo.go` (PCMLocalTrack + Opus), `audio_publish_stub.go` (noop)
  - `livekit_audio` build tag (`//go:build livekit_audio`) creates `PCMLocalTrack`, publishes to room, converts S16LE→int16 samples — requires `libopus-dev` + `libsoxr-dev`
  - Without tag (`//go:build !livekit_audio`) silently drops audio — transcripts still arrive via data channel
  - Deploy Docker image must add `apt-get install libopus-dev libsoxr-dev` and pass `-tags livekit_audio` to `go build`
  - `publisherTTSHandler` replaces old `agentTTSHandler` — extracts PCM from WAV and writes to track
  - `synthesizeResponse`, `handleUtterance`, `processAudioLoop` updated to thread `audioPublisher` through
- Production deploy workflow ready, staging infra fully operational
- CI/CD optimized: 2 runners × 3GB, NX affected builds, ~12min total

- **Phase 15 — Clinical Agent Access (complete):**
  - Role-based access: Patient READ, Nurse/Provider/Admin FULL
  - Backend: `AgentAccessLevel()` with clinical permissions
  - Patient self-read: `getPatientClinicalSummary()` with consent verification
  - Provider copilot: `ProviderClinicalCopilotSidebar` with contextual preload
  - Audit logging for all clinical access
  - 10/10 UAT tests passed

- **Phase 16 — Billing Agent Implementation (complete):**
  - Role-based access: Patient/Nurse/Provider READ, Staff/Admin FULL
  - Backend billing tools: `get_invoice_status`, `get_payment_history`, `verify_insurance`, `create_invoice_draft`, `process_payment`
  - Patient self-read billing: `getPatientBillingSummary()` with balance, invoices, payments
  - Staff billing copilot: `StaffBillingCopilotSidebar` for admin/fulfillment personas
  - Full test coverage: 15/15 tests passing
  - All TypeScript checks pass

- **Phase 17 — Compliance Agent Implementation (complete):**
  - Role-based access: Provider READ, Admin FULL
  - Backend compliance tools (6 total): `get_compliance_report`, `get_consent_audit_log`, `verify_dpdp_compliance`, `check_abdm_status`, `generate_compliance_report`, `run_compliance_audit`
  - Compliance audit logging: Extended `audit.go` with compliance mutation tracking
  - Provider compliance copilot: `ProviderComplianceCopilotSidebar` with consent status, DPDP indicators, ABDM status
  - Admin compliance dashboard: Full dashboard at `/compliance` with metrics, DPDP panel, ABDM panel, audit report generator
  - tRPC compliance router: Read endpoints (provider/admin), Admin-only mutations (tenantOverview, runAudit, generateReport, auditHistory)
  - Schema updates: `ConsentStatus`, `DPDPCompliance`, `ABDMStatus`, `PatientComplianceSummary` in api-client
  - Access contract tests: 5 test functions covering role matrix (Provider READ / Admin FULL)
  - Full test coverage: 25/25 UAT tests passing
  - TypeScript: All checks pass

- **Phase 18 — Mobile & Compliance Enhancement (complete):**
  - Mobile patient compliance view: DPDP right to access in mobile app (`apps/mobile-patient/src/app/compliance.tsx`)
  - Mobile patient billing view: Invoice/payment summary in mobile app (`apps/mobile-patient/src/app/billing.tsx`)
  - Automated compliance alerts: Daily scans, alert configuration, resolution workflow (`compliance_alerts.go`, `AlertConfiguration.tsx`)
  - Scheduled audits and reports: Daily/weekly/monthly automation with management UI (`compliance_scheduler.go`, `ScheduleManager.tsx`, `ScheduledReports.tsx`)
  - Database: 2 new migrations (`020_compliance_alerts.sql`, `021_compliance_scheduler.sql`)
  - tRPC: Extended compliance router with alerts, schedules, and job execution endpoints
  - UAT: 10/10 tests passed, CI fully green (PR #4)
  - Status: All 3 waves complete (18-01, 18-02, 18-03)

### Remaining work
- **Milestone v2.16 complete** — all 18 phases done, ready for `/gsd:complete-milestone`
- **Phase 11 device testing:** Test voice flow on physical device with development build (Expo Go unsupported)
- **Phase 11 infra:** Add `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` to GitHub Secrets and K8s secrets after LiveKit Cloud setup
- **Production deploy:** Trigger `deploy-production` workflow (uses staging cluster's `apps-production` namespace). Separate DOKS cluster deferred until first hospital goes live.
- **Mobile EAS:** Store submit credentials (needs Apple/Google accounts) — **blocked**
- **OpenFGA enforce:** **blocked** — no OpenFGA server is deployed (verified 2026-03-18: no OpenFGA pods on DOKS, no container on VPS, no `OPENFGA_*` env vars in web container). Current state: web app has no OpenFGA config, so `authorizeAccess()` falls back to allow-all in shadow mode. Switching to `enforce` without a server would deny all requests. Prerequisites before enforce rollout: (1) deploy OpenFGA server on DOKS, (2) create store + publish authorization model from `config/openfga/`, (3) write tuple data for tenant memberships, (4) set `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID` on web container, (5) run shadow mode with observability, (6) then follow `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`

## Infrastructure & CI/CD (Verified 2026-03-18)

### Hosting Split
| What | Where |
|------|-------|
| Web App (Next.js) | Hostinger VPS Docker at `omni.khanect.com` |
| Domain & DNS | Hostinger |
| CI Runners + Monitoring | Hostinger VPS |
| Backend (Go Encore) | DigitalOcean DOKS BLR1 (`apps-staging` namespace) |
| Supabase Services | DigitalOcean DOKS BLR1 (`supabase` namespace) — GoTrue, PostgREST, Realtime, Kong at `db.khanect.com` |
| PostgreSQL (CNPG) | CloudNativePG in-cluster on DOKS BLR1 — PG 16, 10Gi data + 2Gi WAL, 9 databases (8 Encore + 1 Supabase) |
| Redis (In-cluster) | DOKS BLR1 (`data` namespace) — Bitnami Redis 7.4 StatefulSet |

### DigitalOcean DOKS (khanect-omni-staging)
- **Cluster ID:** `333fde02-fa8d-421a-9df6-245640e1fb11`
- **Region:** BLR1 (Bangalore) — DPDP compliance
- **K8s Version:** 1.32.13
- **System Node:** 1x s-2vcpu-4gb (auto-scale 1-1)
- **App Node:** 1x s-4vcpu-8gb (auto-scale 1-2)
- **VPC:** `khanect-omni-staging-vpc` (10.10.0.0/16)
- **Container Registry:** `khanect-omni` (starter tier)
- **Firewall:** HTTP/HTTPS open, SSH restricted
- **Managed Redis:** Disabled for testing (BLR1 supports Valkey, not Redis — enable in `infra/terraform/redis.tf`)
- **Spaces:** Disabled for testing (needs Spaces access keys — enable in `infra/terraform/spaces.tf`)
- **CloudNativePG:** PG 16 in-cluster (replaces DO Managed PG), 10Gi data + 2Gi WAL on do-block-storage, 10 databases (agent, abdm, appointments, auth, billing, inventory, jobs, patients, reports, supabase_web), 3 users (encore_backend, supabase_services, postgres), 3 Supabase roles (anon, authenticated, service_role). All Encore + Supabase migrations applied, JWT keys generated.
- **In-cluster Redis:** Redis 7.4-alpine StatefulSet in `data` namespace, 2Gi PVC, password-authenticated via `redis-credentials` secret
- **Supabase Services:** GoTrue + PostgREST + Realtime + Kong in `supabase` namespace, exposed via `db.khanect.com`
- **Terraform:** `infra/terraform/testing.tfvars` for staging; `database.tf` commented out (using CloudNativePG instead)
- **K8s manifests:** `infra/k8s/base/` (core) + `infra/k8s/supabase/` (Supabase services) + `infra/k8s/overlays/production/` (1 replica, rolling update for demo)
- **kubectl context:** `do-blr1-khanect-omni-staging`

### Hostinger VPS (srv1222580 / 194.164.149.3)
- **VM ID:** 1222580, Project: `github-runner-khanect-omni-v2`
- **OS:** Ubuntu 24.04.4 LTS (Kernel 6.8.0-106-generic)
- **Specs:** 8GB RAM, 96GB disk (15% used), KVM virtualization
- **Swap:** 4GB configured for OOM protection
- **SSH Access:** `ssh -i ~/.ssh/codex-hostinger-admin root@194.164.149.3`

### Docker Containers (All Healthy)
| Container | Status | Purpose |
|-----------|--------|---------|
| `github-runner-omni` | 🟢 Up | Khanect-OMNI CI runner (v2.332.0) - 3GB RAM |
| `github-runner-omni-2` | 🟢 Up | Khanect-OMNI CI runner (v2.332.0) - 3GB RAM |
| `github-runner-web` | 🟢 Up | Khanect-web CI runner (v2.332.0) |
| `github-runner-eventconnect` | 🟢 Up | EventConnect CI runner (v2.332.0) |
| `omni-api` | 🟢 Up | API service (port 4000) |
| `agno-app` | 🟢 Up | Agno app (port 8000) |
| `grafana` | 🟢 Up | Monitoring dashboard (port 3000) |
| `prometheus` | 🟢 Up | Metrics collection (port 9090) |
| `cadvisor` | 🟢 Up | Container metrics (port 8080) |
| `khanect-web` | 🟢 Up | Next.js web app (port 3000, Traefik-routed) |
| `edge-traefik` | 🟢 Up | Reverse proxy (ports 80/443) |

### GitHub Self-Hosted Runners (All Online)
| Repository | Runner Name | Status | Memory | Labels |
|------------|-------------|--------|--------|--------|
| Khanect-OMNI | `hostinger-khanect-omni` | 🟢 Online | 3GB | `self-hosted`, `Linux`, `X64`, `khanect-omni`, `v11`, `hostinger` |
| Khanect-OMNI | `hostinger-khanect-omni-2` | 🟢 Online | 3GB | `self-hosted`, `Linux`, `X64`, `khanect-omni`, `v11` |
| khanect-web | `hostinger-khanect-web` | 🟢 Online | 1GB | `self-hosted`, `Linux`, `X64`, `khanect-omni`, `v11` |
| eventconnect | `hostinger-eventconnect` | 🟢 Online | 1GB | `self-hosted`, `Linux`, `X64`, `khanect-omni`, `v11` |

### CI/CD Performance (Optimized 2026-03-14)

| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| **Total CI Time** | ~28 min | ~12 min | **-57%** |
| **Build Job** | ~15 min | ~6 min | **-60%** |
| **Runner Memory** | 2GB × 3 (OOM kills) | 3GB × 2 (stable) | **Reliable** |
| **NX Affected** | Build all | Build changed only | **Smart** |

#### Optimizations Applied
- **NX Affected:** Only builds projects that changed (PR: compare to base branch, Push: compare to HEAD~1)
- **Next.js Build Cache:** Persists `.next/cache` between runs
- **node_modules Cache:** Cached for faster installs
- **Parallel Shared Builds:** `@khanect/shared` and `@khanect/api-client` build simultaneously
- **Turbopack Enabled:** `NEXT_TURBO=1` for faster compilation
- **No Source Maps:** `NEXT_GENERATE_SOURCEMAP=false` in CI
- **Memory Tuning:** 2.5GB Node.js heap, 2 workers, 4GB system swap

#### Shared Docker Volumes (Cross-Runner Caching)
- `pnpm-store` (/root/.local/share/pnpm/store) - 1.7GB+ cached packages
- `nx-cache` (/tmp/nx-cache) - Build artifact caching
- `ci-toolcache` (/opt/hostedtoolcache) - GitHub Actions tool cache

### CI/CD Workflows
- **CI workflow:** Runs on self-hosted runners with affected detection - lint, typecheck, build, test, Backend (Encore)
- **Node.js 24:** All workflows set `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24=true` to fix GitHub Actions deprecation warnings
- **Check Status:** `gh run list --limit 3` or `bash scripts/check-ci.sh`
- **Deploy Staging:** `encore build docker --config infra-config` → DOCR → DOKS. Requires secrets: `DIGITALOCEAN_ACCESS_TOKEN`, `DOKS_CLUSTER_ID`, `ENCORE_AUTH_KEY`, `MANAGED_PG_PASSWORD`, `REDIS_PASSWORD`, `ABDM_CLIENT_ID`, `ABDM_CLIENT_SECRET`, `ABDM_CALLBACK_KEY` (all configured)
- **Deploy Production:** Manual `workflow_dispatch` with confirmation gate. Requires `DOKS_CLUSTER_ID_PROD`, `MANAGED_PG_PASSWORD_PROD`, `REDIS_PASSWORD_PROD` secrets. Workflow + K8s overlay ready.
- **Deploy Web to VPS:** `omni.khanect.com` — Docker build on VPS via `infra/docker/docker-compose.web.yml` + Traefik routing with Let's Encrypt TLS

### Known tech debt
- **OpenFGA server not deployed** — no OpenFGA instance exists on DOKS or VPS; web app runs in unconfigured shadow fallback (allow-all). Repo owns model at `config/openfga/` but publish, tuple sync, and server deploy are all pending
- Some live routes remain intentionally outside the OpenFGA surface (`mobile.upload.status`, schedule list endpoints), while patient self-read/edit is intentionally out of the active route surface, so docs and rollout checks must stay precise
- The first staging `enforce` attempt should follow `.planning/phases/02-openfga-enforce-rollout/`, not ad hoc interpretation of older parity notes
- `packages/api-client` validates the shared mobile contract through typecheck/build and downstream app tests, but still lacks dedicated runtime unit coverage
- Staging deploy workflow is fully operational (CloudNativePG, K8s manifests, infra-config, GitHub Secrets, migrations, JWT keys, cert-manager, TLS ingress, DNS, network policies, Redis password, Kong API keys all done)
- Encore Cloud auto-deploy disabled (manual only) — self-hosted via DOKS; Encore Cloud test env has migration ordering issue (`tenants` table) but doesn't affect self-hosted deploys
- Supabase migration to self-hosted: Complete — PG roles, shared migrations (9/9), JWT keys, cert-manager, TLS ingress at `db.khanect.com`, network policies all operational

## Secret Management

### Local Development

Create `.env.local` from template:
```bash
cp .env.example .env.local
```

**Required secrets for local dev:**

| Variable | Get From | File |
|----------|----------|------|
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard > Settings > API | `.env.local` |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Console > REST API | `.env.local` |

**Public values (already in `.env.example`):**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Production Secrets

| Environment | Location | How to Update |
|-------------|----------|---------------|
| **CI/CD** | GitHub Secrets | Settings > Secrets and variables > Actions |
| **DOKS (Backend)** | K8s Secrets | `kubectl patch secret` or deployment workflow |
| **VPS (Web)** | File on server | SSH to `root@194.164.149.3`, edit `/opt/khanect/.env.production` |

### Rotating Secrets

**If a secret is compromised:**
1. Generate new secret at source (Supabase, Upstash, etc.)
2. Update GitHub Secrets (if used in CI/CD)
3. Update K8s Secrets (for DOKS): `kubectl patch secret <name> -n <namespace>`
4. Update VPS file (for Hostinger): SSH and edit
5. Update local `.env.local`
6. Restart/redeploy services

**Never commit `.env.local` to git** - it's gitignored by default.

## Commands

```bash
# Development
pnpm nx run web:dev                              # Web app
pnpm nx run mobile-patient:dev                   # Patient mobile
pnpm nx run mobile-staff:dev                     # Staff mobile
cd services/backend && encore run                # Go backend + AI agent APIs

# CI/CD Verification
gh run list --limit 3                            # Check latest CI runs
gh run watch <run-id>                            # Watch live CI progress
bash scripts/check-ci.sh                         # Quick CI status check

# Strict gate (full verification)
pnpm nx run-many -t lint,typecheck,test,build --all

# Release readiness (report or fail on blocked prereqs)
pnpm run preflight:release
pnpm run preflight:release:strict

# Web runtime preflight
pnpm run preflight:web-runtime

# Web audits (from apps/web directory)
pnpm run lint:layout                             # Check 16px spacing compliance
pnpm run audit:shadcn                            # Check shadcn/ui compliance
pnpm run audit:hardcoded                         # Find hardcoded values

# Go
cd services/backend && go test ./...
```

### Root scripts

| Script | Purpose |
|---|---|
| `scripts/check-ci.sh` | Quick CI status check after push |
| `scripts/preflight-release-readiness.mjs` | OpenFGA + mobile release blockers |
| `scripts/preflight-web-runtime.mjs` | Web runtime verification |
| `scripts/run-web-command.mjs` | Resolves Next CLI or pnpm execution for web targets in local and CI environments |
| `scripts/run-go-command.mjs` | Resolves Go for backend targets |
| `scripts/lib/load-web-env.mjs` | Env resolution helper |
| `scripts/lib/release-readiness.mjs` | Release readiness logic |
| `scripts/sync-agent-configs.{sh,ps1}` | Agent config sync (cross-platform) |
| `scripts/sync-agents.js` | Agent sync orchestrator |
| `scripts/build-hostinger.mjs` | Direct build script (bypasses pnpm/nx), used by VPS Docker builds |

### Current web verification commands

```bash
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web exec next typegen
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build
```

### Test expectations
- **web:** 45 Vitest files / 242 tests currently pass, including dashboard, provider, settings, routing, security, token, schedule, fulfillment, statistics, and compliance coverage
- **mobile-patient:** 2 test files / 6 tests (sync worker replay, reconciliation telemetry)
- **mobile-staff:** 4 test files / 35 tests (token storage, sync worker, replay, reconciliation telemetry)
- **shared:** 4 test files (validators, env-loader, web-command-env, release-readiness)
- **backend Go:** 16 test files across domain services + 15 agent test files (30+ tests covering config, tokens, intent classification, pipeline, WAV helpers, agent lifecycle, billing access, compliance access)
- All should pass clean

## Conventions

- **Commits:** Conventional commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) with scope
- **Toolchain:** pnpm + Nx - do not use Bun. `bun.lock` is gitignored.
- **Build outputs:** `packages/*/dist/` is gitignored (Nx rebuilds). Encore-generated files (`encore.gen.go`, `.encore/`) are also gitignored.
- **API:** App traffic goes through `/api/trpc`; AI compatibility endpoints exposed from Go under `/api/ai/*` including `POST /api/ai/voice/token` (LiveKit voice gateway)
- **Auth flow:** Edge middleware parses JWT -> tRPC context resolves user -> `roleProcedure` gates -> service module runs `authorizeAccess()` for fine-grained checks
- **OpenFGA modes:** `OPENFGA_ENFORCEMENT_MODE` = `disabled` | `shadow` | `enforce`
- **Feature modules:** `apps/web/src/features/` organizes UI by domain (auth, billing, dashboard, documents, facilities, fulfillment, patients, provider, schedule, settings, statistics)
- **Service modules:** `apps/web/src/lib/` holds cross-cutting logic (auth, errors, mobile, schedule, etc.)
- **Error handling:** `apps/web/src/lib/errors/` provides SafeMessage pattern, error boundaries, correlation IDs, and retry utilities
- **Current web UI system:** shadcn/base-nova registry setup, Base UI-backed local primitives, Phosphor icon wrapper, and semantic OKLCH theme tokens with `emerald`, `sky`, and `teal` runtime variants
- **Agent adapters:** Domain services expose `agent_adapter.go` for cross-service integration with the agent service
- **Release preflight:** `pnpm run preflight:release` reports repo-owned OpenFGA/mobile release blockers without requiring secrets in git
- **Docs usage:** Use `docs/reference/` for UI and design-system work, `.planning/codebase/` for architecture, `docs/auth/` and `docs/security/` for operational concerns

## Hard Rules

### Compliance
- **DPDP Act 2023:** All patient data must stay in India (DigitalOcean BLR1)
- **ABDM:** Health data exchange via ABHA IDs, consent management, FHIR R4
- **Multi-tenant:** Hospital-level RLS isolation, never cross tenant boundaries
- **Audit logging:** All data access logged with correlation IDs

### Verification Before Done
- Never claim work is complete without running the relevant verification commands (tests, typecheck, lint, build)
- Diff behavior between main and your changes when relevant
- For non-trivial changes, pause and ask: "is there a more elegant way?" before presenting
- For web-only batches, use `pnpm --filter @khanect/web run lint`, `pnpm --filter @khanect/web exec next typegen; pnpm --filter @khanect/web run typecheck`, `pnpm --filter @khanect/web exec vitest run`, and `pnpm --filter @khanect/web run build`

### What NOT to Do
- Never bypass tenant isolation - all queries MUST go through RLS
- Never expose internal error details to clients - use SafeMessage pattern
- Never store secrets in code - use environment variables
- Never skip JWT validation in API routes
- Never mix tenant data across requests
- Never commit `.env` files or API keys
