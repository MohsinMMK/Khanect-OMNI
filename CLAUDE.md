# CLAUDE.md - Khanect Omni Health

> Claude Code project instructions. Automatically loaded into context.

## Project Overview

Multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Monorepo with TypeScript clients and a Go Encore backend that also owns the AI compatibility surface.

**Codebase docs:** `.planning/codebase/` (refreshed 2026-04-14)
`STACK.md` · `INTEGRATIONS.md` · `ARCHITECTURE.md` · `STRUCTURE.md` · `CONVENTIONS.md` · `TESTING.md` · `CONCERNS.md`

**Project docs:** `docs/` (70 files, 5,760 lines)
- `docs/reference/` — UI/design system (color/theme, spacing, typography, components, motion, screen-specs, accessibility, frontend patterns, shadcn compliance)
- `docs/architecture/agents/` — AI agent architecture (11 docs: orchestrator, sub-agents, voice, escalation, observability, model governance)
- `docs/auth/` — authentication (architecture, api-guide, troubleshooting, security-incident)
- `docs/security/` — security (auth-configuration, OpenFGA coverage, replay-protection, secrets, tenant-isolation)
- `docs/operations/` — runbooks (ABDM callback smoke, LiveKit voice: observability, production, Android, pilot rollout)

## Architecture

```text
Client (web/mobile) -> Server Functions -> Supabase + Go backend
                        \-> /api/ai/* endpoints on Go agent service
```

- **Web:** TanStack Start + Vite+ (`vp`) + React 19 (`apps/web-vite/`) — sole supported web surface
  - `vite` is aliased to `@voidzero-dev/vite-plus-core` via pnpm overrides to prevent module-identity mismatches that break the TanStack Start dev server (`Cannot GET /`)
  - **Run Vite+ tools through `vp`:** from `apps/web-vite/` use `cd apps/web-vite; pnpm exec vp --help` to discover commands. Do not assume standard `vite` or `vitest` CLI behavior
  - **VP CLI scripts:** `fmt` (formatting), `staged` (staged file checking), `analyze` (bundle visualization)
  - `__root.tsx` must render the full HTML document shell with `<HeadContent />` and `<Scripts />`
  - `src/client.tsx` hydrates the entire `document` using `StartClient` from `@tanstack/react-start/client`; do not use `createRoot(document.getElementById("root"))`
  - **TanStack CLI:** run `cd apps/web-vite; pnpm exec tanstack --help` for TanStack-specific commands
  - **TanStack versions pinned:** react-router 1.168.10, react-start 1.167.16, router-plugin 1.167.12, devtools 1.166.11
  - **Router performance:** `defaultPreload: "intent"`, `defaultPreloadStaleTime: 30s`, `ContentSkeleton` as `defaultPendingComponent`
  - **Build optimization:** Vendor chunk splitting (react, tanstack, base-ui, recharts, phosphor, livekit, supabase), brotli+gzip compression, lazy-loaded devtools (production tree-shaken)
  - **Preconnect:** DNS prefetch + preconnect hints for `db.khanect.com` in `__root.tsx`
  - Layout routes with lazy children should avoid `pendingComponent` during SSR to prevent hydration mismatches
- **Mobile:** Expo 55 / React Native 0.83.2 — patient (`apps/mobile-patient/`) + staff (`apps/mobile-staff/`)
- **Backend:** Go 1.26 modular monolith with Encore.go v1.52.1 (`services/backend/`)
- **AI:** Go `agent` service (`services/backend/agent/`) using Genkit v1.4.0, LiveKit voice gateway (`server-sdk-go/v2`)
- **Database:** CloudNativePG (PG 16) in-cluster on DOKS BLR1 — 8 Encore databases + 1 Supabase web database; self-hosted Supabase (GoTrue, PostgREST, Realtime, Kong) on DOKS; 30+ shared migrations in `supabase/migrations/`
- **Auth:** Supabase Auth (GoTrue) for JWT; OpenFGA fine-grained authorization model at `config/openfga/` (env-gated; allow-all fallback until configured)

### Key codebase folders

| What | Where |
|---|---|
| Web surface | `apps/web-vite/` — TanStack Start + Vite + React 19 |
| Routes | `apps/web-vite/app/routes/` — TanStack Router file-based routing |
| Server functions | `apps/web-vite/app/lib/server-fns/` — `createServerFn` with tenant/audit middleware |
| Server data | `apps/web-vite/app/lib/server/` — Supabase query helpers (server-only) |
| Components | `apps/web-vite/app/components/` — shell, tables, forms, voice, ai |
| Auth | `apps/web-vite/app/lib/auth/` — role guards, OpenFGA client |
| Mobile patient | `apps/mobile-patient/src/app/` — Expo Router layouts, screens, and flows |
| Mobile staff | `apps/mobile-staff/src/app/` — Expo Router layouts, screens, and flows |
| Data layer | `packages/data-layer/` — shared tenant-safe hooks, contracts (Valibot), query keys, runtime adapters |
| API client | `packages/api-client/` — tRPC types, Zod schemas |
| Shared | `packages/shared/` — validators, env loaders, constants, types, Supabase helpers |
| UI package | `packages/ui/` — shadcn/ui components (see AGENTS.md for usage) |
| OpenFGA auth | `apps/web-vite/app/lib/auth/openfga-client.ts` — `checkAuthorization()` |
| OpenFGA model | `config/openfga/authorization-model.fga` + `config/openfga/lifecycle.json` |
| Role capabilities | `apps/web-vite/app/lib/auth/role-capabilities.ts` |
| Migrated-stack guardrail | `scripts/check-migrated-stack-validators.mjs` — no-Zod + middleware coverage |
| Agent service | `services/backend/agent/` — Genkit + LiveKit voice and chat service |
| Voice gateway | `services/backend/agent/livekit_{config,token,agent}.go`, `genkit_voice_pipeline.go` |
| Agent adapters | `services/backend/{appointments,patients,jobs}/agent_adapter.go` |
| Backend root | `services/backend/` — Encore app, Go services, infra config |
| DB migrations | `supabase/migrations/` (shared) + `services/backend/*/migrations/` (per-service) |
| Encore app config | `services/backend/encore.app` (app ID: `khanect-backend-66p2`) |
| Encore infra config | `services/backend/infra-config.{staging,production}.json` (CI fills secrets via envsubst) |
| Scripts | `scripts/` — preflight, env loading, Go/web runners, agent sync |
| Planning docs | `.planning/codebase/` — stack, structure, conventions, testing, concerns, integrations |
| UI docs | `docs/reference/` — design system, accessibility, screen specs, shadcn compliance |


### shadcn/ui Components (Monorepo)

This project uses the official shadcn/ui **monorepo pattern** with Base UI primitives (not Radix):
- Components live in `packages/ui/src/components/`
- Import from `@khanect/ui` (barrel) or `@khanect/ui/components/*` (sub-path for tree-shaking)
- **Icons:** Phosphor only (`@phosphor-icons/react`) — `lucide-react` and `@radix-ui/react-icons` removed
- Add components via CLI: `cd apps/web-vite && pnpm dlx shadcn@latest add <component>`
- See AGENTS.md for full usage details


### Backend services

`auth`, `tenant`, `rbac`, `patients`, `appointments`, `billing`, `inventory`, `reports`, `abdm`, `jobs`, `security`, `observability`, `agent` — each with its own `migrations/` directory.

## Current State (2026-04-14)

**Milestone v0.1 Foundation complete** — Provider clinical workspace shipped at `/provider/patients/:id` with full read/write, motion polish, command palette, keyboard shortcuts, and comprehensive tests.

**Enterprise optimization complete (2026-04-08):**
- Lucide icons fully migrated to Phosphor (32 files); `lucide-react` and `@radix-ui/react-icons` removed
- Vendor chunk splitting: React (178KB), Supabase (198KB), Base UI (217KB), Phosphor (253KB), Recharts (373KB), TanStack (467KB), LiveKit (521KB isolated to voice page)
- Brotli+gzip pre-compression via `vite-plugin-compression2`
- Router preloading on intent with `ContentSkeleton` pending component
- TanStack Router devtools lazy-loaded (production tree-shaken)
- TanStack versions pinned to prevent cross-version issues
- `packages/ui` sub-path exports for tree-shaking granularity
- VP CLI scripts: `fmt`, `staged`, `analyze`

**Super Admin Platform Dashboard complete** — `_platform` route group with dedicated layout + sidebar, cross-tenant hospital management (CRUD, activate/deactivate), cross-tenant user management, and platform overview stats.

**Admin lazy routes wired (2026-04-14):**
- Patient list: save (create/update) and delete now call server functions and invalidate queries
- Staff list: save (create/update) and delete now call server functions and invalidate queries

### Remaining work / blockers
- **Voice device testing:** Voice flow needs physical device (Expo Go unsupported for WebRTC)
- **Voice infra:** Add `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` to GitHub Secrets + K8s after LiveKit Cloud setup
- **ABDM callback verification:** Needs ABDM sandbox credentials — see `docs/operations/abdm/phase-21-callback-smoke.md`
- **Production deploy:** Trigger `deploy-production` workflow (`apps-production` namespace). Separate DOKS cluster deferred until first hospital goes live.
- **Mobile EAS:** Store submit credentials (needs Apple/Google accounts) — **blocked**
- **Backend audit logging:** ✅ Implemented across all 5 domain services (DPDP compliant)
- **OpenFGA enforce:** **blocked** — no OpenFGA server deployed (no pods on DOKS, no container on VPS, no `OPENFGA_*` env vars). `authorizeAccess()` falls back to allow-all. Prerequisites: (1) deploy OpenFGA on DOKS, (2) create store + publish model, (3) write tenant membership tuples, (4) set `OPENFGA_API_URL/STORE_ID/MODEL_ID`, (5) shadow mode + observability, (6) follow `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`

## Infrastructure & CI/CD

### Hosting Split
| What | Where |
|------|-------|
| Web App (TanStack Start) | DOKS BLR1 — `apps-staging` / `apps-production`, hosts `omni-staging.khanect.com` and `omni.khanect.com` |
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
- Platform admin area has targeted tests, but broader coverage is still incomplete
- Some routes intentionally outside OpenFGA surface (`mobile.upload.status`, schedule list endpoints)
- `packages/api-client` lacks dedicated runtime unit coverage (contract validated via typecheck only)
- Encore Cloud auto-deploy disabled (manual only); Encore Cloud test env has migration ordering issue (doesn't affect self-hosted)
- Toast/sonner component not yet in `packages/ui` — skipped due to `next-themes` dependency conflict
- `ScrollArea` in `packages/ui` is a lightweight div wrapper (Base UI lacks a scroll primitive)
- 6 pre-existing test failures (phase-30 ensureQueryData assertions + statistics fixture mismatches) — unrelated to optimization work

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
- **web-vite:** Vitest files in `apps/web-vite/` — 51 test files, 208 tests passing
- **web e2e:** Playwright dependency present, but no committed spec suite checked in
- **data-layer:** 3 Vitest files / 97 tests passing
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
- **Toolchain:** pnpm + Nx — do not use Bun. `bun.lock` is gitignored.
- **Build outputs:** `packages/*/dist/` gitignored. Encore-generated files (`encore.gen.go`, `.encore/`) gitignored.
- **API:** App traffic via server functions; AI endpoints on Go under `/api/ai/*` (incl. `POST /api/ai/voice/token`)
- **Auth flow:** Server function middleware (jwtInterceptorMiddleware → tenantFunctionMiddleware) → JWT validation → tenant context → authorization. Note: jwtInterceptorMiddleware is required for cross-origin auth (localhost:3000 → db.khanect.com) → JWT → tenant context → authorization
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
- **Multi-tenant:** Hospital-level RLS isolation — never cross tenant boundaries
- **Audit logging:** All data access logged with correlation IDs

### Verification Before Done
- Always run relevant verification commands before claiming work complete
- For web-only changes use the `--filter @khanect/web-vite` commands above

### What NOT to Do
- Never bypass tenant isolation — all queries MUST go through RLS
- Never expose internal error details to clients — use SafeMessage pattern
- Never store secrets in code
- Never skip JWT validation in API routes
- Never mix tenant data across requests
- Never commit `.env` files or API keys

## MCP Server Configuration (Docker MCP Toolkit)

This project uses Docker MCP Toolkit with a **profile-based gateway wrapper** to avoid loading all 251 tools into the LLM context window at once. The wrapper script (`C:\Users\Acer\.docker\mcp\mcp-gateway-wrapper.ps1`) switches enabled servers via the `MCP_PROFILE` environment variable before starting the gateway.

### Available Profiles

| Profile | Enabled Servers | Tool Count |
|---------|-----------------|------------|
| `lean` (default) | context7, fetch, tavily, prometheus | 20 |
| `platform` | kubernetes, terraform, hostinger-mcp-server | 156 |
| `observability` | grafana, prometheus | 62 |
| `content` | obsidian, tavily, context7, fetch | 26 |
| `all` | all 11 servers | 251 |

### Client Configurations

All four AI clients point to the same PowerShell wrapper:

- **Kimi CLI** — `C:\Users\Acer\.kimi\mcp-docker.json`
- **Claude Code** — `C:\Users\Acer\.claude\settings.json`
- **Codex CLI** — `C:\Users\Acer\.codex\mcp.json`
- **OpenCode** — `C:\Users\Acer\.opencode\opencode.json`

### Usage

Set the profile before launching any client:

```powershell
$env:MCP_PROFILE = "platform"
kimi --mcp-config-file C:\Users\Acer\.kimi\mcp-docker.json
# or: claude, codex, opencode
```

### Dynamic MCP Tools (always available)

Regardless of profile, these 6 discovery tools are always loaded:
- `mcp-find` — search the catalog for servers
- `mcp-add` — inject a server on-demand into the current session
- `mcp-remove` — remove a server from the current session
- `mcp-config-set` — configure a server
- `mcp-exec` — execute a tool by name
- `code-mode` — write JavaScript to chain multiple MCP tools

> **Important:** `mcp-add` and `mcp-remove` are **session-scoped**. When you start a new chat, you're back to the profile's base tools. Only run one client at a time per profile to avoid shared state conflicts.
