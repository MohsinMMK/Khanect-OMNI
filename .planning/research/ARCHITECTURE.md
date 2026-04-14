# Research: Architecture Integration for v0.2

**Date:** 2026-04-14  
**Milestone:** v0.2 Production & Platform Expansion  
**Scope:** Integration analysis for four target feature areas against the existing Khanect OMNI architecture.

---

## Integration Overview

The v0.2 milestone introduces four parallel workstreams that touch every layer of the stack:

1. **OpenFGA Enforcement Rollout** — moves authorization from "disabled" (allow-all fallback) through "shadow" mode to eventual "enforce" mode.
2. **Billing & Reports** — un-stubs two backend endpoints (invoice PDFs, claim document uploads) and adds a scheduled report execution engine.
3. **Voice Pilot Deployment** — provisions LiveKit Cloud, adds missing backend API surfaces for token generation, and validates end-to-end on physical devices.
4. **Mobile Clinical Workspace** — extends the staff mobile app (`apps/mobile-staff`) with provider-grade clinical capabilities currently only available on web.

All four share common dependencies:
- **Tenant isolation** (RLS + `tenantFunctionMiddleware`) must remain intact.
- **Audit logging** (`backend/auditlog`) must cover new mutations.
- **Data-layer contracts** (`packages/data-layer`) must be updated before frontend/mobile work begins.
- **Storage infrastructure** (object storage for PDFs, claim docs, and report exports) is currently unprovisioned.

---

## OpenFGA Enforcement

### Current State
- The OpenFGA authorization model is defined in `config/openfga/authorization-model.fga` with `user`, `tenant`, `patient`, and `appointment` types.
- The web app has a complete client stack (`apps/web-vite/src/lib/auth/openfga-client.ts`, `check.ts`, and `authorization.ts` middleware) supporting three modes: `disabled` | `shadow` | `enforce`.
- **Enforcement is currently disabled** because `isOpenFgaConfigured()` returns `false` — no `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, or `OPENFGA_AUTHORIZATION_MODEL_ID` environment variables are set.
- Backend Go services do **not** perform OpenFGA checks today; authorization is implicitly handled by RLS + tenant context.

### New Components
| Component | Location | Purpose |
|-----------|----------|---------|
| OpenFGA Server Deployment | `infra/k8s/` (new) or managed instance | Core authorization engine (not yet deployed per AGENTS.md) |
| Tuple Sync Job | `scripts/openfga/` or backend service | Dry-run tuple synchronization before shadow/enforce promotion |
| OpenFGA Model Extensions | `config/openfga/authorization-model.fga` | Add `billing`, `report`, `document`, `claim` relations |
| Backend Authorization Wrapper | `services/backend/` (new shared package) | Go-side OpenFGA client for Encore services |
| Shadow Mode Observability Dashboard | Web admin route | Review would-deny decisions during shadow mode |

### Modified Components
- **`config/openfga/authorization-model.fga`** — extend model to cover v0.2 surfaces (billing invoices, insurance claims, reports, documents).
- **`apps/web-vite/src/lib/auth/check.ts`** — add billing/report actions to `AuthorizationAction` union; ensure shadow logging captures new surfaces.
- **`apps/web-vite/src/lib/server-fns/middleware/authorization.ts`** — wire new actions into server functions for billing, reports, and voice.
- **All 15 web server function files** (`apps/web-vite/src/lib/server-fns/*.ts`) — opt-in to `createAuthorizationMiddleware` for sensitive routes.
- **Backend Go services** (`billing`, `reports`, `patients`, `appointments`, `agent`) — add ReBAC checks at API boundaries if enforcing backend-to-backend calls.

### Data Flow Changes
1. **Current flow:** `JWT → tenantFunctionMiddleware → allow-all fallback → RLS → DB`
2. **Shadow mode flow:** `JWT → tenantFunctionMiddleware → OpenFGA check (logs would-deny) → allow-all fallback → RLS → DB`
3. **Enforce mode flow:** `JWT → tenantFunctionMiddleware → OpenFGA check (denies on failure) → RLS → DB`
4. **Backend inter-service flow (new):** Encore service A → shared OpenFGA client → decision → service B call. This is the largest architectural change because Go services currently trust tenant context alone.

### Critical Gaps
- The `lifecycle.json` coverage gate is set to `tenant-patient-appointment` with `driftBlocksPromotion: true`. All new v0.2 surfaces (billing, reports, claims) must be added to the model **before** enforce mode can be safely enabled, or they must be explicitly excluded from the rollout surface.
- No backend OpenFGA client exists today; building one is a prerequisite for backend enforcement.

---

## Billing & Reports

### Current State
- **Backend billing service** (`services/backend/billing/`) has fully implemented CRUD for invoices, payments, and insurance claims with audit logging.
- **Two intentional stubs** exist:
  - `GetInvoicePDF` (`invoice.go:357`) — returns `fmt.Errorf("PDF generation not yet implemented")`
  - `UploadClaimDocument` (`claim.go:230`) — returns `fmt.Errorf("document upload not yet implemented")`
- **Reports service** (`services/backend/reports/`) has on-demand inventory reports and a `scheduled_reports` table, but `CreateScheduledReport` uses a simplified 24h next-run calculation and there is **no report execution scheduler** (cron worker).
- **Web frontend** (`apps/web-vite/src/routes/_authenticated._admin.billing.lazy.tsx`) renders a sales dashboard but uses `fetchTenantBilling` (a simplified BFF helper) rather than calling the Encore billing service directly.
- **Storage infrastructure** is unprovisioned: `infra/terraform/spaces.tf` has DO Spaces buckets commented out.

### New Components
| Component | Location | Purpose |
|-----------|----------|---------|
| PDF Generation Service | `services/backend/billing/pdf.go` + external engine | Generate invoice PDFs (Gotenberg or `chromedp` + `gofpdf`) |
| Object Storage Client | `packages/shared/src/storage/` or backend package | Upload/download claim documents and report exports |
| Report Scheduler Worker | `services/backend/jobs/` or `services/backend/reports/scheduler.go` | Poll `scheduled_reports` table and execute jobs |
| Report Export Formatter | `services/backend/reports/export.go` | Convert report data to CSV/PDF/XLSX |
| Billing Web Routes (expanded) | `apps/web-vite/src/routes/_authenticated._admin.billing.*` | Invoice detail, claim management, report scheduling UI |
| Mobile Billing Summary Runtime | `apps/mobile-staff/src/lib/data-layer/runtime.ts` | Inject billing queries into staff mobile (currently omitted) |

### Modified Components
- **`services/backend/billing/invoice.go`** — replace `GetInvoicePDF` stub with actual PDF generation pipeline.
- **`services/backend/billing/claim.go`** — replace `UploadClaimDocument` stub with presigned-upload or direct-to-storage logic; add `ListClaimDocuments` endpoint.
- **`services/backend/reports/service.go`** — implement a proper cron-aware next-run calculator; add `ExecuteScheduledReport` endpoint.
- **`services/backend/reports/migrations/`** — add `report_jobs` execution tracking table if not present.
- **`apps/web-vite/src/lib/server-fns/billing.ts`** — expand from simple `listBillingServerFn` / `recordPaymentServerFn` to proxy full Encore billing APIs (invoices, claims, reports).
- **`packages/data-layer/src/contracts/billing.ts`** — add Valibot schemas for `CreateInvoiceRequest`, `ClaimListCriteria`, `ScheduledReport`, etc., to support full frontend/mobile typing.
- **`infra/terraform/spaces.tf`** — uncomment and provision DigitalOcean Spaces buckets for documents and reports (DPDP-compliant BLR1 region).

### Data Flow Changes
1. **Invoice PDF:**
   - Web admin clicks "Download PDF" → server function → Encore `GetInvoicePDF` → PDF engine renders from invoice + items data → binary response → browser download.
2. **Claim Document Upload:**
   - Web/mobile selects file → server function requests presigned URL (or Encore accepts multipart) → upload to Spaces/MinIO → metadata stored in `claim_documents` table → audit log.
3. **Scheduled Report:**
   - Admin creates scheduled report → `CreateScheduledReport` stores config → scheduler worker (cron) polls table → on match, runs report query → formatter exports to CSV/PDF → uploads to storage → notifies recipients.

### Critical Gaps
- No object storage is live; uploading anything requires Spaces/MinIO credentials and bucket provisioning first.
- The web billing UI is currently a lightweight dashboard; full invoice/claim management UI does not exist.
- Report formats `pdf` and `xlsx` are declared in `reports.go` but no formatter implementation exists.

---

## Voice Pilot

### Current State
- **Backend agent service** has a complete LiveKit voice gateway implementation:
  - `livekit_agent.go` — server-side agent joining rooms, STT → LLM → TTS pipeline, data-channel escalation
  - `livekit_token.go` — room creation, client/agent JWT generation, structured error payloads
  - `livekit_config.go` — env-var based config (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`)
- **Web frontend** (`apps/web-vite/src/routes/_authenticated.voice.index.lazy.tsx`) has a voice call page using `useLiveKit`, `PreJoin`, `ActiveCall`, and `CallControls`.
- **Feature flagging** exists: `isVoiceEnabledForTenant` checks `featureFlags.VoiceEnabled && s.livekitConfig != nil`.
- **Missing backend API surface:** The web server function `requestLiveKitTokenServerFn` (`apps/web-vite/src/lib/server-fns/livekit.ts`) calls `${liveKitServerConfig.apiUrl}/agent/livekit/token`, but **no such Encore API endpoint exists** in `services/backend/agent/api.go`. The `createVoiceToken` function in `livekit_token.go` is an internal method, not exposed as an `encore:api` route. The same gap exists for `/agent/livekit/session/end`.

### New Components
| Component | Location | Purpose |
|-----------|----------|---------|
| LiveKit Token API Endpoint | `services/backend/agent/api.go` (or new `voice_api.go`) | Expose `POST /api/ai/livekit/token` mapped to `createVoiceToken` |
| LiveKit Session End Endpoint | `services/backend/agent/api.go` | Expose `POST /api/ai/livekit/session/end` for graceful agent disconnect |
| Mobile Voice Screen | `apps/mobile-patient/src/app/voice/` (or staff equivalent) | Native voice entry point with LiveKit React Native SDK |
| LiveKit Cloud Project | External (LiveKit Cloud) | Production-ready WebRTC infrastructure |
| Physical Device Test Suite | `docs/operations/voice/` + test scripts | End-to-end validation on Android/iOS hardware |

### Modified Components
- **`services/backend/agent/api.go`** — add `encore:api public` endpoints for LiveKit token generation and session termination. Must resolve identity via `resolveIdentity(ctx)` consistent with other agent APIs.
- **`apps/web-vite/src/lib/server-fns/livekit.ts`** — update URLs to match actual Encore API paths (likely `/api/ai/livekit/token` rather than `/agent/livekit/token`).
- **`apps/web-vite/src/lib/livekit/config.ts`** — ensure `apiUrl` points to Encore backend, not a separate LiveKit server.
- **`apps/mobile-patient/` or `apps/mobile-staff/`** — add voice route, LiveKit RN hooks, and deep-link handling for voice sessions.
- **K8s Secrets / `.env.local`** — inject `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` for staging and production.

### Data Flow Changes
1. **Current (broken) web flow:**
   - User clicks "Start Call" → `useLiveKit.startCall()` → `requestLiveKitTokenServerFn` → **404/500 because `/agent/livekit/token` does not exist**.
2. **Fixed web flow:**
   - User clicks "Start Call" → server function → `POST /api/ai/livekit/token` → Encore creates LiveKit room → generates client JWT → returns `{token, url, roomName, sessionId}` → web connects via `livekit-client` → backend agent goroutine joins room → STT/LLM/TTS pipeline runs.
3. **Mobile flow (new):**
   - Patient/staff opens voice screen → mobile runtime requests token (via tRPC or direct fetch) → connects via `@livekit/react-native` → same backend agent pipeline.

### Critical Gaps
- **Missing Encore API routes** for token and session management block all voice integration.
- LiveKit Cloud project is not provisioned; self-hosted LiveKit on DOKS is also not deployed.
- Mobile LiveKit React Native SDK is not currently a dependency of either mobile app.
- No automated or manual test plan for physical devices exists outside of documentation stubs.

---

## Mobile Clinical Workspace

### Current State
- **Staff mobile app** (`apps/mobile-staff/`) has:
  - Tab shell: Rounds, Tasks, Schedule, Alerts, Profile (`(tabs)/_layout.tsx`)
  - Patient detail screen at `patient/[id].tsx` with three tabs: Overview, Appointments, Tasks
  - Uses `createMobileStaffRuntime()` bridging tRPC calls for patients, tasks, wards, alerts, and schedule
- **Web provider workspace** (`/provider/patients/:id`) is fully featured with clinical notes, vitals, care plans, lab summaries, prescriptions, etc.
- **Mobile runtime explicitly omits billing and compliance summaries** with a comment: "staff uses different billing/compliance workflows."

### New Components
| Component | Location | Purpose |
|-----------|----------|---------|
| Clinical Notes Screen | `apps/mobile-staff/src/app/patient/[id]/notes.tsx` | View/add/edit patient clinical notes |
| Vitals Screen | `apps/mobile-staff/src/app/patient/[id]/vitals.tsx` | View and capture vital signs |
| Labs Screen | `apps/mobile-staff/src/app/patient/[id]/labs.tsx` | View lab summaries and results |
| Care Plan Screen | `apps/mobile-staff/src/app/patient/[id]/care-plan.tsx` | View active care plans |
| Mobile tRPC Clinical Router | `services/backend/trpc/mobile.ts` (or existing router extension) | Expose note/vital/lab/care-plan queries and mutations |
| Data-Layer Clinical Contracts | `packages/data-layer/src/contracts/patients.ts` (expand) | Valibot schemas for mobile clinical payloads |

### Modified Components
- **`apps/mobile-staff/src/app/patient/[id].tsx`** — expand from 3 tabs to 6+ tabs (overview, appointments, tasks, notes, vitals, labs, care-plan) or introduce a sub-router.
- **`apps/mobile-staff/src/lib/data-layer/runtime.ts`** — inject new clinical runtime methods: `getPatientNotes`, `createNote`, `getPatientVitals`, `recordVital`, `getPatientLabs`, `getPatientCarePlan`.
- **Backend tRPC or Encore APIs** — ensure mobile-facing clinical endpoints exist. The web uses server functions → Supabase/Encore; mobile uses tRPC. If tRPC routers don't yet expose clinical data, they must be added.
- **`apps/mobile-staff/src/app/(tabs)/_layout.tsx`** — consider adding a quick-access "Patients" tab or keeping patient access via scan/rounds workflow.

### Data Flow Changes
1. **Notes:**
   - Mobile selects "Notes" tab → `usePatientNotesQuery(runtime, patientId)` → tRPC `mobile.patients.notes.list` → backend `patients` or `clinical` Encore service → tenant-scoped DB query → cached in TanStack Query.
2. **Vitals capture:**
   - Nurse enters vitals → tRPC mutation → backend validates 24h edit window + author check (existing server-side enforcement) → inserts into vitals table → audit log → invalidates query cache.
3. **Labs:**
   - Read-only list of lab summaries → tRPC query → backend joins lab results tables → mobile renders cards.

### Critical Gaps
- The mobile tRPC client currently only wires `patients.list`, `patients.get`, `tasks.list`, `wards.list`, `alerts.list`, and `schedule.events`. There is **no tRPC surface for clinical notes, vitals, labs, or care plans**.
- The web provider clinical workspace likely calls web-specific server functions that hit Supabase directly. Mobile cannot reuse those; it needs tRPC or Encore endpoints.
- The 24h clinical note edit window is enforced server-side in web server functions; mobile mutations must route through the same enforcement layer.

---

## Suggested Build Order

The following order respects dependencies and minimizes blocked workstreams:

### Phase 1: Infrastructure & Shared Foundations (Weeks 1–2)
1. **Provision object storage** — uncomment `infra/terraform/spaces.tf`, create BLR1 buckets for documents and reports, add secrets to K8s/GitHub.
2. **Provision LiveKit Cloud** — create project, obtain `LIVEKIT_URL/API_KEY/API_SECRET`, add to env configs.
3. **OpenFGA model extensions** — add billing, report, claim, document relations to `authorization-model.fga`.
4. **Data-layer contract expansion** — add billing, report, clinical mobile schemas to `packages/data-layer/src/contracts/`.

### Phase 2: Backend API Surface (Weeks 2–4)
5. **Billing un-stubbing**
   - Implement `GetInvoicePDF` (choose Gotenberg or Go-native PDF library).
   - Implement `UploadClaimDocument` with storage client integration.
   - Add `ListClaimDocuments` endpoint.
6. **Report scheduler**
   - Build cron-aware next-run calculator.
   - Implement `ExecuteScheduledReport` and report export formatters (CSV first, PDF/XLSX second).
7. **Voice backend APIs**
   - Expose `POST /api/ai/livekit/token` and `POST /api/ai/livekit/session/end` in `services/backend/agent/api.go`.
   - Wire web server functions to real Encore paths.
8. **Mobile clinical tRPC surface**
   - Add tRPC routers/mutations for notes, vitals, labs, care plans (reusing existing Encore services).

### Phase 3: Web Frontend & Admin Tools (Weeks 4–5)
9. **Billing web expansion**
   - Expand `apps/web-vite/src/lib/server-fns/billing.ts` to proxy full Encore billing APIs.
   - Build invoice detail, claim management, and report scheduling UI.
10. **Voice web validation**
    - End-to-end test voice route on staging with LiveKit Cloud.
    - Add admin observability for voice sessions.
11. **OpenFGA shadow mode rollout**
    - Deploy OpenFGA server, publish model, run tuple sync.
    - Switch `OPENFGA_ENFORCEMENT_MODE=shadow` in staging.
    - Monitor would-deny logs for 1–2 weeks.

### Phase 4: Mobile Clinical Workspace (Weeks 5–6)
12. **Mobile runtime injection**
    - Update `createMobileStaffRuntime()` with clinical hooks.
13. **Mobile screens**
    - Build notes, vitals, labs, and care-plan tabs/screens.
    - Integrate with tRPC clinical surface.
14. **Mobile voice integration (optional pilot scope)**
    - Add `@livekit/react-native` dependency, voice screen, and token flow.

### Phase 5: Hardening & Enforcement (Weeks 7–8)
15. **OpenFGA enforce mode**
    - Promote to `enforce` in staging, then production after drift review.
    - Add backend Go authorization wrapper if enforcing inter-service calls.
16. **Physical device testing**
    - Run voice pilot on Android/iOS hardware.
    - Validate mobile clinical workspace on nursing staff devices.
17. **Preflight & release**
    - Run `pnpm nx run-many -t lint,typecheck,test,build --all` and `go test ./...`.

### Dependency Graph Summary
```
Infrastructure (Storage + LiveKit)
         │
         ├──────────────────┬──────────────────┐
         ▼                  ▼                  ▼
   Data-Layer Contracts  OpenFGA Model     Backend APIs
         │                  │         (Billing / Voice / Clinical)
         │                  │                  │
         └──────────────────┼──────────────────┘
                            ▼
                    Web Frontend + Mobile
                            │
                            ▼
                 Shadow Mode → Physical Testing → Enforce Mode
```

---

*Research compiled from codebase audit on 2026-04-14.*
