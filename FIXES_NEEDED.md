# Fixes Needed â€” Align Codebase to TECH_STACK.md

> **Created:** 2026-02-28
> **Reference:** `projects/feature-stack-migration/docs/TECH_STACK.md`
> **Goal:** Make the actual implementation match the target architecture

## Execution Status (2026-03-01)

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

### Next to execute
- Priority 2 closeout:
  - Publish synchronized release notes with strict gate evidence
  - Track non-blocking warnings as cleanup items
- Next implementation sequence:
  - 3.1 Agno integration
  - 3.2 MCP servers
  - 3.3 AI tools
  - 3.4 AI knowledge bases

---

## Priority 1 â€” Structural Fixes (Quick Wins)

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
  â”œâ”€â”€ terraform/  (main.tf, doks.tf, spaces.tf, redis.tf, variables.tf)
  â”œâ”€â”€ k8s/
  â”‚   â”œâ”€â”€ base/   (namespaces, deployments, network policies, RBAC, quotas)
  â”‚   â””â”€â”€ overlays/ (staging/, production/)
  â””â”€â”€ docker/
      â”œâ”€â”€ backend.Dockerfile
      â”œâ”€â”€ ai.Dockerfile
      â””â”€â”€ docker-compose.local.yaml
  ```

### 1.3 Remove stray TypeScript from Go backend
- **File:** `services/backend/auth/encore.service.ts`
- **Fix:** Delete this file â€” it's a TypeScript Encore SDK artifact in a Go project

### 1.4 Add `//encore:service` annotations
- **Current:** Services use `//encore:api` but no `//encore:service` declarations
- **Fix:** Add to each service's main file:
  ```go
  //encore:service
  type Service struct{}
  ```
- **Files:** `services/backend/{patients,appointments,billing,inventory,reports,abdm,auth}/service.go`

---

## Priority 2 â€” Monorepo & Tooling Migration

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

## Priority 3 â€” AI Services (Agno + MCP + Retell)

### 3.1 Install and integrate Agno framework
- **Current:** `agno` commented out in `requirements.txt`, `AgnoAgent` is a stub returning hardcoded strings
- **Target:** Agno 2.5.3 with real LLM-powered agents
- **Fix:**
  1. Add `agno>=2.5.3` to `requirements.txt` (or `pyproject.toml`)
  2. Rewrite `services/ai/agents/base.py` to use real Agno `Agent` class
  3. Rewrite each agent file to use Agno patterns:
     - `agents/triage.py` â€” Claude Sonnet 4.5, ICD-11 tools, department routing
     - `agents/booking.py` â€” GPT-4.1, slot checking, appointment booking tools
     - `agents/billing.py` â€” Invoice generation, GST calculation tools
     - `agents/clinical.py` â€” Prescription, drug interaction tools
     - `agents/compliance.py` â€” FHIR validation, ABDM compliance tools
  4. Implement `AgentOS` pattern from TECH_STACK.md (`services/ai/agent_os.py`)
  5. Wire agents to real LLM APIs (Claude, GPT) with proper API keys
- **Files:** `services/ai/agents/*.py`, `services/ai/agent_os.py` (new)

### 3.2 Implement MCP servers
- **Current:** Don't exist
- **Target:** FHIR MCP server + Billing MCP server
- **Fix:**
  1. Create `services/ai/mcp_servers/fhir_server.py`:
     - `get_patient_record` tool (by ABHA number)
     - `validate_fhir_bundle` tool (ABDM IG v6.5)
     - `search_observations` tool (by LOINC code)
  2. Create `services/ai/mcp_servers/billing_server.py`:
     - Invoice tools, GST calculation, insurance processing
  3. Register MCP servers in `agent_os.py`
- **Files:** `services/ai/mcp_servers/` (new directory)

### 3.3 Implement AI tools
- **Current:** `services/ai/tools/` has only `__init__.py`, `registry.py`, `safety.py`
- **Target:** Domain-specific tools for agents
- **Fix:**
  1. Create `services/ai/tools/icd11.py` â€” ICD-11 symptom coding
  2. Create `services/ai/tools/drug_interactions.py` â€” Drug interaction checking
  3. Create `services/ai/tools/slot_checker.py` â€” Real-time slot availability (calls Go backend)
  4. Create `services/ai/tools/gst_calculator.py` â€” Indian GST calculation
- **Files:** `services/ai/tools/` (4 new files)

### 3.4 Implement AI knowledge bases
- **Current:** Don't exist
- **Target:** Knowledge bases for agent reasoning
- **Fix:**
  1. Create `services/ai/knowledge/drug_database.py`
  2. Create `services/ai/knowledge/icd11_codes.py`
- **Files:** `services/ai/knowledge/` (new directory)

### 3.5 Integrate Retell AI for voice
- **Current:** Zero implementation
- **Target:** Retell AI for Hindi/English/Telugu STT/TTS with PSTN/SIP
- **Fix:**
  1. Add Retell AI SDK to `requirements.txt`
  2. Create webhook handler: `POST /api/ai/booking/retell-webhook`
  3. Wire Retell â†’ booking agent â†’ Go backend slot API â†’ WhatsApp confirmation
  4. Configure Retell AI dashboard with phone numbers and language settings
  5. Add `RETELL_API_KEY` to environment config
- **Files:** `services/ai/app/main.py` (new route), `services/ai/integrations/retell.py` (new)

---

## Priority 4 â€” Mobile Offline-First

### 4.1 Add WatermelonDB to mobile patient app
- **Current:** AsyncStorage + SecureStore + React Query (no local DB)
- **Target:** WatermelonDB for offline-first sync
- **Fix:**
  1. Install: `pnpm add @nozbe/watermelondb @nozbe/with-observables`
  2. Create database schema mirroring key tables (patients, appointments, records)
  3. Create model classes in `apps/mobile-patient/src/db/`
  4. Implement sync adapter connecting to `/api/v1/mobile/sync` endpoint
  5. Replace direct API calls with WatermelonDB queries + background sync
  6. Handle conflict resolution for concurrent edits
- **Files:**
  - `apps/mobile-patient/src/db/` (new directory â€” schema, models, sync)
  - `apps/mobile-patient/src/lib/api/` (update to push changes to sync queue)

### 4.2 Add WatermelonDB to mobile staff app
- Same as 4.1 but for `apps/mobile-staff/`
- Focus on tasks, schedule, alerts tables

---

## Priority 5 â€” Database & Infrastructure

### 5.1 Migrate Supabase to self-hosted on DOKS BLR1
- **Current:** Supabase Cloud (hosted)
- **Target:** Self-hosted Supabase on DigitalOcean Kubernetes BLR1
- **Fix:**
  1. Clone Supabase Docker setup: `git clone --depth 1 https://github.com/supabase/supabase`
  2. Create Helm chart or K8s manifests in `infra/k8s/base/supabase/`
  3. Configure for BLR1 region (DPDP Act 2023 compliance)
  4. Set up PostgreSQL 16, GoTrue Auth, Storage, Realtime
  5. Data migration plan from Cloud â†’ self-hosted
  6. Update all `NEXT_PUBLIC_SUPABASE_URL` env vars
  7. Set up backup pipeline to DO Spaces BLR1
- **Risk:** Very high â€” production data migration

### 5.2 Adopt Encore migration pattern for database
- **Current:** Supabase-style timestamp migrations in `supabase/migrations/`
- **Target:** Encore-managed migrations per service (`services/backend/{service}/migrations/`)
- **Fix:**
  1. Create `migrations/` directory in each Go service
  2. Convert existing SQL migrations to `.up.sql` / `.down.sql` format
  3. Move relevant migrations to their owning service
  4. Update Encore database config in each service
- **Risk:** Medium â€” requires careful migration ordering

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

## Priority 6 â€” CI/CD & Release Engineering

### 6.1 Create GitHub Actions workflows
- **Current:** No `.github/workflows/` directory
- **Target:** CI/CD pipelines for build, test, deploy
- **Fix:**
  1. Create `.github/workflows/ci.yaml` â€” lint, test, build (all apps + Go + Python)
  2. Create `.github/workflows/deploy-staging.yaml` â€” deploy to staging K8s
  3. Create `.github/workflows/deploy-production.yaml` â€” deploy to production K8s
- **Files:** `.github/workflows/` (new directory, 3 files)

### 6.2 Create Dockerfiles
- **Current:** Only AI Dockerfile exists in project evidence
- **Target:** Production Dockerfiles for Go backend and AI service
- **Fix:**
  1. Create `infra/docker/backend.Dockerfile` â€” multi-stage Go build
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

| Order | Item | Risk | Effort |
|---|---|---|---|
| 1 | 1.1 Move AI service | Low | 30 min |
| 2 | 1.2 Move infra code | Low | 1 hour |
| 3 | 1.3 Remove stray TS file | Low | 5 min |
| 4 | 1.4 Add //encore:service | Low | 30 min |
| 5 | 3.1 Agno integration | Medium | 1-2 weeks |
| 6 | 3.2 MCP servers | Medium | 1 week |
| 7 | 3.3-3.4 AI tools + knowledge | Medium | 1 week |
| 8 | 3.5 Retell AI voice | Medium | 1 week |
| 9 | 6.1 GitHub Actions CI/CD | Low | 2-3 days |
| 10 | 6.2 Dockerfiles | Low | 1 day |
| 11 | 2.1 Nx + pnpm migration | High | 1 week |
| 12 | 2.2 tRPC migration | High | 2-3 weeks |
| 13 | 4.1-4.2 WatermelonDB | High | 2 weeks |
| 14 | 5.1 Self-hosted Supabase | Very High | 2-3 weeks |
| 15 | 5.2 Encore migrations | Medium | 1 week |
| 16 | 5.3-5.4 Redis + pgboss | Medium | 1 week |
| 17 | 6.3 Mobile release | Medium | 3-5 days |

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

*This file tracks all gaps between TECH_STACK.md target architecture and actual codebase implementation.*

