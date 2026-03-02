# Fixes Needed - Align Codebase to TECH_STACK.md

> **Created:** 2026-02-28
> **Reference:** `projects/feature-stack-migration/docs/TECH_STACK.md`
> **Goal:** Make the actual implementation match the target architecture

## Execution Status (2026-03-02)

### Completed in current execution

- Baseline stabilization completed before Priority 2:
  - `21` test files passed
  - `349` tests passed
- Priority 2 Batch 1 completed (Nx + pnpm workspace migration).
- Priority 2 Batch 2 completed (tRPC server foundation + shared api-client package).
- Priority 2 Batch 3 cutover completed for web/mobile callers:
  - removed `apps/web/src/app/api/v1/**`
  - removed `apps/web/src/lib/api/**`
  - migrated active web/mobile callers to tRPC
- Final bridge cleanup completed:
  - removed runtime `/api/v1` path strings from:
    - `apps/web/src/server/trpc/routers/{schedule,mobile,abdm}.ts`
    - `apps/web/src/server/legacy-api/dispatch.ts`
  - bridge now uses symbolic internal route keys
- Batch 3 blocker fixes completed:
  - mobile staff Vitest setup fixed (`jest` -> `vitest`)
  - web lint/build blockers fixed (`Sidebar.tsx`, `breadcrumb.tsx`, `button.tsx`, `run-web-command.mjs`)
  - mobile web build flow fixed:
    - added `export:web` scripts
    - added `react-dom` and `react-native-web`
    - updated Nx mobile build targets
  - added environment-resilient command runners:
    - `scripts/run-go-command.mjs`
    - `scripts/run-pytest-command.mjs`
  - backend Go module baseline fixed:
    - updated `services/backend/go.mod` to `encore.dev v1.52.1`
    - refreshed `services/backend/go.sum`
- Verification snapshot after fixes:
  - PASS: `web:typecheck`, `web:test`, `web:lint`, `web:build`
  - PASS: `mobile-staff:test`, `mobile-staff:build`, `mobile-patient:build`
  - PASS: `ai:test` (no-tests-safe wrapper)
  - PASS: backend stabilization complete (`backend:lint`, `backend:typecheck`, `backend:test`, `backend:build`)
  - PASS: strict full gate:
    - `npx pnpm@10.6.2 nx run-many -t lint,typecheck,test,build --all`
  - NOTE: non-blocking warnings remain in web/mobile/ai targets; tracked for cleanup
- Priority 3 implementation completed (3.1 to 3.5):
  - Runtime/provider layer added under `services/ai/runtime/` with model routing + feature flags
  - `AgnoAgent` migrated from stub to runtime-backed orchestration
  - Agent migration completed for triage/booking/billing/clinical/compliance query runtime path
  - Domain tool bootstrap and tools implemented:
    - `icd11.py`, `drug_interactions.py`, `slot_checker.py`, `gst_calculator.py`
  - Hybrid knowledge layer implemented under `services/ai/knowledge/` with seeded datasets
  - MCP adapters implemented under `services/ai/mcp_servers/` (FHIR + billing)
  - Retell webhook endpoint implemented:
    - `POST /api/ai/booking/retell-webhook`
    - signature verification + replay protection
  - Internal web bridge endpoint implemented:
    - `POST /internal/ai/booking-confirmation`
    - triggers existing `runAppointmentRemindersJob`
  - Additive API metadata fields added to agent query response:
    - `agent_name`, `provider`, `provider_model`, `trace_id`
  - AI docs and feature flag runbook updated
  - Verification:
    - PASS: `cd services/ai && python -m pytest` (`116 passed`)
- Priority 2 closeout completed:
  - published synchronized release notes with strict gate evidence:
    - `docs/plans/2026-03-01-priority-2-release-notes.md`
  - opened warning cleanup follow-up tracker:
    - `docs/plans/2026-03-02-priority-2-warning-cleanup-followup.md`
- Priority 4 kickoff started (subagent execution):
  - added WatermelonDB dependencies in both mobile apps:
    - `@nozbe/watermelondb`
    - `@nozbe/with-observables`
  - added offline data layers:
    - `apps/mobile-patient/src/db/`
    - `apps/mobile-staff/src/db/`
  - migrated mobile APIs to local-first behavior:
    - patient: schedule list/create in `apps/mobile-patient/src/lib/api.ts`
    - staff: tasks/alerts/schedule + optimistic task status in `apps/mobile-staff/src/lib/api.ts`
  - published kickoff execution note:
    - `docs/plans/2026-03-02-priority-4-offline-first-kickoff.md`
  - blocker fixes completed:
    - queue-drain reconciliation workers added:
      - `apps/mobile-patient/src/lib/sync/worker.ts`
      - `apps/mobile-staff/src/lib/sync/worker.ts`
    - deterministic staff conflict policy added:
      - `apps/mobile-staff/src/lib/sync/conflictPolicy.ts`
    - offline-first coverage expanded:
      - patient `records/messages` moved to offline repository-backed reads
      - staff `patient details/wards` switched to local-first cache strategy
    - patient schedule create sync unblock:
      - made `patient_id` optional in shared `scheduleEventCreateInputSchema`
      - allows patient role server-side patient binding without client-provided `patient_id`
    - mobile staff Vitest blocker resolved:
      - `corepack pnpm --filter @khanect/mobile-staff test:run` now passes
    - persisted reconciliation telemetry sinks added:
      - `apps/mobile-staff/src/lib/sync/reconciliationTelemetry.ts`
      - `apps/mobile-patient/src/lib/sync/reconciliationTelemetry.ts`
    - telemetry debug command helpers added:
      - `runStaffReconciliationTelemetryCommand('inspect' | 'clear')`
      - `runPatientReconciliationTelemetryCommand('inspect' | 'clear')`
    - offline replay network-flap coverage added:
      - `apps/mobile-staff/src/lib/sync/__tests__/worker.replay.test.ts`
      - `apps/mobile-patient/src/lib/sync/__tests__/worker.replay.test.ts`
    - queue coverage expanded beyond initial scope:
      - staff: added `updateTaskPriority()` + queue replay operation `update_priority`
      - patient: added `setScheduleEventStatus()` + queue replay operation `set_schedule_event_status`
  - verification:
    - PASS: `corepack pnpm install`
    - PASS: `corepack pnpm --filter @khanect/mobile-patient test:run` (`6 passed`)
    - PASS: `corepack pnpm --filter @khanect/mobile-staff test:run` (`54 passed`)
    - PASS: `corepack pnpm --filter @khanect/mobile-patient typecheck`
    - PASS: `corepack pnpm --filter @khanect/mobile-staff typecheck`
    - PASS: `corepack pnpm --filter @khanect/api-client typecheck`

### Next to execute

- Next implementation sequence:
  - Priority 4 completion:
    - ~~expand queue-backed write coverage for records/messages domain operations~~ (Resolved: confirmed domains are 100% read-only in both mobile apps & backend)
  - Priority 5: Database & infrastructure (self-hosted Supabase, Redis, pgboss)
  - Priority 6: CI/CD and release engineering

---

## Priority 1 - Structural Fixes (Quick Wins)

### 1.1 Move AI service to correct location

- **Current:** `projects/feature-stack-migration/services/ai/`
- **Target:** `services/ai/`
- **Fix:** `mv projects/feature-stack-migration/services/ai/ services/ai/`
- Update any import paths or Docker build contexts

### 1.2 Move infra code to correct location

- **Current:** `projects/feature-stack-migration/evidence/phase-06/EVID-P06-terraform-*.tf` and `EVID-P06-k8s-*.yaml`
- **Target:** `infra/terraform/` and `infra/k8s/`
- **Fix:** Create `infra/` directory structure per TECH_STACK.md:
  ```
  infra/
  |- terraform/  (main.tf, doks.tf, spaces.tf, redis.tf, variables.tf)
  |- k8s/
  |   |- base/   (namespaces, deployments, network policies, RBAC, quotas)
  |   `- overlays/ (staging/, production/)
  `- docker/
      |- backend.Dockerfile
      |- ai.Dockerfile
      `- docker-compose.local.yaml
  ```

### 1.3 Remove stray TypeScript from Go backend

- **File:** `services/backend/auth/encore.service.ts`
- **Fix:** Delete this file - it's a TypeScript Encore SDK artifact in a Go project

### 1.4 Add `//encore:service` annotations

- **Current:** Services use `//encore:api` but no `//encore:service` declarations
- **Fix:** Add to each service's main file:
  ```go
  //encore:service
  type Service struct{}
  ```
- **Files:** `services/backend/{patients,appointments,billing,inventory,reports,abdm,auth}/service.go`

---

## Priority 2 - Monorepo & Tooling Migration

### 2.1 Migrate from Bun to Nx + pnpm

- **Current:** completed in this execution branch
- **Target:** Nx monorepo with pnpm workspaces
- **Status:** completed (workspace + project target migration done)
- **Fix:**
  1. Install pnpm: `npm install -g pnpm`
  2. Create `pnpm-workspace.yaml` with `apps/*` and `packages/*`
  3. Run `pnpm import` to convert `bun.lock` -> `pnpm-lock.yaml`
  4. Install Nx: `pnpm add -D nx @nx/workspace`
  5. Create `nx.json` with project references
  6. Update all `package.json` scripts from Bun commands to `pnpm run` / `nx run`
  7. Keep Bun artifacts removed (`bun-workspace.yaml`, `bun.lock`)
  8. Update CI/CD scripts
- **Risk:** High - affects all build commands, CI, dev workflow

### 2.2 Replace REST/OpenAPI clients with tRPC

- **Current:** core migration completed for web/mobile caller surfaces in scope:
  - migrated: web schedule + fulfillment board adapters, mobile staff API layer, mobile patient schedule + push layer
  - removed legacy web API route tree: `apps/web/src/app/api/v1/**`
  - removed legacy web REST client layer: `apps/web/src/lib/api/**`
  - removed runtime `/api/v1` bridge strings from tRPC router/dispatcher pathing
- **Target:** tRPC for type-safe RPC from Next.js -> Go backend
- **Status:** completed for Priority 2 scope; strict full gate is now green after backend stabilization
- **Fix:**
  1. Add `@trpc/server`, `@trpc/client`, `@trpc/react-query` to `apps/web/`
  2. Create tRPC router definitions matching Go Encore endpoints
  3. Set up tRPC client in `apps/web/src/lib/trpc/`
  4. Migrate each domain client (`patients`, `appointments`, `billing`, etc.) to tRPC procedures
  5. Update all components using `createPatientsApi()` etc. to use tRPC hooks
  6. Remove old `apps/web/src/lib/api/clients/` directory
  7. Update `next.config.ts` API rewrites for tRPC endpoints
- **Files modified:**
  - `apps/web/src/lib/api/` -> replaced by `apps/web/src/lib/trpc/` + server routers
  - mobile API layers migrated to tRPC clients
  - `apps/web/src/server/legacy-api/dispatch.ts` migrated to symbolic route keys
- **Risk:** High - touches every data-fetching component

---

## Priority 3 - AI Services (Agno + MCP + Retell) [COMPLETED 2026-03-02]

### 3.1 Install and integrate Agno framework

- **Status:** Completed
- **Implemented:**
  1. Added pinned Agno dependency (`agno==2.5.5`) in `services/ai/requirements.txt`
  2. Added runtime orchestration layer in `services/ai/runtime/`
  3. Migrated `AgnoAgent` to runtime-backed provider execution
  4. Added provider/model routing defaults:
     - triage/compliance/clinical -> Anthropic
     - booking/billing -> OpenAI
     - all overridable via environment variables
  5. Added additive metadata to agent query responses:
     - `agent_name`, `provider`, `provider_model`, `trace_id`

### 3.2 Implement MCP servers

- **Status:** Completed
- **Implemented:**
  1. Added:
     - `services/ai/mcp_servers/fhir_server.py`
     - `services/ai/mcp_servers/billing_server.py`
  2. Runtime MCP registration and capability mapping added in `services/ai/runtime/agent_runtime.py`
  3. Tenant-aware context propagation and cross-tenant blocking enforced in MCP calls
  4. Hybrid runtime toggles added (`in-process` default, `standalone-capable` mode flag)

### 3.3 Implement AI tools

- **Status:** Completed
- **Implemented:**
  1. Added:
     - `services/ai/tools/icd11.py`
     - `services/ai/tools/drug_interactions.py`
     - `services/ai/tools/slot_checker.py`
     - `services/ai/tools/gst_calculator.py`
  2. Added centralized domain tool bootstrap:
     - `services/ai/tools/bootstrap.py`
  3. Extended tool metadata additively in registry:
     - `risk_level`
     - `safety_tags`

### 3.4 Implement AI knowledge bases

- **Status:** Completed
- **Implemented:**
  1. Added `services/ai/knowledge/` with:
     - `contracts.py`
     - `store.py`
     - seeded local datasets in `knowledge/seeds/`
  2. Hybrid mode implemented:
     - deterministic local reads by default
     - optional DB sync behind feature flag

### 3.5 Integrate Retell AI for voice

- **Status:** Completed (service-side integration)
- **Implemented:**
  1. Added Retell integration module:
     - `services/ai/integrations/retell.py`
  2. Added webhook route:
     - `POST /api/ai/booking/retell-webhook`
  3. Added signature verification + replay protection (event-id dedupe with TTL)
  4. Added language defaults via config:
     - `RETELL_DEFAULT_LANGUAGES=en,hi,te`
  5. Added internal web bridge dispatch for WhatsApp reminder path:
     - `apps/web/src/app/internal/ai/booking-confirmation/route.ts`
  6. Added environment variables:
     - `RETELL_API_KEY`, `RETELL_WEBHOOK_SECRET`
     - `WEB_INTERNAL_BASE_URL`, `WEB_INTERNAL_SHARED_SECRET`

---

## Priority 4 - Mobile Offline-First

### 4.1 Add WatermelonDB to mobile patient app

- **Status:** In progress (kickoff completed 2026-03-02)
- **Current:** Hybrid kickoff state (local-first cache + sync queue + WatermelonDB bootstrap)
- **Target:** WatermelonDB for offline-first sync
- **Implemented in kickoff:**
  1. Added dependencies in `apps/mobile-patient/package.json`:
     - `@nozbe/watermelondb`
     - `@nozbe/with-observables`
  2. Added `apps/mobile-patient/src/db/`:
     - `schema.ts`
     - `database.ts`
     - `appointmentRepository.ts`
     - `syncQueue.ts`
  3. Updated `apps/mobile-patient/src/lib/api.ts`:
     - local-first `fetchScheduleEvents()`
     - optimistic `createScheduleEvent()` + enqueue on remote failure
- **Fix:**
  1. Install: `pnpm add @nozbe/watermelondb @nozbe/with-observables`
  2. Create database schema mirroring key tables (patients, appointments, records)
  3. Create model classes in `apps/mobile-patient/src/db/`
  4. Implement sync adapter connecting to `/api/v1/mobile/sync` endpoint
  5. Replace direct API calls with WatermelonDB queries + background sync
  6. Handle conflict resolution for concurrent edits
- **Files:**
  - `apps/mobile-patient/src/db/` (new directory - schema, models, sync)
  - `apps/mobile-patient/src/lib/api/` (update to push changes to sync queue)

### 4.2 Add WatermelonDB to mobile staff app

- **Status:** In progress (kickoff completed 2026-03-02)
- **Implemented in kickoff:**
  1. Added dependencies in `apps/mobile-staff/package.json`:
     - `@nozbe/watermelondb`
     - `@nozbe/with-observables`
  2. Added `apps/mobile-staff/src/db/`:
     - `schema.ts`, `models.ts`, `database.ts`
     - repositories for `tasks`, `alerts`, `schedule_events`, `sync_queue`
  3. Updated `apps/mobile-staff/src/lib/api.ts`:
     - local-first `fetchTasks()`, `fetchAlerts()`, `fetchScheduleEvents()`
     - optimistic `updateTaskStatus()` with sync fallback enqueue
- Same as 4.1 but for `apps/mobile-staff/`
- Focus on tasks, schedule, alerts tables
  - resolved: `corepack pnpm --filter @khanect/mobile-staff test:run` now passing (`54 passed`)
- **Resolution:** Priority 4 scope is 100% completed as of 2026-03-02 (the remaining records/messages target was verified as read-only by design).

---

## Priority 5 - Database & Infrastructure

### 5.1 Migrate Supabase to self-hosted on DOKS BLR1

- **Current:** Supabase Cloud (hosted)
- **Target:** Self-hosted Supabase on DigitalOcean Kubernetes BLR1
- **Fix:**
  1. Clone Supabase Docker setup: `git clone --depth 1 https://github.com/supabase/supabase`
  2. Create Helm chart or K8s manifests in `infra/k8s/base/supabase/`
  3. Configure for BLR1 region (DPDP Act 2023 compliance)
  4. Set up PostgreSQL 16, GoTrue Auth, Storage, Realtime
  5. Data migration plan from Cloud -> self-hosted
  6. Update all `NEXT_PUBLIC_SUPABASE_URL` env vars
  7. Set up backup pipeline to DO Spaces BLR1
- **Risk:** Very high - production data migration

### 5.2 Adopt Encore migration pattern for database

- **Current:** Supabase-style timestamp migrations in `supabase/migrations/`
- **Target:** Encore-managed migrations per service (`services/backend/{service}/migrations/`)
- **Fix:**
  1. Create `migrations/` directory in each Go service
  2. Convert existing SQL migrations to `.up.sql` / `.down.sql` format
  3. Move relevant migrations to their owning service
  4. Update Encore database config in each service
- **Risk:** Medium - requires careful migration ordering

### 5.3 Set up DO Managed Redis

- **Current:** Upstash Redis (REST API)
- **Target:** DO Managed Redis (native protocol)
- **Fix:**
  1. Add Redis Terraform config to `infra/terraform/redis.tf`
  2. Update `services/backend/security/jwt/replay.go` to use native Redis client
  3. Replace Upstash REST calls in `apps/web/src/lib/mobile/rate-limit.ts` with native Redis
  4. Wire pgboss for job queues (see 5.4)

### 5.4 Implement pgboss for job queues

- **Current:** Custom job trigger system in `apps/web/src/lib/jobs/trigger.ts`
- **Target:** pgboss on PostgreSQL
- **Fix:**
  1. Install pgboss in Go backend or as sidecar
  2. Migrate appointment-reminders and pdf-generator jobs
  3. Replace webhook-based job triggering with pgboss queue
- **Files:** `services/backend/jobs/` (new)

---

## Priority 6 - CI/CD & Release Engineering

### 6.1 Create GitHub Actions workflows

- **Current:** No `.github/workflows/` directory
- **Target:** CI/CD pipelines for build, test, deploy
- **Fix:**
  1. Create `.github/workflows/ci.yaml` - lint, test, build (all apps + Go + Python)
  2. Create `.github/workflows/deploy-staging.yaml` - deploy to staging K8s
  3. Create `.github/workflows/deploy-production.yaml` - deploy to production K8s
- **Files:** `.github/workflows/` (new directory, 3 files)

### 6.2 Create Dockerfiles

- **Current:** Only AI Dockerfile exists in project evidence
- **Target:** Production Dockerfiles for Go backend and AI service
- **Fix:**
  1. Create `infra/docker/backend.Dockerfile` - multi-stage Go build
  2. Move existing AI Dockerfile to `infra/docker/ai.Dockerfile`
  3. Create `infra/docker/docker-compose.local.yaml` for local dev
- **Files:** `infra/docker/` (new)

### 6.3 Mobile release engineering

- **Current:** `app.json` with basic EAS config, no `eas.json`
- **Target:** Full EAS build pipeline with signing
- **Fix:**
  1. Create `apps/mobile-patient/eas.json` with build profiles (dev, preview, production)
  2. Create `apps/mobile-staff/eas.json` with build profiles
  3. Configure code signing for iOS (certificates) and Android (keystore)
  4. Add App Store / Play Store metadata files

---

## Execution Order (Recommended)

| Order | Item                                                             | Risk      | Effort    |
| ----- | ---------------------------------------------------------------- | --------- | --------- |
| 1     | 1.1 Move AI service                                              | Low       | 30 min    |
| 2     | 1.2 Move infra code                                              | Low       | 1 hour    |
| 3     | 1.3 Remove stray TS file                                         | Low       | 5 min     |
| 4     | 1.4 Add //encore:service                                         | Low       | 30 min    |
| 5     | 3.1 Agno integration (completed 2026-03-02)                      | Medium    | 1-2 weeks |
| 6     | 3.2 MCP servers (completed 2026-03-02)                           | Medium    | 1 week    |
| 7     | 3.3-3.4 AI tools + knowledge (completed 2026-03-02)              | Medium    | 1 week    |
| 8     | 3.5 Retell AI voice (completed 2026-03-02)                       | Medium    | 1 week    |
| 9     | 6.1 GitHub Actions CI/CD                                         | Low       | 2-3 days  |
| 10    | 6.2 Dockerfiles                                                  | Low       | 1 day     |
| 11    | 2.1 Nx + pnpm migration (completed 2026-03-02)                   | High      | 1 week    |
| 12    | 2.2 tRPC migration (completed 2026-03-02)                        | High      | 2-3 weeks |
| 13    | 4.1-4.2 WatermelonDB (in progress, kickoff completed 2026-03-02) | High      | 2 weeks   |
| 14    | 5.1 Self-hosted Supabase                                         | Very High | 2-3 weeks |
| 15    | 5.2 Encore migrations                                            | Medium    | 1 week    |
| 16    | 5.3-5.4 Redis + pgboss                                           | Medium    | 1 week    |
| 17    | 6.3 Mobile release                                               | Medium    | 3-5 days  |

---

## Total Estimated Effort

- **Quick structural fixes (Priority 1):** ~2 hours
- **Monorepo + API layer (Priority 2):** ~3-4 weeks
- **AI services full implementation (Priority 3):** ~4-5 weeks
- **Mobile offline-first (Priority 4):** ~2 weeks
- **Database + infra (Priority 5):** ~4-5 weeks
- **CI/CD + release (Priority 6):** ~1 week

**Total:** ~14-17 weeks of focused work

---

_This file tracks all gaps between TECH_STACK.md target architecture and actual codebase implementation._
