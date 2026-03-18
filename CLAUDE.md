# CLAUDE.md - Khanect Omni Health

> Claude Code project instructions. Automatically loaded into context.

## Project Overview

Multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Monorepo with TypeScript clients and a Go Encore backend that also owns the AI compatibility surface.

**Codebase docs:** `.planning/codebase/` (5,188 lines total - refreshed 2026-03-16)
| Document | Lines | Purpose |
|----------|-------|---------|
| `STACK.md` (473) | Technology stack, frameworks, dependencies |
| `INTEGRATIONS.md` (658) | External APIs, databases, auth, monitoring |
| `ARCHITECTURE.md` (842) | System patterns, layers, data flows, abstractions |
| `STRUCTURE.md` (853) | Directory layout, file locations, naming conventions |
| `CONVENTIONS.md` (846) | Coding standards, error handling, imports |
| `TESTING.md` (967) | Test frameworks, patterns, coverage gaps |
| `CONCERNS.md` (549) | Tech debt, security, performance, known issues |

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
- **AI:** Go `agent` service inside the Encore backend (`services/backend/agent/`) using Genkit v1.4.0
- **Database:** CloudNativePG (PG 16) in-cluster on DOKS BLR1 — 8 Encore databases + 1 Supabase web database; self-hosted Supabase services (GoTrue, PostgREST, Realtime, Kong) on DOKS; 28 shared migrations in `supabase/migrations/` plus per-service Encore migrations
- **Auth:** OpenFGA fine-grained authorization with repo-owned model at `config/openfga/`

### Key file locations

| What | Where |
|---|---|
| tRPC routers | `apps/web/src/server/trpc/routers/{schedule,mobile,abdm}.ts` |
| tRPC context | `apps/web/src/server/trpc/context.ts` - provides `supabase`, `userId`, `tenantId`, `role`, `patientId` |
| Feature modules | `apps/web/src/features/{auth,billing,dashboard,documents,facilities,fulfillment,patients,provider,schedule,settings,statistics}/` |
| Service modules | `apps/web/src/lib/{abdm,auth,compliance,config,errors,jobs,mobile,notifications,observability,redis,schedule,supabase,trpc}/` |
| OpenFGA auth | `apps/web/src/lib/auth/openfga.ts` - `authorizeAccess()` |
| OpenFGA model | `config/openfga/authorization-model.fga` + `config/openfga/lifecycle.json` |
| Role capabilities | `apps/web/src/lib/auth/role-capabilities.ts` - role sets + guards |
| Error handling | `apps/web/src/lib/errors/` - SafeMessage, correlation IDs, boundaries, retry |
| Input schemas | `packages/api-client/src/schemas.ts` - Zod schemas for all tRPC procedures |
| Mobile contract | `packages/api-client/src/mobile-contract.ts` - typed shared tRPC contract |
| Shared package | `packages/shared/` - validators, env loaders, constants, types, Supabase helpers |
| Agent service | `services/backend/agent/` (22 Go files + 14 test files) |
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

## Current State (2026-03-18)

Phases 1-7 complete. Phase 6 infrastructure provisioned: Managed PostgreSQL on DO BLR1 (DPDP compliant), in-cluster Redis, self-hosted Supabase services (GoTrue, PostgREST, Realtime, Kong) on DOKS, Encore infra-config template with CI/CD integration. The Go `agent` service serves Retell-compatible `/api/ai/*` endpoints. OpenFGA parity gaps are closed. Mobile apps use typed shared contract. **CI/CD fully optimized** - 57% faster builds with NX affected. Recent work:

- shared admin/provider dashboard control-tower UI
- mock-data adapters for dashboard development
- shadcn/Base UI token cleanup across dashboard, patients, schedule, statistics, settings, billing, fulfillment, and marketing
- route prop contract fixes for Next.js 16 page typing
- lint warning cleanup for the web target
- **Supported-latest dependency refresh** (PR #2): React 19.2.4, tRPC ^11.12.0, Supabase ^2.99.0, Expo ~55.0.5, Sentry ^10.43.0, recharts ^3.8.0
- **Repo gitignore cleanup:** `bun.lock` untracked (project uses pnpm), `packages/*/dist/` untracked (Nx rebuilds), encore generated files and local tooling files ignored
- **CI/CD Optimization:** 2 runners × 3GB, NX affected builds, caching, 12min total (was 28min)
- **DOKS BLR1 provisioned:** K8s cluster `khanect-omni-staging` live with 2 nodes (system s-2vcpu-4gb + app s-4vcpu-8gb), VPC, container registry, firewall
- **Web deployed to VPS Docker:** `omni.khanect.com` live via Docker on Hostinger VPS with Traefik reverse proxy, Let's Encrypt TLS, standalone Next.js build, real Supabase credentials baked into client bundle
- **Staging deploy pipeline live:** Automated Encore migrations (8 databases), Supabase shared migrations (9 to `supabase_web`), JWT key generation, and backend rollout — all in `deploy-staging.yaml`
- **Full staging infra operational:** cert-manager + TLS ingress (`db.khanect.com`, `api.khanect.com`), DNS, network policies (fixed namespace selectors + ACME solver), web compose pointed at self-hosted Supabase
- **Kong API gateway fixed:** Real JWT anon/service_role keys replacing placeholders, web rebuilt with self-hosted anon key
- **Redis password synced:** K8s secret + GitHub secret consistent, Redis authenticated
- **DOCR push auth fixed:** `doctl registry login` only (no `docker login` overwrite)
- **Encore app ID corrected:** `khanect-backend-66p2` matches Encore Cloud dashboard, CI backend tests passing
- **Production deploy workflow ready:** `deploy-production.yaml` (manual trigger + confirmation) deploys to `apps-production` namespace on the same staging DOKS cluster — no separate production cluster (demo setup, scale up when first hospital goes live)
- **Encore Cloud auto-deploy disabled:** Switched to manual — self-hosted on DOKS via GitHub Actions
- **PostgREST role grant fixed:** `GRANT anon, authenticated, service_role TO supabase_services;` added to CNPG bootstrap SQL, migration script, and applied on live cluster. PostgREST verified working: Kong → PostgREST → `SET ROLE anon` → RLS query returns data. Also fixed `supabase_services` password mismatch and cleaned up 15 stale ReplicaSets in supabase namespace.
- **JWT keys aligned:** Kong consumer credentials, web app, and PostgREST all use keys from `supabase-jwt` K8s secret. Full E2E verified: web (omni.khanect.com) → Kong apikey → PostgREST JWT → SET ROLE → RLS query → 200 OK
- **Deploy staging optimized:** Added path filter (only backend/infra/migration changes trigger deploy), `doctl registry docker-config --read-write` for reliable DOCR push (bypasses credential helpers), and fixed DO API token scope (was read-only, now read+write)
- **Production simplified to shared cluster:** Tore down separate production DOKS cluster (droplet limit = 3), production now deploys to `apps-production` namespace on staging cluster. Separate cluster deferred until first hospital goes live.

### Remaining work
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
- **web:** 39 Vitest files / 218 tests currently pass, including dashboard, provider, settings, routing, security, token, schedule, fulfillment, and statistics coverage
- **mobile-patient:** 2 test files (sync worker replay, reconciliation telemetry)
- **mobile-staff:** 4 test files (token storage, sync worker, replay, reconciliation telemetry)
- **shared:** 4 test files (validators, env-loader, web-command-env, release-readiness)
- **backend Go:** 16 test files across domain services + 14 agent test files
- All should pass clean

## Conventions

- **Commits:** Conventional commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) with scope
- **Toolchain:** pnpm + Nx - do not use Bun. `bun.lock` is gitignored.
- **Build outputs:** `packages/*/dist/` is gitignored (Nx rebuilds). Encore-generated files (`encore.gen.go`, `.encore/`) are also gitignored.
- **API:** App traffic goes through `/api/trpc`; AI compatibility and Retell endpoints are exposed from Go under `/api/ai/*`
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
