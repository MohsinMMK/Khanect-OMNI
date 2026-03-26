# CLAUDE.md - Khanect Omni Health

> Claude Code project instructions. Automatically loaded into context.

## Project Overview

Multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Monorepo with TypeScript clients and a Go Encore backend that also owns the AI compatibility surface.

**Codebase docs:** `.planning/codebase/` (3,300 lines — refreshed 2026-03-23)
`STACK.md` · `INTEGRATIONS.md` · `ARCHITECTURE.md` · `STRUCTURE.md` · `CONVENTIONS.md` · `TESTING.md` · `CONCERNS.md`

**Project docs:** `docs/` (70 files, 5,760 lines — refreshed 2026-03-23)
- `docs/reference/` — UI/design system (color/theme, spacing, typography, components, motion, screen-specs, accessibility, frontend patterns, shadcn compliance)
- `docs/architecture/agents/` — AI agent architecture (11 docs: orchestrator, sub-agents, voice, escalation, observability, model governance)
- `docs/auth/` — authentication (architecture, api-guide, troubleshooting, security-incident)
- `docs/security/` — security (auth-configuration, OpenFGA coverage, replay-protection, secrets, tenant-isolation)
- `docs/operations/` — runbooks (ABDM callback smoke, LiveKit voice: observability, production, Android, pilot rollout)

## Architecture

```text
Client (web/mobile) -> /api/trpc -> tRPC routers -> service modules (lib/) -> Supabase + Go backend
                                      \-> /api/ai/* compatibility endpoints on the Go agent service
```

- **Web (current):** Next.js 16.2.0 (`apps/web/`) with React 19.2.4
- **Web (migrating):** TanStack Start + Vite+ (`apps/web-vite/`) — v3.0 migration target with `@khanect/data-layer`
- **Mobile:** Expo 55 / React Native 0.83.2 — patient (`apps/mobile-patient/`) + staff (`apps/mobile-staff/`)
- **Backend:** Go 1.24.1 modular monolith with Encore.go v1.52.1 (`services/backend/`)
- **AI:** Go `agent` service (`services/backend/agent/`) using Genkit v1.4.0, LiveKit voice gateway (`server-sdk-go/v2`)
- **Database:** CloudNativePG (PG 16) in-cluster on DOKS BLR1 — 8 Encore databases + 1 Supabase web database; self-hosted Supabase (GoTrue, PostgREST, Realtime, Kong) on DOKS; 30 shared migrations in `supabase/migrations/`
- **Auth:** Supabase Auth (GoTrue) for JWT; OpenFGA fine-grained authorization model at `config/openfga/` (NOT deployed — allow-all fallback)

### Key file locations

| What | Where |
|---|---|
| tRPC routers | `apps/web/src/server/trpc/routers/{schedule,mobile,abdm,compliance,platform}.ts` |
| tRPC context | `apps/web/src/server/trpc/context.ts` — `supabase`, `userId`, `tenantId`, `role`, `patientId`, `isSuperAdmin` |
| Feature modules | `apps/web/src/features/{auth,billing,compliance,dashboard,documents,facilities,fulfillment,patients,platform-admin,provider,schedule,settings,statistics}/` |
| Platform admin | `apps/web/src/features/platform-admin/` — components, pages, hooks for super admin dashboard |
| Platform routes | `apps/web/src/app/(platform)/platform/{page,hospitals,users,settings}/` — separate route group |
| Service modules | `apps/web/src/lib/{abdm,auth,compliance,config,errors,jobs,mobile,notifications,observability,redis,schedule,supabase,trpc}/` |
| OpenFGA auth | `apps/web/src/lib/auth/openfga.ts` — `authorizeAccess()` |
| OpenFGA model | `config/openfga/authorization-model.fga` + `config/openfga/lifecycle.json` |
| Role capabilities | `apps/web/src/lib/auth/role-capabilities.ts` |
| Error handling | `apps/web/src/lib/errors/` — SafeMessage, correlation IDs, boundaries, retry |
| Input schemas | `packages/api-client/src/schemas.ts` |
| Mobile contract | `packages/api-client/src/mobile-contract.ts` |
| Shared package | `packages/shared/` — validators, env loaders, constants, types, Supabase helpers |
| Data layer | `packages/data-layer/` — shared tenant-safe hooks, contracts (Valibot), query keys, runtime adapters |
| Web (migrated) | `apps/web-vite/` — TanStack Start + Vite+ (v3.0 migration target) |
| Web server fns | `apps/web-vite/app/lib/server-fns/` — tenant-safe `createServerFn` with middleware |
| Web server data | `apps/web-vite/app/lib/server/` — Supabase query helpers (server-only) |
| Migrated-stack guardrail | `scripts/check-migrated-stack-validators.mjs` — no-Zod + middleware coverage |
| Agent service | `services/backend/agent/` (40 Go files + 32 test files) |
| Voice gateway | `services/backend/agent/livekit_{config,token,agent}.go`, `genkit_voice_pipeline.go` |
| Agent adapters | `services/backend/{appointments,patients,jobs}/agent_adapter.go` |
| DB migrations | `supabase/migrations/` (33 shared) + `services/backend/*/migrations/` (per-service) |
| Encore app config | `services/backend/encore.app` (app ID: `khanect-backend-66p2`) |
| Encore infra config | `services/backend/infra-config.{staging,production}.json` (CI fills secrets via envsubst) |
| Supabase K8s | `infra/k8s/supabase/` |
| Scripts | `scripts/` — preflight, env loading, Go/web runners, agent sync, legacy Hostinger build helper |
| Infra | `infra/docker/`, `infra/k8s/`, `infra/terraform/` |

### Backend services

`auth`, `tenant`, `rbac`, `patients`, `appointments`, `billing`, `inventory`, `reports`, `abdm`, `jobs`, `security`, `observability`, `agent` — each with its own `migrations/` directory.

## Current State (2026-03-26)

**Milestone v3.0 in progress** — TanStack Start Migration + Mobile v2. Phase 24 (Vite+ Foundation) and Phase 25 (Multi-Tenant Data Layer) complete. Next: Phase 26 (File-Based Routing — 40+ routes).

**Phase 25 deliverables:** `@khanect/data-layer` package with Valibot contracts, TanStack Query hooks, `DataLayerRuntime` interface, web server functions with tenant/audit middleware, mobile runtime factory (`createMobileRuntime`), and anti-regression guardrail script.

**Prior milestones:** v2.16 shipped (18 phases), v2.17 carryover (Phases 19-21 code-complete, 22-23 not started).

**Super Admin Platform Dashboard complete** — `(platform)` route group with dedicated layout + sidebar, `platform` tRPC router using `superAdminProcedure`, cross-tenant hospital management (CRUD, activate/deactivate), cross-tenant user management, and platform overview stats.

### Remaining work / blockers
- **Voice device testing:** Voice flow needs physical device (Expo Go unsupported for WebRTC)
- **Voice infra:** Add `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` to GitHub Secrets + K8s after LiveKit Cloud setup
- **ABDM callback verification:** Needs ABDM sandbox credentials — see `docs/operations/abdm/phase-21-callback-smoke.md`
- **Production deploy:** Trigger `deploy-production` workflow (`apps-production` namespace). Separate DOKS cluster deferred until first hospital goes live.
- **Mobile EAS:** Store submit credentials (needs Apple/Google accounts) — **blocked**
- **Backend audit logging:** ✅ Implemented across all 5 domain services (DPDP compliant)
- **OpenFGA enforce:** **blocked** — no OpenFGA server deployed (no pods on DOKS, no container on VPS, no `OPENFGA_*` env vars). `authorizeAccess()` falls back to allow-all. Prerequisites: (1) deploy OpenFGA on DOKS, (2) create store + publish model, (3) write tenant membership tuples, (4) set `OPENFGA_API_URL/STORE_ID/MODEL_ID`, (5) shadow mode + observability, (6) follow `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`
- **K8s namespace mismatch:** Observability manifests target `monitoring` namespace but cluster defines `observability`

## Infrastructure & CI/CD

### Hosting Split
| What | Where |
|------|-------|
| Web App (Next.js) | DOKS BLR1 — `apps-staging` / `apps-production`, hosts `omni-staging.khanect.com` and `omni.khanect.com` |
| Domain & DNS | Hostinger |
| CI Runners + Monitoring | Hostinger VPS (`ssh -i ~/.ssh/codex-hostinger-admin root@194.164.149.3`) |
| Backend (Go Encore) | DOKS BLR1 — `apps-staging` / `apps-production`, cluster `333fde02-fa8d-421a-9df6-245640e1fb11` |
| Supabase Services | DOKS BLR1 — `supabase` namespace, exposed at `db.khanect.com` |
| PostgreSQL | CloudNativePG in-cluster, PG 16, 10 databases, kubectl context: `do-blr1-khanect-omni-staging` |
| Redis | DOKS BLR1 — `data` namespace, Redis 7.4 StatefulSet, `redis-credentials` secret |

### CI/CD
- **Runners:** 2× self-hosted on Hostinger VPS, 3GB RAM each (`hostinger-khanect-omni`, `hostinger-khanect-omni-2`)
- **NX Affected:** Only builds changed projects (PR vs base, push vs HEAD~1)
- **Check status:** `gh run list --limit 3` or `bash scripts/check-ci.sh`
- **Deploy Staging:** `encore build docker --config infra-config` → DOCR → DOKS. Secrets: `DIGITALOCEAN_ACCESS_TOKEN`, `DOKS_CLUSTER_ID`, `ENCORE_AUTH_KEY`, `MANAGED_PG_PASSWORD`, `REDIS_PASSWORD`, `ABDM_CLIENT_ID/SECRET/CALLBACK_KEY` (all configured)
- **Deploy Production:** Manual `workflow_dispatch` with confirmation gate
- **Deploy Web:** GitHub Actions on self-hosted runners build the image, patch namespace `web-env`, and roll the Kubernetes web deployment on DOKS

### Known tech debt
- OpenFGA server not deployed — allow-all fallback in production
- LiveKit runtime not deployed yet — code/config ready, infra and secrets still missing
- Platform admin feature (15 files) has zero tests
- CI allows backend test failures silently via `continue-on-error: true`
- 4 icon libraries bundled when only Phosphor is primary (bundle bloat)
- Some routes intentionally outside OpenFGA surface (`mobile.upload.status`, schedule list endpoints)
- `packages/api-client` lacks dedicated runtime unit coverage (contract validated via typecheck only)
- Encore Cloud auto-deploy disabled (manual only); Encore Cloud test env has migration ordering issue (doesn't affect self-hosted)
- `packages/data-layer` hooks.test.ts has pre-existing TS2352 readonly queryKey casts (runtime tests pass, type-only issue)

## Secret Management

**Local dev:** `cp .env.example .env.local` — needs `SUPABASE_SERVICE_ROLE_KEY` (Supabase Dashboard > Settings > API) and `UPSTASH_REDIS_REST_TOKEN` (Upstash Console).

**Production secrets locations:**
- CI/CD → GitHub Secrets
- DOKS runtime → K8s Secrets (`web-env`, service secrets, `kubectl patch secret`)
- Supabase public auth source of truth → `supabase/supabase-jwt` reconciled by `scripts/generate-supabase-jwt.sh`
- Hostinger VPS → runner-local credentials/tooling only, not the live web runtime env

**Never commit `.env.local` to git.**

## Commands

```bash
# Development
pnpm nx run web:dev
pnpm nx run web-vite:dev
pnpm nx run mobile-patient:dev
pnpm nx run mobile-staff:dev
cd services/backend && encore run

# CI verification
gh run list --limit 3
bash scripts/check-ci.sh

# Full gate
pnpm nx run-many -t lint,typecheck,test,build --all

# Release readiness
pnpm run preflight:release
pnpm run preflight:release:strict
pnpm run preflight:web-runtime

# Web audits
pnpm run lint:layout          # 16px spacing compliance
pnpm run audit:shadcn         # shadcn/ui compliance
pnpm run audit:hardcoded      # find hardcoded values

# E2E (Playwright)
pnpm --filter @khanect/web exec playwright test          # all browsers
pnpm --filter @khanect/web exec playwright test --project=chromium  # single browser
pnpm --filter @khanect/web exec playwright test e2e/auth.spec.ts    # single spec

# Go
cd services/backend && go test ./...
```

### Web verification (preferred for web-only changes)
```bash
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build
```

### Test expectations
- **web:** 57 Vitest files / 401 tests
- **web e2e:** 5 Playwright specs (auth, navigation, critical-paths, ABDM intake, ABDM consent) — Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari
- **data-layer:** 3 Vitest files / 19 tests
- **mobile-patient:** 2 files / 6 tests
- **mobile-staff:** 4 files / 35 tests
- **shared:** 4 test files
- **backend Go:** 16 domain service files + 32 agent test files

### Key scripts
| Script | Purpose |
|---|---|
| `scripts/check-ci.sh` | CI status check |
| `scripts/preflight-release-readiness.mjs` | OpenFGA + mobile release blockers |
| `scripts/preflight-web-runtime.mjs` | Web runtime verification |
| `scripts/run-web-command.mjs` | Next CLI / pnpm resolver for web targets |
| `scripts/run-go-command.mjs` | Go resolver for backend targets |
| `scripts/build-hostinger.mjs` | Legacy/manual VPS build helper; not the primary deploy path |
| `scripts/sync-agent-configs.{sh,ps1}` | Agent config sync (cross-platform) |
| `scripts/check-migrated-stack-validators.mjs` | Anti-regression: no Zod + middleware coverage in migrated stack |

## Conventions

- **Commits:** Conventional commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) with scope
- **Toolchain:** pnpm + Nx — do not use Bun. `bun.lock` is gitignored.
- **Build outputs:** `packages/*/dist/` gitignored. Encore-generated files (`encore.gen.go`, `.encore/`) gitignored.
- **API:** App traffic via `/api/trpc`; AI endpoints on Go under `/api/ai/*` (incl. `POST /api/ai/voice/token`)
- **Auth flow:** Edge middleware → JWT → tRPC context → `roleProcedure` → `authorizeAccess()`
- **OpenFGA modes:** `OPENFGA_ENFORCEMENT_MODE` = `disabled` | `shadow` | `enforce`
- **UI system:** shadcn/base-nova registry, Base UI primitives, Phosphor icons, semantic OKLCH tokens (`emerald`, `sky`, `teal` variants)
- **Error handling:** SafeMessage pattern, error boundaries, correlation IDs, retry utilities in `apps/web/src/lib/errors/`
- **Docs usage:** `docs/reference/` for UI/design, `.planning/codebase/` for architecture, `docs/auth/` + `docs/security/` for ops, `docs/architecture/agents/` for AI agent system, `docs/operations/` for runbooks

## Hard Rules

### Compliance
- **DPDP Act 2023:** All patient data must stay in India (DOKS BLR1)
- **ABDM:** Health data exchange via ABHA IDs, consent management, FHIR R4
- **Multi-tenant:** Hospital-level RLS isolation — never cross tenant boundaries
- **Audit logging:** All data access logged with correlation IDs (NOTE: backend audit logging is currently stubbed — web-side `logAuditEvent()` works but only fires from OpenFGA observability which is inert)

### Verification Before Done
- Always run relevant verification commands before claiming work complete
- For web-only changes use the `--filter @khanect/web` commands above

### What NOT to Do
- Never bypass tenant isolation — all queries MUST go through RLS
- Never expose internal error details to clients — use SafeMessage pattern
- Never store secrets in code
- Never skip JWT validation in API routes
- Never mix tenant data across requests
- Never commit `.env` files or API keys
