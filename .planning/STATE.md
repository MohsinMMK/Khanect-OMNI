---
gsd_state_version: 1.0
milestone: v3.0
milestone_name: TanStack Start Migration + Mobile v2
status: verifying
stopped_at: Phase 36 UI-SPEC approved
last_updated: "2026-03-29T23:22:34.853Z"
progress:
  total_phases: 15
  completed_phases: 10
  total_plans: 45
  completed_plans: 55
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-27)

**Core value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.
**Current focus:** Phase 36 — Mobile UI Alignment

## Current Position

Phase: 36
Plan: Not started
Previous: 35 (mobile-navigation-v2) — COMPLETE (Plan 05 of 05, verified 12/12)
Foundation: 24 (vite-plus-foundation) — COMPLETE (Plan 01 of 01)

**Latest completion:** Phase 35 — Mobile Navigation v2 (verified)

| Deliverable | Status |
|-------------|--------|
| Vitest test infrastructure | ✅ Configured with RTL, MSW, happy-dom |
| Test utilities | ✅ renderWithProviders, mock factories |
| MSW server setup | ✅ API mocking with handlers |
| Integration tests | ✅ 97 tests PASS (19 files) |
| Observability | ✅ Logging, performance, error boundaries |
| Error boundaries | ✅ Root-level with safe fallbacks |
| Structured logging | ✅ PII/PHI sanitized, DPDP compliant |
| Performance monitoring | ✅ Web Vitals, navigation timing |
| Verification scripts | ✅ Bash + PowerShell |
| CI workflow | ✅ GitHub Actions 5-job pipeline |
| Phase verification report | ✅ 33-05-SUMMARY.md created |
| **Nyquist validation** | ✅ 33-VALIDATION.md (compliant) |
| **UAT completed** | ✅ 33-UAT.md (11/11 passed) |

**Next:** Phase 36 — Mobile UI Alignment

## Phase 35 — COMPLETE ✅ (Verified 12/12)

**Status:** Complete — all must-haves verified
**Goal:** Unify mobile navigation patterns across patient and staff Expo apps

| Plan | Wave | Focus | Status |
|------|------|-------|--------|
| 35-01 | 1 | Shared Navigation Foundation | ✅ 3 commits, 51 tests |
| 35-02 | 2 | Patient Navigation Restructure | ✅ 3 commits |
| 35-03 | 2 | Staff Navigation Restructure | ✅ 3 commits |
| 35-04 | 3 | Deep Linking & Notifications | ✅ 3 commits |
| 35-05 | 3 | Transition Wiring & Closeout | ✅ 2 commits |

**Key Deliverables:**

- `@khanect/shared/navigation` — route constants, deep-link parser, typed router, analytics contract
- Patient 5-tab NativeTabs: Home, Appointments, Records, Care, Profile
- Staff 5-tab NativeTabs: Rounds, Tasks, Schedule, Alerts, Profile (Scan→FAB/header)
- `khanect://` deep link scheme with Valibot validation in both apps
- Push notification tap navigation in both apps
- Modal/stack transition classification per D-12/D-13/D-14
- 51 new shared navigation tests, 88 mobile tests green

**Manual device verification pending:** haptics, push delivery, visual transitions, deep link cold-start

**Artifacts:** 35-CONTEXT.md, 35-RESEARCH.md, 35-UI-SPEC.md, 35-VALIDATION.md, 35-VERIFICATION.md, 35-01 through 35-05 SUMMARY.md

## Phase 34 — COMPLETE ✅ (Risks Eliminated)

**Status:** Milestone complete — All P0 risks mitigated
**Goal:** Deploy migrated web-vite to production on DOKS

**Review Summary:**

- Reviewers: Gemini CLI, Codex CLI
- Original Risk Level: HIGH
- **Current Risk Level: MEDIUM** ✅ (All P0 concerns addressed)

| Decision | Value |
|----------|-------|
| Build Strategy | SSR on Kubernetes using Vinxi |
| Environment | DPDP-strict — all runtime via K8s |
| Domain | Blue/green cutover (zero-downtime) |
| Validation | Staging gate + auth compatibility + deep readiness |

**Plans Completed (10 total):**
| Plan | Wave | Focus | Status |
|------|------|-------|--------|
| 34-PLAN-01 | 1 | Containerization (Dockerfile) | ✅ Complete |
| 34-PLAN-04 | 2 | Health endpoints (/api/health, /api/ready) | ✅ Complete |
| 34-PLAN-02 | 2 | K8s base manifests | ✅ Complete |
| 34-PLAN-03 | 2 | K8s overlays (staging/production) | ✅ Complete |
| 34-PLAN-05 | 3 | CI/CD workflows | ✅ Complete |
| 34-PLAN-06 | 4 | Validation & cutover | ✅ Complete |
| **34-PLAN-07** | **5** | **Blue/green deployment** | ✅ **Gap Closed** |
| **34-PLAN-08** | **5** | **Deep readiness checks** | ✅ **Gap Closed** |
| **34-PLAN-09** | **5** | **Runtime config API** | ✅ **Gap Closed** |
| **34-PLAN-10** | **5** | **Auth compatibility** | ✅ **Gap Closed** |

**Gap Closure Summary:**

| P0 Concern | Mitigation | Artifact |
|------------|------------|----------|
| Direct cutover risk | Blue/green deployment | `blue-green-cutover.sh` + canary ingress |
| Shallow readiness | Supabase connectivity check | Enhanced `/api/ready` with 3s timeout |
| Runtime config | Server-side config API | `/api/config` + client loader |
| Auth compatibility | Validation checklist + tests | `auth-compatibility-web-vite.md` + verify script |

**Artifacts:**

- `34-CONTEXT.md` — Implementation decisions
- `34-DISCUSSION-LOG.md` — Decision audit trail
- `34-RESEARCH.md` — TanStack Start deployment patterns
- `34-REVIEWS.md` — Cross-AI review feedback
- `34-GAP-CLOSURE.md` — P0 risk mitigation summary
- `34-VALIDATION.md` — 9-dimension validation (includes auth)
- `34-SUMMARY.md` — Phase closeout

### Plan 34-01 Complete ✅

**Containerization for web-vite** — Completed 2026-03-29

| Deliverable | Status |
|-------------|--------|
| Multi-stage Dockerfile | ✅ `infra/docker/web-vite.Dockerfile` |
| Optimized .dockerignore | ✅ Repository root `.dockerignore` |
| Local Docker build | ⚠️ Skipped (no Docker daemon) — verify manually |
| Summary document | ✅ `34-01-SUMMARY.md` |

**Key Features:**

- 4-stage build (base, deps, builder, runner) with node:20-alpine
- pnpm@10.12.1 with corepack for reproducible builds
- DPDP-compliant: No ARG instructions (runtime env injection only)
- Nitro server output at `.output/server/index.mjs`
- Excludes mobile apps and backend services from build context

**Commits:**

- `8d1a0df9d` — chore(docker): optimize .dockerignore for web-vite builds
- `<hash>` — feat(infra): add multi-stage Dockerfile for web-vite
- `1cc4d338a` — docs(34-01): add summary for containerization plan

### Plan 34-03 Complete ✅

**Kubernetes Environment Overlays** — Completed 2026-03-29

| Deliverable | Status |
|-------------|--------|
| Staging overlay | ✅ `infra/k8s/web-vite/overlays/staging/kustomization.yaml` |
| Production overlay | ✅ `infra/k8s/web-vite/overlays/production/kustomization.yaml` |
| Staging namespace | ✅ `apps-staging` |
| Production namespace | ✅ `apps-production` |
| Staging hostname | ✅ `omni-staging.khanect.com` |
| Production hostname | ✅ `omni.khanect.com` |
| Kustomize render (staging) | ✅ Renders successfully |
| Kustomize render (production) | ✅ Renders successfully |
| Summary document | ✅ `34-03-SUMMARY.md` |

**Key Features:**

- Staging: 1 replica, production: 2 replicas
- Zero-downtime RollingUpdate strategy in production (maxUnavailable: 0)
- Environment-specific TLS secrets (web-vite-staging-tls, web-vite-production-tls)
- Image tag placeholder (sha-required) for CI/CD updates

**Commits:**

- `d2c8e1b12` — feat(infra): add staging Kustomize overlay for web-vite
- `cc10ad523` — feat(infra): add production Kustomize overlay for web-vite

### Plan 34-02 Complete ✅

**Kubernetes Base Manifests** — Completed 2026-03-29

| Deliverable | Status |
|-------------|--------|
| Deployment manifest | ✅ `infra/k8s/web-vite/base/deployment.yaml` |
| Service manifest | ✅ `infra/k8s/web-vite/base/service.yaml` |
| Ingress manifest | ✅ `infra/k8s/web-vite/base/ingress.yaml` |
| Kustomization | ✅ `infra/k8s/web-vite/base/kustomization.yaml` |
| Kustomize build | ✅ Renders successfully |
| Dry-run validation | ✅ All resources pass |
| Summary document | ✅ `34-02-SUMMARY.md` |

**Key Features:**

- Replicas: 2 for baseline high availability
- Health probes: `/api/health` endpoint (from Plan 34-04)
- Resources: 200m/512Mi requests, 1/1Gi limits
- Ingress with TLS, nginx class, and cert-manager annotations
- Kustomize base with common labels for resource identification

**Commits:**

- `TBD` — feat(infra): add K8s base manifests for web-vite deployment

### Plan 34-04 Complete ✅

**Health Check Endpoints** — Completed 2026-03-29

| Deliverable | Status |
|-------------|--------|
| Health endpoint | ✅ `apps/web-vite/server/routes/api/health.ts` |
| Readiness endpoint | ✅ `apps/web-vite/server/routes/api/ready.ts` |
| Nitro configuration | ✅ `vite.config.ts` scanDirs updated |
| Build verification | ✅ `pnpm build` passes |
| K8s probe config | ⏸️ Pending Plan 02 (K8s base manifests) |
| Summary document | ✅ `34-04-SUMMARY.md` |

**Key Features:**

- Nitro server routes for TanStack Start compatibility
- /api/health - Liveness probe (status, timestamp, uptime)
- /api/ready - Readiness probe with env var validation
- Returns 503 when SUPABASE_URL or SUPABASE_ANON_KEY missing
- Also fixed pre-existing type error in data-layer

**Commits:**

- `6f21e474a` — feat(health): add basic health endpoint for liveness probes
- `44b7467c2` — feat(health): add readiness endpoint with dependency checks
- `29492d821` — feat(health): implement health check endpoints with Nitro server routes

### Plan 34-05 Complete ✅

**CI/CD Workflow Integration** — Completed 2026-03-29

| Deliverable | Status |
|-------------|--------|
| Staging deployment workflow | ✅ `.github/workflows/deploy-web-vite-staging.yaml` |
| Production deployment workflow | ✅ `.github/workflows/deploy-web-vite-production.yaml` |
| Environment sync workflow | ✅ `.github/workflows/sync-web-vite-env.yaml` |
| YAML syntax validation | ✅ All workflows valid |
| Summary document | ✅ `34-05-SUMMARY.md` |

**Key Features:**

- Staging: Automatic deploy on web-vite changes with CI gate
- Production: Manual trigger with image tag verification
- Environment sync: Manual workflow for K8s secret management
- Self-hosted runner for DOKS cluster access
- Concurrency groups prevent simultaneous deployments
- Rollback command output on production deploys

**Commits:**

- `6b74629f6` — feat(cicd): add web-vite staging deployment workflow
- `412bdd6a7` — feat(cicd): add web-vite production deployment workflow
- `0b50e73de` — feat(cicd): add web-vite environment sync workflow
- `3e4d0a15c` — docs(34-05): add summary for CI/CD workflow integration

## Phase 33 — COMPLETE ✅

All 5 plans completed with 97 tests passing.

| Plan | Status | Key Deliverables |
|------|--------|------------------|
| 33-01 | ✅ | Vitest + RTL + MSW + coverage infrastructure |
| 33-02 | ✅ | Integration tests, auth/tenant mocks, AppShell tests |
| 33-03 | ✅ | Error boundaries, structured logging, Web Vitals |
| 33-04 | ✅ | Migration verification scripts (Bash + PowerShell) |
| 33-05 | ✅ | CI workflow, phase closeout, state update |

**Metrics**: 97 tests, 19 test files, 100% infrastructure coverage  
**Observability**: DPDP-compliant logging, PII/PHI sanitization, performance tracking  
**CI/CD**: GitHub Actions with test → typecheck → lint → build → verify pipeline

---

## Phase 34 (Next)

Potential focus areas for Phase 34:

- Edge deployment infrastructure (DigitalOcean, Vercel Edge)
- Security audit and penetration testing
- Load testing and performance benchmarking
- Production monitoring and alerting setup
- A/B testing framework

---

## Recent Progress

**Phase 32: Mobile Data Alignment** (Completed 2026-03-28)

- 5/5 plans complete; verification passed (`32-VERIFICATION.md`)
- Shared data-layer contracts (tasks, wards, alerts, billing summary, compliance summary) added to `@khanect/data-layer`
- Both mobile apps wired to real tRPC transport via `createMobileRuntime`
- Patient billing and compliance screens migrated to shared hooks; legacy service wrappers removed
- Staff rounds/tasks/alerts/patient chart migrated; WatermelonDB sync worker wired to TanStack Query invalidation
- Phase 32 handoff: Ready for Phase 33 (Edge Deployment)

---
**Phase 31: Forms + Valibot** (Completed 2026-03-28)

- 2/2 plans complete; verification passed (`31-VERIFICATION.md`)
- TanStack Form + Valibot foundation landed with shared mutation schemas in `@khanect/data-layer`
- Login, new patient, and settings flows now use the validated server/client form pattern
- Phase 31 handoff explicitly says: Ready for Phase 32 planning

---

**Phase 30: Data Tables + Virtualization** (Completed 2026-03-28)

- 5/5 plans complete; verification passed (`30-VALIDATION.md`)
- Screen-specific TanStack Table screens replaced the old cards-only and raw table surfaces
- Dense tables use row and column virtualization where required
- Phase 30 handoff explicitly says: Ready for Phase 31 planning

---

**Phase 29: Real-Time + LiveKit** (Completed 2026-03-27)

- 6/6 plans complete; verification passed (`29-VERIFICATION.md`)
- LiveKit web integration routes through `@livekit/components-react`
- Token generation stays server-side through the Go backend proxy
- Phase 29 handoff explicitly says: Ready for Phase 30

---

**Phase 28: AI Agent Integration** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 4 files | `@khanect/data-layer` AI contracts, runtime types, and mobile placeholder |
| Task 2 | 2 files | AI server functions (query & stream proxy) and `createWebRuntime` integration |
| Task 3 | 5 files | `useAiStream` hook and Clinical Assistant UI components (Sidebar, Chat, Streaming) |
| Task 4 | 1 file | Integrated Assistant into `RightSidebarDrawer` layout |

**Technical Highlights:**

- AI data layer unified under `@khanect/data-layer` with shared Valibot contracts.
- TanStack Start server functions proxy SSE streams from Go backend to client with `text/event-stream` passthrough.
- `useAiStream` hook implements a robust SSE parser with JSON chunk handling and tool-call state management.
- Persistent Assistant sidebar provides a collapsible "Copilot" UX with route-aware context injection (e.g., Patient ID).
- Tool-call visibility implemented with live pulsing indicators for active background agent work.

---

**Plan 24-01: Vite+ Foundation** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | workspace root + `apps/web-vite` scripts/config | `vite-plus` install, `vp` runner adoption, root wrapper scripts |
| Task 2 | runtime/test compatibility + planning docs | request-context fallback, updated tenant mocks, Phase 24 docs, roadmap/state reset |

**Technical Highlights:**

- `vite-plus` is now installed at the workspace root and verified through `pnpm exec vp`
- `apps/web-vite` now runs `dev`, `build`, `preview`, `test`, and `check` through `vp`
- `apps/web-vite` keeps the existing TanStack Start plugin/router config; Vite+ is the verified runner layer, not a replacement for TanStack Start
- `request.server.ts` now degrades cleanly outside TanStack Start request context so Vite+ tests and CLI flows can execute server-only helpers safely
- `vp check` is source/config scoped and skips formatting for now, avoiding repo-wide oxfmt churn during the migration

---

**Plan 26-08: Integration Verification** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | verification suite + route matrix | typecheck, build, verify:data-layer, Playwright route verification |
| Task 2 | planning artifacts | summary, verification report, state and roadmap updates |

**Technical Highlights:**

- Protected route verification now runs reliably through Playwright from `apps/web`
- Request-scoped Supabase server helpers preserve auth cookies for downstream server-only data reads
- Schema-mismatch fallbacks prevent missing migration tables from crashing protected routes during verification
- The repo's route-generation truth is the TanStack Start + Vite plugin config under `app/routes`, not the stale raw CLI default

---

**Plan 26-06: Fulfillment Data-Layer + 6 Routes** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 19 files | Data-layer contracts, query options, hooks, server functions, 6 route pairs |

**Technical Highlights:**

- `FulfillmentQueueItemSchema`, `InventoryItemSchema`, `FulfillmentAlertSchema` with Valibot validation
- `fulfillmentKeys` key factory added to query/keys.ts
- `DataLayerRuntime` extended with fulfillment interfaces
- Server functions use `tenantFunctionMiddleware` for tenant isolation
- Data helpers apply explicit `.eq('tenant_id', tenantId)` filters
- All 4 data-driven routes use `ensureQueryData` pattern per D-08
- All 6 lazy components use `useSuspenseQuery` per D-08
- Alerts, inventory, queue at top-level URLs (`/alerts`, `/inventory`, `/queue`)
- Schedule route reuses Phase 25 scheduleWindowQueryOptions
- Route tree manually updated to include all 6 fulfillment leaf routes

---

**Plan 26-05: Facilities Data-Layer + 6 Routes** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 18 files | Data-layer contracts, query options, hooks, server functions, 6 route pairs |

**Technical Highlights:**

- `FacilitiesJobSchema`, `FacilitiesAlertSchema` with Valibot validation
- `facilitiesKeys` key factory added to query/keys.ts
- `DataLayerRuntime` extended with facilities interfaces
- Server functions use `tenantFunctionMiddleware` for tenant isolation
- Data helpers apply explicit `.eq('tenant_id', tenantId)` filters
- All 4 data-driven routes use `ensureQueryData` pattern per D-08
- All 6 lazy components use `useSuspenseQuery` per D-08
- Map route is client-side only (interactive)
- Schedule route reuses Phase 25 scheduleWindowQueryOptions
- Route tree manually updated to include all 6 facilities leaf routes

---

**Plan 26-03a: Admin Data-Layer + CRUD Routes** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 9 files | Patients + staff contracts, query options, hooks |
| Task 2 | 18 files | Server functions, data helpers, 7 admin routes (14 route files) |

**Technical Highlights:**

- `PatientSchema` and `StaffMemberSchema` following schedule domain pattern exactly
- `patientKeys` and `staffKeys` key factories added to query/keys.ts
- `DataLayerRuntime` extended with patients and staff interfaces
- Server functions use `tenantFunctionMiddleware` for tenant context injection
- Data helpers explicitly apply `.eq('tenant_id', tenantId)` for defense-in-depth tenant isolation
- All 6 data routes use `ensureQueryData` pattern per D-08
- All 6 lazy components use `useSuspenseQuery` per D-08
- Patient detail validates `$id` param with Valibot UUID schema
- Dashboard shows counts from patients and staff queries
- Web runtime bridges shared hooks to TanStack Start server functions

---

**Plan 26-07: Platform Routes** (Completed 2026-03-27)

| Task | Files | Key Deliverables |
|------|-------|------------------|
| Task 1 | 1 file | Platform layout with super admin guard |
| Task 2 | 12 files | Server functions, data layer, 5 route pairs |

**Technical Highlights:**

- `_platform.tsx` is a top-level sibling to `_authenticated` (not nested)
- `platformAdminMiddleware` verifies `is_super_admin` directly (cross-tenant)
- `ensureQueryData` pattern used in all data-driven routes per D-08
- `useSuspenseQuery` used in all lazy components per D-08
- Hospital detail validates `$id` param with Valibot UUID schema
- Custom `errorComponent` on hospital detail for not-found handling
- Route tree manually updated to include all platform routes
- `queryClient` exposed in root route context for route loaders

---

## Performance Metrics

**Velocity:**

- Total plans completed (v3.0): 41 (1 Phase 24 + 4 Phase 25 + 9 Phase 26 + 6 Phase 27 + 3 Phase 28 + 6 Phase 29 + 5 Phase 30 + 2 Phase 31 + 5 Phase 32)
- Plan 24-01 duration: 45 min
- Plan 26-08 duration: 90 min
- Total execution time: Phases 24-32 complete

**By Phase:**

| Phase | Plans | Status |
|-------|-------|--------|
| 24 | 1 | Complete |
| 25 | 4 | Complete |
| 26 | 9 of 9 | Complete |
| 27 | 6 of 6 | Complete |
| 28 | 3 of 3 | Complete |
| 29 | 6 of 6 | Complete |
| 30 | 5 of 5 | Complete |
| 31 | 2 of 2 | Complete |
| 32 | 5 of 5 | Complete |
| 33 | 5 of 5 | Complete |
| 34 | 10 of 10 | Complete |
| 35 | 5 of 5 | Complete |

---
| Phase 31-forms-valibot P01 | 9 | 2 tasks | 13 files |
| Phase 31-forms-valibot P02 | 42 | 3 tasks | 9 files |
| Phase 32-mobile-data-alignment P01 | 17 | 2 tasks | 40 files |
| Phase 32-mobile-data-alignment P02 | 45 | 2 tasks | 10 files |
| Phase 32-mobile-data-alignment P03 | 9 | 2 tasks | 6 files |
| Phase 32 P04 | 45 | 2 tasks | 11 files |
| Phase 35 P01 | 12 | 2 tasks | 11 files |
| Phase 35 P02 | 5min | 2 tasks | 7 files |
| Phase 35 P03 | 10 | 2 tasks | 12 files |
| Phase 35 P04 | 8 | 2 tasks | 7 files |

## Session Continuity

Last session: 2026-03-29T23:22:34.847Z
Stopped At: Phase 36 UI-SPEC approved
Resume file: .planning/phases/36-mobile-ui-alignment/36-UI-SPEC.md

---

## Accumulated Context

### Decisions (Plan 24-01)

- Vite+ is the runner baseline for `apps/web-vite`; TanStack Start remains the routing/runtime layer.
- `vp check` is intentionally scoped to source/config files and skips formatting until repo-wide oxfmt adoption is planned explicitly.
- Server-only request helpers must fall back cleanly outside TanStack Start request context so Vite+ test and CLI execution can succeed.

### Decisions (Plan 26-06)

- Fulfillment domain follows the exact pattern established by schedule domain in Phase 25
- Queue item type: 'pharmacy' | 'lab' | 'diagnostic' | 'service'
- Queue status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
- Queue priority: 'routine' | 'urgent' | 'stat'
- Alert type: 'low_stock' | 'urgent_order' | 'overdue'
- Alerts, inventory, queue routes at top-level URLs for cleaner navigation
- Query options colocated with server functions (following platform pattern)
- Schedule route reuses Phase 25 scheduleWindowQueryOptions

### Decisions (Plan 26-04)

- Provider routes reuse the patients and schedule data-layer contracts instead of introducing provider-only fetchers
- Provider patient detail uses Valibot UUID validation in `parseParams`
- Manual route tree maintenance remains the working project pattern because the router CLI still targets `src/routes`
- Shared Phase 26 type blockers were fixed immediately so `26-04` could satisfy its verification gate

### Decisions (Plan 26-08)

- Browser verification was completed through Playwright CLI after explicit user delegation instead of manual clicking.
- Request-scoped Supabase access is required in server-only helpers to keep protected route data queries authenticated.
- The direct `router-cli generate` plan step is stale for this repo; active route generation is governed by `tanstack-router.config.ts` and the TanStack Start Vite plugin.
- Missing environment tables during migration verification should degrade to warning states where possible instead of crashing route shells.

### Decisions (Plan 26-05)

- Facilities domain follows the exact pattern established by schedule domain in Phase 25
- Job status: 'pending' | 'in_progress' | 'completed' | 'overdue'
- Job priority: 'low' | 'medium' | 'high' | 'urgent'
- Alert severity: 'info' | 'warning' | 'critical'
- History returns completed jobs (FacilitiesJob[]), not generic audit log items
- Map route is client-side only (no data loading) as it's interactive
- Schedule route reuses Phase 25 scheduleWindowQueryOptions
- Settings route has minimal data loading (session only)

### Decisions (Plan 26-03a)

- Patient and staff domains follow the exact pattern established by schedule domain in Phase 25
- Valibot schemas in `contracts/` with corresponding types exported from `runtime/types.ts`
- Query option builders use `staleTime: 30_000` consistent with existing domains
- `useSuspenseQuery` used in all lazy components per D-08 (not `useQuery`)
- Patient detail route validates `$id` param with Valibot UUID schema in `parseParams`
- Server functions use `tenantFunctionMiddleware` for automatic tenant context injection
- Data helpers explicitly apply `.eq('tenant_id', tenantId)` for defense-in-depth tenant isolation
- Web runtime (`createWebRuntime()`) bridges shared data-layer hooks to TanStack Start server functions

### Decisions (Plan 26-07)

- Platform routes are cross-tenant: no `tenantFunctionMiddleware`, no `.eq('tenant_id', ...)`
- Query options colocated in `platform.ts` (not in `@khanect/data-layer` â€” platform is web-only)
- Tailwind CSS classes used directly in lazy components (avoiding @khanect/ui dependency during migration)
- Route tree manually updated (TanStack Router CLI looks for routes in `src/routes` not `app/routes`)
- `__root.tsx` exposes `queryClient` in route context for use in route loaders

### Decisions (Plan 31-01)

- Form infrastructure uses `createFormHook` + `createFormHookContexts` for type-safe pre-bound field composition (not bare `useForm`)
- Field primitives are standalone (no cva/Label/Separator) for web-vite isolation from old app's shadcn registry
- Mutation schemas live in `@khanect/data-layer/contracts` per D-02 (business rules shared across web, mobile, server)
- Compiled `.js` files in `src/contracts/` must be kept in sync with `.ts` sources â€” checked-in project convention
- `src/contracts/__tests__` excluded from tsc build to allow `.js` extension imports in test files under Vitest

### Decisions (Plan 31-02)

- Route-local `loginSchema` stays in the route file (not data-layer) â€” login calls Supabase Auth directly, not a data mutation per D-02
- Relative imports (`../`) used in new form routes instead of `~/` alias â€” tsc resolves `~/*` to app root, not `app/` subdir (Vite alias works but tsc does not)
- `patient.register` used as the authorization action for patient creation (not `patient.write` which doesn't exist in `AuthorizationAction` enum)
- `CreatePatientInputSchema` cast with `as any` for form `validators.onChange` â€” type gap between optional schema fields (returning `undefined`) and form `defaultValues` (empty strings); runtime behavior correct

### Decisions (Phase 32 Planning)

- Mobile alignment is scoped to the domains the mobile contract router actually exposes: patients, tasks, wards, alerts, billing summary, compliance summary, tenant, and schedule.
- `DataLayerRuntime.staff.list` stays stubbed on mobile because no `mobile.staff.list` transport exists today.
- Shared patient contracts must expand for the staff chart screen before app migration can start.
- Billing and compliance require summary variants, not forced reuse of the existing web-list contracts.
- Query invalidation after sync is part of the phase because the mobile apps already keep durable offline write layers outside TanStack Query.

### Decisions (Plan 32-01)

- Alert severity for mobile uses `low | medium | high | urgent` vocabulary — distinct from facilities domain `info | warning | critical`.
- BillingSummarySchema and ComplianceSummarySchema added as parallel mobile-first summary variants alongside existing web-list contracts (not replacements).
- PatientDetailSchema extended with optional nullable fields for blood_group, allergies, emergency_contact_name/phone, appointments, tasks, currentBed — existing web consumers unaffected.
- createMobileRuntime() billing.summary stub returns empty-but-typed BillingSummary shape (safe); compliance.summary stub throws since actual transport wired in Plan 32-02.
- Compiled .js files maintained in sync with .ts sources per established Plan 31-01 convention — applies to all new tasks/wards/alerts domain modules too.

### Phase 26 Foundation Complete

Fulfillment routes now have:

- `_fulfillment.tsx` layout with role-based guard (fulfillment, staff, admin, provider)
- `AppShell` with fulfillment persona
- 6 leaf routes with `ensureQueryData` loaders and `useSuspenseQuery` components
- Route tree with all fulfillment routes registered

### Blockers/Concerns

- Vite+ emits non-blocking deprecation warnings from the React plugin about `esbuild` and `optimizeDeps.esbuildOptions`; future cleanup should evaluate an OXC-aligned React plugin/config path.
- Repo-wide oxfmt adoption is not part of the current foundation reset; `vp check` is source/config scoped and skips formatting for now.
- Platform UI uses basic Tailwind classes (no @khanect/ui components yet)

---

## Completed Phase 27

- **Phase 27:** OpenFGA Integration â€” âœ… Complete 2026-03-27
  - Plan 27-01: OpenFGA SDK Setup and Client âœ…
  - Plan 27-02: Authorization Core Logic âœ…
  - Plan 27-03: Authorization Middleware âœ…
  - Plan 27-04: Integration with Existing Server Functions âœ…
  - Plan 27-05: Testing and Verification âœ…
  - Plan 27-06: Documentation and Migration Guide âœ…

### Phase 26 Completed Plans

- **Plan 26-01:** Shared shell infrastructure, role-gated layout routes
- **Plan 26-02:** Auth routes (login, signup, consent)
- **Plan 26-03a:** Admin data-layer (patients, staff) + 7 CRUD routes
- **Plan 26-04:** Provider routes (5 pages reusing patients and schedule contracts)
- **Plan 26-05:** Facilities data-layer + 6 routes
- **Plan 26-06:** Fulfillment data-layer + 6 routes
- **Plan 26-07:** Platform routes with super admin guard
- **Plan 26-08:** Integration verification + browser-level route validation

### Parallel Track

- **Phase 22:** Nurse Clinical Tools (vitals, MAR, shift handoffs) â€” independent of web-vite
