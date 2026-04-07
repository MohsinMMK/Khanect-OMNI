# CLAUDE.md - Khanect Omni Health

> Claude Code project instructions. Automatically loaded into context.

## Project Overview

Multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Monorepo with TypeScript clients and a Go Encore backend that also owns the AI compatibility surface.

**Codebase docs:** `.planning/codebase/` (refreshed 2026-04-08)
`STACK.md` Â· `INTEGRATIONS.md` Â· `ARCHITECTURE.md` Â· `STRUCTURE.md` Â· `CONVENTIONS.md` Â· `TESTING.md` Â· `CONCERNS.md`

**Project docs:** `docs/` (70 files, 5,760 lines)
- `docs/reference/` â€” UI/design system (color/theme, spacing, typography, components, motion, screen-specs, accessibility, frontend patterns, shadcn compliance)
- `docs/architecture/agents/` â€” AI agent architecture (11 docs: orchestrator, sub-agents, voice, escalation, observability, model governance)
- `docs/auth/` â€” authentication (architecture, api-guide, troubleshooting, security-incident)
- `docs/security/` â€” security (auth-configuration, OpenFGA coverage, replay-protection, secrets, tenant-isolation)
- `docs/operations/` â€” runbooks (ABDM callback smoke, LiveKit voice: observability, production, Android, pilot rollout)

## Architecture

```text
Client (web/mobile) -> Server Functions -> Supabase + Go backend
                        \-> /api/ai/* endpoints on Go agent service
```

- **Web:** TanStack Start + Vite+ (`vp`) + React 19 (`apps/web-vite/`) â€” sole supported web surface
  - `vite` is aliased to `@voidzero-dev/vite-plus-core` via pnpm overrides to prevent module-identity mismatches that break the TanStack Start dev server (`Cannot GET /`)
  - **Run Vite+ tools through `vp`:** from `apps/web-vite/` use `cd apps/web-vite; pnpm exec vp --help` to discover commands. Do not assume standard `vite` or `vitest` CLI behavior
  - **VP CLI scripts:** `fmt` (formatting), `staged` (staged file checking), `analyze` (bundle visualization)
  - `__root.tsx` must render the full HTML document shell with `<HeadContent />` and `<Scripts />`
  - `src/client.tsx` hydrates the entire `document` using `StartClient` from `@tanstack/react-start/client`; do not use `createRoot(document.getElementById(“root”))`
  - **TanStack CLI:** run `cd apps/web-vite; pnpm exec tanstack --help` for TanStack-specific commands
  - **TanStack versions pinned:** react-router 1.168.10, react-start 1.167.16, router-plugin 1.167.12, devtools 1.166.11
  - **Router performance:** `defaultPreload: “intent”`, `defaultPreloadStaleTime: 30s`, `ContentSkeleton` as `defaultPendingComponent`
  - **Build optimization:** Vendor chunk splitting (react, tanstack, base-ui, recharts, phosphor, livekit, supabase), brotli+gzip compression, lazy-loaded devtools (production tree-shaken)
  - **Preconnect:** DNS prefetch + preconnect hints for `db.khanect.com` in `__root.tsx`
  - Layout routes with lazy children should avoid `pendingComponent` during SSR to prevent hydration mismatches
- **Mobile:** Expo 55 / React Native 0.83.2 â€” patient (`apps/mobile-patient/`) + staff (`apps/mobile-staff/`)
- **Backend:** Go 1.25 modular monolith with Encore.go v1.52.1 (`services/backend/`)
- **AI:** Go `agent` service (`services/backend/agent/`) using Genkit v1.4.0, LiveKit voice gateway (`server-sdk-go/v2`)
- **Database:** CloudNativePG (PG 16) in-cluster on DOKS BLR1 â€” 8 Encore databases + 1 Supabase web database; self-hosted Supabase (GoTrue, PostgREST, Realtime, Kong) on DOKS; 30+ shared migrations in `supabase/migrations/`
- **Auth:** Supabase Auth (GoTrue) for JWT; OpenFGA fine-grained authorization model at `config/openfga/` (env-gated; allow-all fallback until configured)

### Key codebase folders

| What | Where |
|---|---|
| Web surface | `apps/web-vite/` â€” TanStack Start + Vite + React 19 |
| Routes | `apps/web-vite/app/routes/` â€” TanStack Router file-based routing |
| Server functions | `apps/web-vite/app/lib/server-fns/` â€” `createServerFn` with tenant/audit middleware |
| Server data | `apps/web-vite/app/lib/server/` â€” Supabase query helpers (server-only) |
| Components | `apps/web-vite/app/components/` â€” shell, tables, forms, voice, ai |
| Auth | `apps/web-vite/app/lib/auth/` â€” role guards, OpenFGA client |
| Mobile patient | `apps/mobile-patient/src/app/` â€” Expo Router layouts, screens, and flows |
| Mobile staff | `apps/mobile-staff/src/app/` â€” Expo Router layouts, screens, and flows |
| Data layer | `packages/data-layer/` â€” shared tenant-safe hooks, contracts (Valibot), query keys, runtime adapters |
| API client | `packages/api-client/` â€” tRPC types, Zod schemas |
| Shared | `packages/shared/` â€” validators, env loaders, constants, types, Supabase helpers |
| UI package | `packages/ui/` â€” shadcn/ui components (see AGENTS.md for usage) |
| OpenFGA auth | `apps/web-vite/app/lib/auth/openfga-client.ts` â€” `checkAuthorization()` |
| OpenFGA model | `config/openfga/authorization-model.fga` + `config/openfga/lifecycle.json` |
| Role capabilities | `apps/web-vite/app/lib/auth/role-capabilities.ts` |
| Migrated-stack guardrail | `scripts/check-migrated-stack-validators.mjs` â€” no-Zod + middleware coverage |
| Agent service | `services/backend/agent/` â€” Genkit + LiveKit voice and chat service |
| Voice gateway | `services/backend/agent/livekit_{config,token,agent}.go`, `genkit_voice_pipeline.go` |
| Agent adapters | `services/backend/{appointments,patients,jobs}/agent_adapter.go` |
| Backend root | `services/backend/` â€” Encore app, Go services, infra config |
| DB migrations | `supabase/migrations/` (shared) + `services/backend/*/migrations/` (per-service) |
| Encore app config | `services/backend/encore.app` (app ID: `khanect-backend-66p2`) |
| Encore infra config | `services/backend/infra-config.{staging,production}.json` (CI fills secrets via envsubst) |
| Scripts | `scripts/` â€” preflight, env loading, Go/web runners, agent sync |
| Planning docs | `.planning/codebase/` â€” stack, structure, conventions, testing, concerns, integrations |
| UI docs | `docs/reference/` â€” design system, accessibility, screen specs, shadcn compliance |


### shadcn/ui Components (Monorepo)

This project uses the official shadcn/ui **monorepo pattern** with Base UI primitives (not Radix):
- Components live in `packages/ui/src/components/`
- Import from `@khanect/ui` (barrel) or `@khanect/ui/components/*` (sub-path for tree-shaking)
- **Icons:** Phosphor only (`@phosphor-icons/react`) — `lucide-react` and `@radix-ui/react-icons` removed
- Add components via CLI: `cd apps/web-vite && pnpm dlx shadcn@latest add <component>`
- See AGENTS.md for full usage details


### Backend services

`auth`, `tenant`, `rbac`, `patients`, `appointments`, `billing`, `inventory`, `reports`, `abdm`, `jobs`, `security`, `observability`, `agent` â€” each with its own `migrations/` directory.

## Current State (2026-04-08)

**Milestone v3.1 in progress** â€” Codebase Simplification. Phases 38-41 complete (shared cleanup, web surface cleanup, mobile cleanup, backend cleanup). Phase 42 (Final Simplification) ready to start.

**Enterprise optimization complete (2026-04-08):**
- Lucide icons fully migrated to Phosphor (32 files); `lucide-react` and `@radix-ui/react-icons` removed
- Vendor chunk splitting: React (178KB), Supabase (198KB), Base UI (217KB), Phosphor (253KB), Recharts (373KB), TanStack (467KB), LiveKit (521KB isolated to voice page)
- Brotli+gzip pre-compression via `vite-plugin-compression2`
- Router preloading on intent with `ContentSkeleton` pending component
- TanStack Router devtools lazy-loaded (production tree-shaken)
- TanStack versions pinned to prevent cross-version issues
- `packages/ui` sub-path exports for tree-shaking granularity
- VP CLI scripts: `fmt`, `staged`, `analyze`

**Prior milestones:** v2.16 shipped (18 phases), v2.17 carryover (Phases 19-21 code-complete, 22-23 not started).

**Super Admin Platform Dashboard complete** â€” `_platform` route group with dedicated layout + sidebar, cross-tenant hospital management (CRUD, activate/deactivate), cross-tenant user management, and platform overview stats.

### Remaining work / blockers
- **Voice device testing:** Voice flow needs physical device (Expo Go unsupported for WebRTC)
- **Voice infra:** Add `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` to GitHub Secrets + K8s after LiveKit Cloud setup
- **ABDM callback verification:** Needs ABDM sandbox credentials â€” see `docs/operations/abdm/phase-21-callback-smoke.md`
- **Production deploy:** Trigger `deploy-production` workflow (`apps-production` namespace). Separate DOKS cluster deferred until first hospital goes live.
- **Mobile EAS:** Store submit credentials (needs Apple/Google accounts) â€” **blocked**
- **Backend audit logging:** âœ… Implemented across all 5 domain services (DPDP compliant)
- **OpenFGA enforce:** **blocked** â€” no OpenFGA server deployed (no pods on DOKS, no container on VPS, no `OPENFGA_*` env vars). `authorizeAccess()` falls back to allow-all. Prerequisites: (1) deploy OpenFGA on DOKS, (2) create store + publish model, (3) write tenant membership tuples, (4) set `OPENFGA_API_URL/STORE_ID/MODEL_ID`, (5) shadow mode + observability, (6) follow `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`
- **K8s namespace mismatch:** Observability manifests target `monitoring` namespace but cluster defines `observability`

## Infrastructure & CI/CD

### Hosting Split
| What | Where |
|------|-------|
| Web App (TanStack Start) | DOKS BLR1 â€” `apps-staging` / `apps-production`, hosts `omni-staging.khanect.com` and `omni.khanect.com` |
| Domain & DNS | Hostinger |
| CI Runners + Monitoring | Hostinger VPS (`ssh -i ~/.ssh/codex-hostinger-admin root@194.164.149.3`) |
| Backend (Go Encore) | DOKS BLR1 â€” `apps-staging` / `apps-production`, cluster `333fde02-fa8d-421a-9df6-245640e1fb11` |
| Supabase Services | DOKS BLR1 â€” `supabase` namespace, exposed at `db.khanect.com` |
| PostgreSQL | CloudNativePG in-cluster, PG 16, 10 databases, kubectl context: `do-blr1-khanect-omni-staging` |
| Redis | DOKS BLR1 â€” `data` namespace, Redis 7.4 StatefulSet, `redis-credentials` secret |

### CI/CD
- **Runners:** 2Ã— self-hosted on Hostinger VPS, 3GB RAM each (`hostinger-khanect-omni`, `hostinger-khanect-omni-2`)
- **NX Affected:** Only builds changed projects (PR vs base, push vs HEAD~1)
- **Check status:** `gh run list --limit 3` or `bash scripts/check-ci.sh`
- **Deploy Staging:** `encore build docker --config infra-config` â†’ DOCR â†’ DOKS. Secrets: `DIGITALOCEAN_ACCESS_TOKEN`, `DOKS_CLUSTER_ID`, `ENCORE_AUTH_KEY`, `MANAGED_PG_PASSWORD`, `REDIS_PASSWORD`, `ABDM_CLIENT_ID/SECRET/CALLBACK_KEY` (all configured)
- **Deploy Production:** Manual `workflow_dispatch` with confirmation gate
- **Deploy Web:** GitHub Actions on self-hosted runners build the image, patch namespace `web-env`, and roll the Kubernetes web deployment on DOKS

### Known tech debt
- OpenFGA server not deployed â€” allow-all fallback in production
- LiveKit runtime not deployed yet â€” code/config ready, infra and secrets still missing
- Platform admin area has targeted tests, but broader coverage is still incomplete
- CI allows backend test failures silently via `continue-on-error: true`
- Some routes intentionally outside OpenFGA surface (`mobile.upload.status`, schedule list endpoints)
- `packages/api-client` lacks dedicated runtime unit coverage (contract validated via typecheck only)
- Encore Cloud auto-deploy disabled (manual only); Encore Cloud test env has migration ordering issue (doesn't affect self-hosted)
- Toast/sonner component not yet in `packages/ui` â€” skipped due to `next-themes` dependency conflict
- `ScrollArea` in `packages/ui` is a lightweight div wrapper (Base UI lacks a scroll primitive)
- 6 pre-existing test failures (phase-30 ensureQueryData assertions + statistics fixture mismatches) â€” unrelated to optimization work

## Secret Management

**Local dev:** `cp .env.example .env.local` â€” needs `SUPABASE_SERVICE_ROLE_KEY` (Supabase Dashboard > Settings > API) and `UPSTASH_REDIS_REST_TOKEN` (Upstash Console).

**Production secrets locations:**
- CI/CD â†’ GitHub Secrets
- DOKS runtime â†’ K8s Secrets (`web-env`, service secrets, `kubectl patch secret`)
- Supabase public auth source of truth â†’ `supabase/supabase-jwt` reconciled by `scripts/generate-supabase-jwt.sh`
- Hostinger VPS â†’ runner-local credentials/tooling only, not the live web runtime env

**Never commit `.env.local` to git.**

## Commands

```bash
# Development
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

# E2E (Playwright dependency present; no committed spec suite)
pnpm --filter @khanect/web-vite exec playwright test          # when e2e specs are restored
pnpm --filter @khanect/web-vite exec playwright test --project=chromium  # single browser, when specs exist

# Go
cd services/backend && go test ./...
```

### Web verification (preferred for web-only changes)
```bash
pnpm --filter @khanect/web-vite run lint
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite exec vitest run
pnpm --filter @khanect/web-vite run build

# VP CLI utilities
cd apps/web-vite && pnpm run fmt                    # Format with VP
cd apps/web-vite && pnpm run staged                 # Check staged files
cd apps/web-vite && pnpm run analyze                # Bundle visualization
```

### Test expectations
- **web-vite:** Vitest files in `apps/web-vite/`
- **web e2e:** Playwright dependency present, but no committed spec suite checked in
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
| `scripts/run-go-command.mjs` | Go resolver for backend targets |
| `scripts/sync-agent-configs.{sh,ps1}` | Agent config sync (cross-platform) |
| `scripts/check-migrated-stack-validators.mjs` | Anti-regression: no Zod + middleware coverage in migrated stack |

## Conventions

- **Commits:** Conventional commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) with scope
- **Toolchain:** pnpm + Nx â€” do not use Bun. `bun.lock` is gitignored.
- **Build outputs:** `packages/*/dist/` gitignored. Encore-generated files (`encore.gen.go`, `.encore/`) gitignored.
- **API:** App traffic via server functions; AI endpoints on Go under `/api/ai/*` (incl. `POST /api/ai/voice/token`)
- **Auth flow:** Server function middleware (jwtInterceptorMiddleware → tenantFunctionMiddleware) → JWT validation → tenant context → authorization. Note: jwtInterceptorMiddleware is required for cross-origin auth (localhost:3000 → db.khanect.com) â†’ JWT â†’ tenant context â†’ authorization
- **OpenFGA modes:** `OPENFGA_ENFORCEMENT_MODE` = `disabled` | `shadow` | `enforce`
- **Icons:** Phosphor only (`@phosphor-icons/react`) via `createIcon()` factory in `app/components/icons/phosphor.tsx` — no Lucide or Radix icons
- **UI system:** shadcn/base-nova registry, Base UI primitives, Phosphor icons, semantic OKLCH tokens (`emerald`, `sky`, `teal` variants)
- **Build:** Vendor chunk splitting (7 chunks), brotli+gzip compression, lazy devtools, intent preloading
- **Error handling:** SafeMessage pattern, error boundaries, correlation IDs, retry utilities
- **Docs usage:** `docs/reference/` for UI/design, `.planning/codebase/` for architecture, `docs/auth/` + `docs/security/` for ops, `docs/architecture/agents/` for AI agent system, `docs/operations/` for runbooks

## Hard Rules

### Compliance
- **DPDP Act 2023:** All patient data must stay in India (DOKS BLR1)
- **ABDM:** Health data exchange via ABHA IDs, consent management, FHIR R4
- **Multi-tenant:** Hospital-level RLS isolation â€” never cross tenant boundaries
- **Audit logging:** All data access logged with correlation IDs

### Verification Before Done
- Always run relevant verification commands before claiming work complete
- For web-only changes use the `--filter @khanect/web-vite` commands above

### What NOT to Do
- Never bypass tenant isolation â€” all queries MUST go through RLS
- Never expose internal error details to clients â€” use SafeMessage pattern
- Never store secrets in code
- Never skip JWT validation in API routes
- Never mix tenant data across requests
- Never commit `.env` files or API keys
