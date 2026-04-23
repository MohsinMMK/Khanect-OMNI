# CLAUDE.md - Khanect Omni Health

> Architecture & operations guide. For agent skills, design system, and GSD workflow, see `AGENTS.md`.  
> **Codebase docs:** `.planning/codebase/` (refreshed 2026-04-22) — `STACK.md` · `INTEGRATIONS.md` · `ARCHITECTURE.md` · `STRUCTURE.md` · `CONVENTIONS.md` · `TESTING.md` · `CONCERNS.md`

---

## Project Overview

Multi-tenant hospital management platform for 5–10 hospitals in Hyderabad, India. Monorepo with TypeScript clients and a Go Encore backend that also owns the AI compatibility surface. All patient data stays in India (DPDP Act 2023 — DigitalOcean BLR1 region).

| Component | Tech | Location |
|-----------|------|----------|
| Web Dashboard | TanStack Start + Vite+ (VP) + React 19 | `apps/web-vite/` |
| Patient Mobile | Expo 55 / React Native 0.83.0 | `apps/mobile-patient/` |
| Staff Mobile | Expo 55 / React Native 0.83.0 | `apps/mobile-staff/` |
| Backend | Go 1.26 + Encore.go v1.52.1 | `services/backend/` |
| AI Service | Genkit v1.6.1 + LiveKit | `services/backend/agent/` |
| Database | PostgreSQL 16 (CloudNativePG) | Self-hosted Supabase on DOKS BLR1 |

---

## Architecture

```text
Client (web/mobile) -> Server Functions -> Supabase + Go backend
                        \-> /api/ai/* endpoints on Go agent service
```

- **Web:** TanStack Start + Vite+ (`vp`) + React 19. `vite` is aliased to `@voidzero-dev/vite-plus-core` via pnpm overrides. **Always run Vite+ tools through `vp`** from `apps/web-vite/`. `__root.tsx` renders the full HTML shell with `<HeadContent />` and `<Scripts />`. `app/client.tsx` hydrates `document` via `StartClient`.
- **Mobile:** Expo 55 / React Native — patient + staff apps.
- **Backend:** Go modular monolith with Encore.go. Services: `auth`, `tenant`, `rbac`, `patients`, `appointments`, `billing`, `inventory`, `reports`, `abdm`, `jobs`, `security`, `observability`, `agent`, `inpatient`, `mobile`, `referrals`, `fulfillment`.
- **AI:** Go `agent` service using Genkit v1.6.1, LiveKit voice gateway (`server-sdk-go/v2`).
- **Database:** CloudNativePG (PG 16) in-cluster on DOKS BLR1 — 8 Encore databases + 1 Supabase web database. Self-hosted Supabase (GoTrue, PostgREST, Realtime, Kong). Migrations in `supabase/migrations/` + `services/backend/*/migrations/`.
- **Auth:** Supabase Auth (GoTrue) for JWT; OpenFGA fine-grained authorization at `config/openfga/` (env-gated; `shadow` mode active in production, `enforce` pending operator review).

### Key Codebase Folders

| What | Where |
|---|---|
| Web surface | `apps/web-vite/` |
| Routes | `apps/web-vite/app/routes/` — TanStack Router file-based routing |
| Server functions | `apps/web-vite/app/lib/server-fns/` — `createServerFn` with tenant/audit middleware |
| Server data | `apps/web-vite/app/lib/server/` — Supabase query helpers (server-only) |
| Components | `apps/web-vite/app/components/` — shell, tables, forms, voice, ai |
| Auth | `apps/web-vite/app/lib/auth/` — role guards, OpenFGA client |
| Mobile patient | `apps/mobile-patient/src/app/` — Expo Router layouts, screens, flows |
| Mobile staff | `apps/mobile-staff/src/app/` — Expo Router layouts, screens, flows |
| Data layer | `packages/data-layer/` — tenant-safe hooks, Valibot contracts, query keys |
| API client | `packages/api-client/` — tRPC types, Zod schemas |
| Shared | `packages/shared/` — validators, env loaders, constants, types, Supabase helpers |
| UI package | `packages/ui/` — shadcn/ui components (see `AGENTS.md`) |
| OpenFGA auth | `apps/web-vite/app/lib/auth/openfga-client.ts` |
| OpenFGA model | `config/openfga/authorization-model.fga` + `config/openfga/lifecycle.json` |
| Agent service | `services/backend/agent/` — Genkit + LiveKit voice and chat |
| Backend root | `services/backend/` — Encore app, Go services, infra configs |
| DB migrations | `supabase/migrations/` + `services/backend/*/migrations/` |

---

## Current State

**Milestone v0.5 COMPLETE** ✅ | **Production Hardening v0.6-op IN PROGRESS** 🔄

### v0.3 — Enforcement & Test Debt
- **Wave 6 Migration:** `apps/web-vite/src/` → `app/` (424 files). Unified `vite.config.ts` replaces `.mjs` + `vitest.config.mjs` + `tanstack-router.config.ts`. Documentation sweep (500+ markdown files) and stale file cleanup (62 files + 6 dirs).
- **Root Test Suite Repair:** Removed stale integration tests importing non-existent `@/lib/auth` module; added missing `react-native-worklets@0.8.0` to mobile apps.
- **Inpatient Management:** Wards/beds schema, bed board UI, admission/discharge flows, backend Go tests + web server-function tests (239 passing), tenant isolation, `data_write` audit logging.
- **Document Storage & Provider Video:** `patient-documents` Supabase Storage bucket with RLS, upload/download helpers, signed URLs, `VideoCallDialog` with LiveKit, audit logging for video calls.
- **Enterprise optimization:** Phosphor icons only (Lucide/Radix removed), vendor chunk splitting, brotli+gzip compression, TanStack versions pinned, lazy devtools, VP CLI scripts (`fmt`, `staged`, `analyze`).
- **Platform admin:** `_platform` route group with cross-tenant hospital/staff CRUD.
- **Security hardening:** Backend audit logging across 5 domain services, tRPC rate limiting (Redis + fallback), HTTP security headers, server-side 24h clinical note edit window, break-glass emergency access, ECDSA JWT validation.
- **OpenFGA:** Shadow mode active; enforce-mode overlay ready. Model published to store.
- **LiveKit:** Production deployed on DOKS BLR1 (`voice.khanect.com`) with latency tracking and DPDP consent gate.
- **Billing:** Summary UI, payment ledger, scheduled reports, `.xlsx` export via `excelize/v2`, Supabase Storage buckets.
- **Mobile clinical workspace:** Vitals, notes, diagnoses, MAR on staff mobile with WatermelonDB v2.

### v0.4 — Clinical & Financial Features
- **Insurance Claims:** Full data-layer contracts, hooks, query-options, runtime integration, 6 server functions (list, get, create, update, updateStatus, uploadDocument), UI components (ClaimsTable, ClaimStatusBadge, CreateClaimSheet, ClaimDetailSheet, ClaimFilters), route integration in billing page with "Claims" tab.
- **Lab/Radiology:** `LabResultsTab` with grouped orders, `NewLabOrderDialog` for creating lab orders, integrated into `PatientWorkspace` (tab + quick actions + command palette). Fixed `getOrderResults` runtime bug and added `getLabOrderResultsServerFn` with direct Supabase query.
- **Cross-Hospital Referrals:** Fixed `ReferralListResponseSchema` to use `ReferralDetailSchema`, added `ReferralDetailSheet`, integrated `CreateReferralModal` into `PatientWorkspace`, updated `ReferralsPanel` to show names instead of IDs.
- **Component Tests:** 6 new test files covering ClaimsTable (4 tests), LabResultsTab (3 tests), NewLabOrderDialog (3 tests), ReferralsPanel (3 tests), CreateReferralModal (3 tests), ReferralDetailSheet (4 tests). All 20 tests passing.

### v0.5 — Authorization Hardening & Test Infrastructure
- **OpenFGA Model Expansion:** Expanded from 3 types → 24 types covering all domain actions. Generated valid `model.json`. Committed.
- **Test Hardening:** Vitest sharding config (`VITEST_SHARD`/`VITEST_SHARD_TOTAL`), backend test script (`scripts/test-backend.sh`), CI error message fix.
- **Tuple Sync Expansion:** `sync-tuples.mjs` now generates tenant relation tuples for all 20 domain-scoped types (billing, staff, document, etc.).
- **Canary Tenant Enforcement:** `OPENFGA_ENFORCE_CANARY_TENANTS` env var forces enforce mode for specific tenants regardless of global mode. 2 new tests. Expanded `DEFAULT_ENFORCE_ROUTES` with `/ai-insights`, `/ai-assistant`, `/referrals`, `/statistics`, `/voice`, `/engagement/`.
- **Shadow→Enforce Transition Script:** `scripts/openfga/transition-mode.mjs` validates OpenFGA health, model publishing, tuple sync drift, and outputs safe kubectl patch commands.
- **Mobile EAS Build Workflow:** `.github/workflows/eas-build.yaml` with change detection, manual dispatch, and graceful skip when `EXPO_TOKEN` unavailable. Store submission checklist created.
- **OpenFGA Model Transformer:** `scripts/openfga/transform-model.mjs` replaces Go temp script with official `@openfga/syntax-transformer`. Generates clean UTF-8 `model.json` with normalization. `--check` flag for CI gating.
- **CI Test Sharding:** Web-vite tests split into 4 parallel shards via `VITEST_SHARD`/`VITEST_SHARD_TOTAL`. New `test-web-vite` CI job with matrix strategy. `test:changed` script for local fast feedback.
- **Playwright E2E Critical Paths:** 6 new spec files (appointment booking, patient registration, bed management, billing/payments, role-based access, break-glass security). Multi-role fixtures with auto-skip on missing test users.
- **Backend Test Hardening:** Billing claims + read-path tests, appointment tenant isolation, inpatient safety tests, missing-tenant validation across all 4 packages.
- **Auth Test Fixes:** Fixed JWT `kid` header and `TokenService` middleware initialization in `api_test.go` and `service_test.go`. All 21 backend packages now green.

### Active / Blockers
- 🔄 **OpenFGA enforce:** Shadow mode active. Canary tenant enforcement implemented. Transition script ready. Runtime env vars deployed. Blocked on operator review of shadow logs before flipping to `enforce`.
- ⏸️ **ABDM callback verification:** Blocked — needs sandbox credentials.
- ⏸️ **Mobile EAS store submit:** Blocked — pending Apple/Google Developer accounts.
- ✅ **LiveKit production:** Deployed in `voice` namespace, 2 replicas, TURN LB at `209.38.127.32` (`turn.voice.khanect.com`). Backend patched with internal K8s service URL.
- ✅ **Web-vite production:** 2 replicas running at `omni.khanect.com`. Health/ready probes passing. TanStack Start build leak fixed via `.server.ts` convention. Node.js HTTP wrapper (`web-vite-start.mjs`) for production server entry.
- ✅ **Staging removal:** All staging namespaces (`apps-staging`, `voice-staging`), DOCR tags, and DNS records deleted. Savings ~$19/mo.
- ✅ **Critical fixes applied:** `web-vite-env` K8s secret populated with correct env vars; NetworkPolicy `allow-ingress-nginx` updated to allow port 3000; production overlay OpenFGA mode fixed from `enforce` → `shadow`.

---

## Infrastructure & CI/CD

### Hosting Split
| What | Where |
|------|-------|
| Web App (TanStack Start) | DOKS BLR1 — `apps-production` |
| Domain & DNS | Hostinger |
| CI Runners + Monitoring | Hostinger VPS (`194.164.149.3`) |
| Backend (Go Encore) | DOKS BLR1 — same namespaces, cluster `333fde02-fa8d-421a-9df6-245640e1fb11` |
| Supabase Services | DOKS BLR1 — `supabase` namespace, `db.khanect.com` |
| PostgreSQL | CloudNativePG in-cluster, PG 16, 10 databases |
| Redis | DOKS BLR1 — `data` namespace, Redis 7.4 StatefulSet |

### CI/CD
- **Runners:** 2× self-hosted on Hostinger VPS, 3GB RAM each
- **NX Affected:** Only builds changed projects (PR vs base, push vs HEAD~1)
- **Check status:** `gh run list --limit 3` or `bash scripts/check-ci.sh`
- **Deploy Production:** `encore build docker --config infra-config` → DOCR → DOKS
- **Deploy Production:** Manual `workflow_dispatch` with confirmation gate

### Known Tech Debt
See `.planning/codebase/CONCERNS.md` for the full audit (tech debt, security risks, performance bottlenecks, fragile areas, and test coverage gaps).

Key items:
- OpenFGA server deployed in `auth` namespace, production store active (`01KMAFXRDVDKGQAP3VQT11STQD`), model published — currently `shadow` mode, blocked on operator review before `enforce`
- LiveKit production deployed — TURN LB at `209.38.127.32`, backend configured with internal service URL
- Platform admin area has targeted tests, broader coverage incomplete
- `packages/api-client` and `packages/ui` lack dedicated unit tests
- Encore Cloud auto-deploy disabled (manual only)
- Web-vite full test suite (~380 tests) takes ~280s; use `--shard=N/4` for local fast feedback
- Large untested Go files: `reports/service.go` (1,285 lines), `rbac/permissions.go` (703 lines), `abdm/repository.go` (629 lines), `security/jwt/validator.go` (470 lines)

---

## Commands

```bash
# Development
pnpm nx run web-vite:dev
pnpm nx run mobile-patient:dev
pnpm nx run mobile-staff:dev
cd services/backend && encore run

# Verification
pnpm nx run-many -t lint,typecheck,test,build --all
pnpm --filter @khanect/web-vite run test:run
pnpm run preflight:release

# Backend
cd services/backend && go test ./...
encore check --tests

# E2E (Playwright — 12 committed spec files)
pnpm --filter @khanect/web-vite exec playwright test --project=chromium

# VP CLI (from apps/web-vite/)
cd apps/web-vite && pnpm run fmt       # format
cd apps/web-vite && pnpm run staged    # staged files
cd apps/web-vite && pnpm run analyze   # bundle viz
```

### Test Snapshot
- **Web unit:** 82 Vitest files, ~379 tests (4-shard CI)
- **Root tests:** 6 files, 57 tests
- **Web e2e:** 12 Playwright spec files (auth, patients, schedule, billing, facilities, staff roles, security, a11y, tenant isolation)
- **Backend Go:** 72 `*_test.go` files across 21 packages, all passing
- **Mobile Patient:** 8 test files
- **Mobile Staff:** 10 test files
- **Shared / Packages:** 29 test files

---

## Conventions & Hard Rules

- **Commits:** Conventional commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) with scope
- **Toolchain:** pnpm + Nx — do not use Bun (`bun.lock` gitignored)
- **API:** App traffic via server functions; AI endpoints on Go under `/api/ai/*`
- **Auth flow:** `jwtInterceptorMiddleware` → `tenantFunctionMiddleware` → JWT validation → tenant context → authorization. `jwtInterceptorMiddleware` is required for cross-origin auth.
- **OpenFGA modes:** `disabled` | `shadow` | `enforce`
- **Icons:** Phosphor only (`@phosphor-icons/react`) — no Lucide or Radix
- **UI system:** shadcn/Base UI, semantic OKLCH tokens (`emerald`, `sky`, `teal`)
- **Build:** Vendor chunk splitting, brotli+gzip, lazy devtools, intent preloading
- **Error handling:** SafeMessage pattern, error boundaries, correlation IDs

### What NOT to Do
- Never bypass tenant isolation — all queries MUST go through RLS
- Never expose internal error details to clients
- Never store secrets in code
- Never skip JWT validation in API routes
- Never commit `.env` files or API keys

---

## Secret Management

**Local dev:** `cp .env.example .env.local` — needs `SUPABASE_SERVICE_ROLE_KEY` and `UPSTASH_REDIS_REST_TOKEN`.

**Production secrets:**
- CI/CD → GitHub Secrets
- DOKS runtime → K8s Secrets (`web-vite-env`, service secrets)
- Supabase JWT source of truth → `scripts/generate-supabase-jwt.sh`
- Hostinger VPS → runner-local credentials only

**Never commit `.env.local` to git.**

---

## Documentation Reference

### Architecture & Codebase Deep Dives
| Need | Go To |
|------|-------|
| Tech stack details | `.planning/codebase/STACK.md` |
| Architecture overview | `.planning/codebase/ARCHITECTURE.md` |
| File structure conventions | `.planning/codebase/STRUCTURE.md` |
| Coding standards | `.planning/codebase/CONVENTIONS.md` |
| Testing patterns | `.planning/codebase/TESTING.md` |
| Known issues & tech debt | `.planning/codebase/CONCERNS.md` |
| External integrations | `.planning/codebase/INTEGRATIONS.md` |

### Operations & Runbooks
| Need | Go To |
|------|-------|
| LiveKit production runbook | `docs/operations/voice/livekit-production-runbook.md` |
| LiveKit observability checklist | `docs/operations/voice/livekit-observability-checklist.md` |
| Voice pilot rollout | `docs/operations/voice/phase-20-pilot-rollout.md` |
| ABDM callback smoke tests | `docs/operations/abdm/` |
| Mobile store submission | `docs/operations/mobile-store-submission.md` |

### Security & Auth
| Need | Go To |
|------|-------|
| Auth architecture | `docs/auth/architecture.md` |
| OpenFGA preflight / rollout | `docs/security/openfga-coverage-preflight.md` |
| OpenFGA shadow smoke checklist | `docs/security/openfga-shadow-smoke-checklist.md` |
| Secret management | `docs/security/SECRET-MANAGEMENT.md` |
| Tenant isolation | `docs/security/tenant-isolation.md` |

### UI / Frontend Reference
| Need | Go To |
|------|-------|
| Design system quick reference | `docs/reference/08-design-system-quick-reference.md` |
| shadcn compliance | `docs/reference/10-shadcn-compliance.md` |
| Screen specs (all personas) | `docs/reference/screen-specs/` |
| Data-layer patterns | `docs/reference/data-layer/` |
| Server function patterns | `docs/reference/server-functions/` |
| Frontend patterns | `docs/reference/frontend-patterns/` |

### Other
| Need | Go To |
|------|-------|
| API endpoints | `docs/api/` |
| Database schema | `docs/database/schema.md` |
| Mobile architecture | `docs/mobile/` |
| New developer onboarding | `docs/onboarding/` |
| Troubleshooting | `docs/troubleshooting/` |
| Historical docs | `docs/archive/` |

For the canonical agent instructions (skills, GSD workflow, design system), see **`AGENTS.md`**.

---

## MCP Server Configuration (Docker MCP Toolkit)

Profile-based gateway wrapper (`C:\Users\Acer\.docker\mcp\mcp-gateway-wrapper.ps1`) switches enabled servers via `MCP_PROFILE`.

| Profile | Enabled Servers | Tool Count |
|---------|-----------------|------------|
| `lean` (default) | context7, fetch, tavily, prometheus | 20 |
| `platform` | kubernetes, terraform, hostinger-mcp-server | 156 |
| `observability` | grafana, prometheus | 62 |
| `content` | obsidian, tavily, context7, fetch | 26 |
| `all` | all 11 servers | 251 |

### Client Configurations
- **Kimi CLI** — `C:\Users\Acer\.kimi\mcp-docker.json`
- **Claude Code** — `C:\Users\Acer\.claude\settings.json`
- **Codex CLI** — `C:\Users\Acer\.codex\mcp.json`
- **OpenCode** — `C:\Users\Acer\.opencode\opencode.json`

### Usage
```powershell
$env:MCP_PROFILE = "platform"
kimi --mcp-config-file C:\Users\Acer\.kimi\mcp-docker.json
```

### Dynamic MCP Tools (always available)
- `mcp-find`, `mcp-add`, `mcp-remove`, `mcp-config-set`, `mcp-exec`, `code-mode`

> **Important:** `mcp-add` and `mcp-remove` are **session-scoped**.
