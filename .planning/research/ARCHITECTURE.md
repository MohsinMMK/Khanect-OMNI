# Architecture Research

**Domain:** Multi-tenant hospital management platform — production authorization, voice, health data exchange, and nurse workflows
**Researched:** 2026-03-20
**Confidence:** HIGH (based on direct codebase inspection; WebSearch unavailable)

## Standard Architecture

### System Overview — v2.17 Target State

```
┌──────────────────────────────────────────────────────────────────────────┐
│                            CLIENT LAYER                                   │
├─────────────────┬──────────────────┬───────────────────────────────────┤
│   Web Dashboard │  Patient Mobile  │         Staff Mobile              │
│   (Next.js 16)  │   (Expo 55)      │         (Expo 55)                 │
│                 │  + compliance    │  + nurse vitals/handoff screens   │
│                 │  + billing views │                                   │
└────────┬────────┴────────┬─────────┴─────────────────────────────────┘
         │                 │ tRPC / mobile contract
         └─────────────────┴────────────────┐
                                            ▼
                           ┌────────────────────────────────┐
                           │       Next.js API Routes        │
                           │  /api/trpc/* /api/ai/*          │
                           └──────────┬─────────────────────┘
                                      │
         ┌────────────────────────────┼──────────────────────────────┐
         │                            │                              │
         ▼                            ▼                              ▼
┌─────────────────┐       ┌───────────────────────┐    ┌────────────────────┐
│  tRPC Routers   │       │    Go Agent Service   │    │   ABDM Service     │
│  compliance.ts  │       │  /api/ai/* endpoints  │    │  /abdm/callback/*  │
│  mobile.ts      │       │  ABDM tools in agent  │    │  (Encore service)  │
│  schedule.ts    │       └──────────┬────────────┘    └────────────────────┘
└────────┬────────┘                  │
         │          ┌────────────────┼────────────────────┐
         │          │                │                    │
         │          ▼                ▼                    ▼
         │   ┌─────────────┐ ┌─────────────┐   ┌─────────────────┐
         │   │  Clinical   │ │   LiveKit   │   │   OpenFGA       │
         │   │  Agent      │ │   Cloud     │   │   Server        │
         │   │  +Nurse     │ │  (WebRTC)   │   │  (NEW - DOKS    │
         │   │  +ABDM tools│ │             │   │   auth ns)      │
         │   └─────────────┘ └─────────────┘   └─────────────────┘
         │
         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                         DATA LAYER (DOKS BLR1)                          │
│  CloudNativePG   │  Redis     │  OpenFGA DB   │  ABDM DB               │
│  (10 databases)  │  (data ns) │  (auth ns)    │  (abdm Encore DB)      │
└────────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Existing vs New |
|-----------|----------------|-----------------|
| tRPC compliance router | Compliance read/write, alert management | EXISTING — extend for nurse tools |
| tRPC mobile router | Patient/staff mobile API, sync | EXISTING — extend for nurse handoff |
| Go agent service | AI pipeline, tool catalog, voice, ABDM agent tools | EXISTING — extend tools |
| Go abdm service | ABHA linking, consent, HIP/HIU callbacks | EXISTING — extend HIP data push |
| OpenFGA server | Fine-grained authorization enforcement | NEW — deploy to auth namespace |
| LiveKit Cloud | Production WebRTC SFU | EXISTING client — add production keys |
| Nurse clinical tools | Vitals, medication, care notes, handoff | NEW — in agent ToolCatalog + tRPC |

---

## Integration Points: New vs Modified

### 1. OpenFGA Production Deployment

**What is new:** The OpenFGA server itself. The web app already has the full client implementation (`apps/web/src/lib/auth/openfga.ts`), model (`config/openfga/authorization-model.fga`), rollout checklist, and authorization matrix. None of that needs to change.

**Where it goes:** New `auth` namespace on DOKS BLR1, or reuse `supabase` namespace. The `auth` namespace is cleaner because OpenFGA is authorization infrastructure, not a Supabase component. A dedicated namespace also allows separate resource quotas and network policies.

**Storage backend:** OpenFGA supports PostgreSQL as its data store. The existing CloudNativePG cluster already has an `auth` database provisioned for the Go `auth` service. OpenFGA needs its own database — either a new `openfga` database in the existing CloudNativePG cluster (cheapest, no new infrastructure) or a separate schema in the `auth` database (fragile — shared migrations). Recommended: add `openfga` as the 11th database in the existing CloudNativePG cluster via the operator config in `infra/k8s/supabase/cloudnative-pg.yaml`.

**How web app connects:** Three environment variables on the `khanect-web` VPS container:
```
OPENFGA_API_URL=http://openfga.auth.svc.cluster.local:8080
OPENFGA_STORE_ID=<store-id>
OPENFGA_AUTHORIZATION_MODEL_ID=<model-id>
```
The URL uses in-cluster DNS if OpenFGA is on DOKS and the web app is on the same cluster. However, the web app runs on the Hostinger VPS, not on DOKS. This means the OpenFGA API URL must be an externally reachable endpoint, or an ingress must expose OpenFGA through `db.khanect.com` (the existing Supabase / Kong ingress endpoint). Recommended approach: expose OpenFGA via a dedicated ingress on `openfga.khanect.com` with TLS, or route through Kong if Kong can forward to in-cluster services. A dedicated ingress is simpler and avoids Kong config complexity.

**Deployment artifact:** New `infra/k8s/auth/openfga.yaml` — Deployment, Service, Ingress. Mirrors the pattern of `infra/k8s/supabase/` manifests.

**Sequence before enforce:**
1. Add `openfga` database to CloudNativePG cluster config
2. Deploy OpenFGA Deployment + Service + Ingress to `auth` namespace
3. Run `fga store create` + `fga model write` against the deployed server using `config/openfga/authorization-model.fga`
4. Write initial tuples for existing tenant-user memberships (script or migration)
5. Configure `khanect-web` container env vars
6. Set `OPENFGA_ENFORCEMENT_MODE=shadow` and validate via existing observability events
7. Follow `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`

**Authorization model changes for v2.17:** The existing model covers patient, appointment, and tenant relations. Nurse tools need `nurse` as a distinct role in the model — currently `CompatRoleNurse` exists in the agent ToolCatalog but the OpenFGA model only has `provider`, `receptionist`, `admin`, `fulfillment`, `patient`. Adding `nurse` to the model requires:
- New `define nurse: [user]` relation on `tenant`
- `can_edit_clinical` on `patient` should include `tenant#nurse` for vitals/care notes but not diagnosis (that stays provider-only)
- This is a model version bump — OpenFGA supports multiple model versions, callers reference by `AUTHORIZATION_MODEL_ID`

**Files to modify:**
- `config/openfga/authorization-model.fga` — add nurse relation
- `apps/web/src/lib/auth/openfga.ts` — add `nurse` to `ROLE_TO_RELATION` map
- `apps/web/src/lib/auth/openfga.test.ts` — add nurse matrix tests
- New: `infra/k8s/auth/openfga.yaml`
- New: `infra/k8s/auth/kustomization.yaml`

---

### 2. LiveKit Cloud Production

**What is new:** Production API keys and config. No code changes needed.

**Current state:** `livekit_config.go`, `livekit_token.go`, `livekit_agent.go` are complete. `audio_publish_cgo.go` is complete behind `livekit_audio` build tag. The mobile `useVoiceRoom.ts`, `VoiceButton.tsx`, `voice-call.tsx` are complete.

**What is missing:** Three secrets:
- `LIVEKIT_URL` — production LiveKit Cloud project URL (`wss://khanect.livekit.cloud`)
- `LIVEKIT_API_KEY` — from LiveKit Cloud dashboard
- `LIVEKIT_API_SECRET` — from LiveKit Cloud dashboard

**Where to set them:**
- GitHub Secrets for CI: already referenced in the deploy workflow but not yet set
- K8s Secret in `apps-staging` namespace: `kubectl patch secret backend-secrets ...`
- For production namespace: same pattern

**Monitoring integration:** The existing Prometheus client (`prometheus/client_golang`) in the agent service can export LiveKit-specific metrics: room creation rate, token generation latency, agent join success/failure. These feed into the existing Grafana setup on the Hostinger VPS. No new observability infrastructure needed — add Prometheus counters in `livekit_agent.go` and `livekit_token.go` using the existing `metrics.go` pattern.

**Docker build change:** The production image must pass `-tags livekit_audio` to `go build` and install `libopus-dev libsoxr-dev` in the Dockerfile. This is already documented in CLAUDE.md but not yet applied to the `infra/docker/` Dockerfile.

**Device testing requirement:** LiveKit requires a development build (not Expo Go) due to native WebRTC modules. Testing is blocked until the EAS build is configured, but EAS credentials are blocked on Apple/Google accounts. For internal testing, an ad-hoc build via `eas build --platform ios --profile development` or `--platform android` is the path.

**Files to modify:**
- `infra/docker/Dockerfile` (or equivalent) — add build tag and system deps
- `services/backend/agent/metrics.go` (or wherever metrics live) — add LiveKit counters
- GitHub Secrets — add the three LiveKit env vars

---

### 3. ABDM Integration for Clinical Agent

**What exists:** A full Go Encore `abdm` service with:
- ABHA profile types, consent artifact types, HIP/HIU callback types
- `client.go` — HTTP calls to ABDM gateway
- `repository.go` — PostgreSQL persistence in the `abdm` database
- `security.go` — HMAC signature verification for callbacks
- HIP consent callback handler (`/abdm/callback/hip/consent`)
- HIU notify handler (`/abdm/callback/hiu/notify`)
- HIP data request handler stub (the TODO at line 750 of `service.go`)

**What is incomplete (the TODO):** When ABDM sends a HIP data request (asking Khanect to push patient FHIR data), the handler returns an acknowledgment but does not:
1. Fetch the patient's health records from the `patients` database
2. Map records to FHIR R4 format
3. Encrypt the data (ABDM requires ECDH key exchange)
4. POST the encrypted data to the `dataPushUrl` from the request

**What the Clinical Agent ABDM tools need:** A new agent tool surface that lets clinical agents (provider, admin) query ABDM-linked data:
- `get_abha_profile` — look up a patient's linked ABHA profile
- `get_consent_status` — check active consents for a patient
- `request_abdm_data` — trigger HIU data pull (consent → data fetch)
- `link_abha_to_patient` — link ABHA ID to internal patient record

**Integration approach — extend existing abdm service, not new:** The `abdm` Encore service already exists. The agent service calls backend services via agent adapters (`agent_adapter.go`). The pattern is: add `abdm/agent_adapter.go` similar to `appointments/agent_adapter.go`, `patients/agent_adapter.go`, `jobs/agent_adapter.go`. The agent service's ToolCatalog then gains ABDM tools that call through this adapter.

**FHIR data flow for HIP data push:**

```
ABDM Gateway ──▶ POST /abdm/callback/hip/data-request
                        │
                        ▼
                 abdm.HandleHIPDataRequest()
                        │
                        ▼
                 Check ConsentArtifact.IsActive()
                        │
                        ▼
                 patients.GetPatientFHIRData()    ← calls patients service
                        │
                        ▼
                 lib/abdm/fhir-mapper.ts          ← web-side mapper already exists
                 (Go equivalent needed)
                        │
                        ▼
                 ECDH encrypt (KeyMaterial from request)
                        │
                        ▼
                 POST to dataPushUrl              ← this is the missing piece
```

**Web-side ABDM adapter:** `apps/web/src/lib/abdm/adapter.ts` and `apps/web/src/lib/abdm/fhir-mapper.ts` exist. These serve the web dashboard's compliance view. The agent tools are Go-side only and call the abdm Encore service directly.

**New files:**
- `services/backend/abdm/agent_adapter.go` — adapter interface for agent service
- `services/backend/abdm/fhir_builder.go` — Go FHIR R4 bundle construction
- New tool definitions in `services/backend/agent/tools.go` for ABDM category

**Modified files:**
- `services/backend/abdm/service.go` — implement the HIP data push TODO
- `apps/web/src/server/trpc/routers/compliance.ts` — add ABDM status endpoints for web view
- `packages/api-client/src/schemas.ts` — add ABDM tool schemas

---

### 4. Nurse-Specific Clinical Tools

**What exists:** The agent ToolCatalog in `services/backend/agent/tools.go` already defines nurse-accessible tools. From `access_test.go`, nurses currently get:
- `record_care_note`
- `record_vitals`
- `update_care_plan`

Nurses do NOT get (provider-only):
- `review_care_plan` (diagnosis-level review)
- `lookup_icd11_code`
- `check_drug_interactions`

**What is missing for nurse workflows:** The agent tools exist but the dedicated UI surfaces for nurse workflows do not. The current provider persona (`apps/web/src/features/provider/`) has `ProviderClinicalCopilotSidebar`. Nurses need:

1. **Vitals entry workflow** — structured input for BP, HR, temp, SpO2, weight. Not just agent chat but a form-backed entry with agent assistance for flagging abnormals.

2. **Medication administration record (MAR)** — tracking when medications are given, against prescriptions. Currently no dedicated UI.

3. **Shift handoff tool** — structured handoff notes (SBAR format: Situation, Background, Assessment, Recommendation). The agent assists in generating summaries from patient context.

4. **Mobile staff nurse screens** — `apps/mobile-staff/` currently has token storage, sync worker, and telemetry tests. Nurse-specific screens need to be added to the staff mobile app tab navigation.

**Where nurse tools integrate in the web app:**

The `(provider)` route group covers both doctors and nurses via the same persona layout. A sub-persona or conditional rendering approach keeps the single layout while showing nurse-appropriate tools. The `UniversalLayout persona="provider"` is already used — a `nurseMode` flag in the layout (driven by effective role) can toggle nurse-specific components into the sidebar.

**tRPC extensions needed:**
- New procedures in `apps/web/src/server/trpc/routers/` or extending the mobile router for:
  - `nurse.recordVitals` — structured vitals submission
  - `nurse.recordMedication` — MAR entry
  - `nurse.createHandoff` — shift handoff with agent-assisted summary

**Schemas:** `packages/api-client/src/schemas.ts` needs nurse procedure schemas. `packages/api-client/src/mobile-contract.ts` needs nurse mobile contract entries.

**Agent tool additions for nurse ABDM access:** Nurses should be able to query ABDM consent status and ABHA profile (read-only). The ABDM tools for nurses are read-only; only providers and admins can trigger new consent requests.

**New files:**
- `apps/web/src/features/provider/components/NurseSidebar.tsx` — nurse-specific copilot sidebar
- `apps/web/src/features/provider/components/VitalsEntryPanel.tsx` — structured vitals form
- `apps/web/src/features/provider/components/MARPanel.tsx` — medication admin record
- `apps/web/src/features/provider/components/HandoffNotePanel.tsx` — SBAR handoff with agent summary
- `apps/mobile-staff/src/app/nurse/` — nurse tab screens (vitals, MAR, handoff)
- `apps/web/src/server/trpc/routers/nurse.ts` — new tRPC router for nurse procedures

**Modified files:**
- `services/backend/agent/tools.go` — add ABDM read tools for nurse role
- `packages/api-client/src/schemas.ts` — add nurse schemas
- `packages/api-client/src/mobile-contract.ts` — add nurse mobile contract
- `apps/web/src/lib/auth/openfga.ts` — add nurse role mapping

---

## Data Flow Changes

### OpenFGA Enforce Flow (New)

```
Request → Edge Middleware → tRPC Context
                               │
                               ▼
                     authorizeAccess({ action, userId, tenantId })
                               │
                     ┌─────────┴──────────┐
                     │ OPENFGA_ENFORCEMENT │
                     │ MODE=enforce       │
                     └─────────┬──────────┘
                               │
                     ┌─────────▼──────────┐
                     │  OpenFGA Server    │  ← NEW: openfga.khanect.com
                     │  (DOKS auth ns)    │
                     └─────────┬──────────┘
                               │
                    allow / deny (no fallback in enforce mode)
```

### ABDM HIP Data Push Flow (New — completes the TODO)

```
ABDM Gateway ──▶ POST /abdm/callback/hip/data-request
                        │
                 Verify HMAC signature (security.go — existing)
                        │
                 Check consent validity (repository.go — existing)
                        │
                 Fetch patient FHIR data from patients service  ← NEW
                        │
                 Build FHIR Bundle (fhir_builder.go)            ← NEW
                        │
                 ECDH encrypt with KeyMaterial from request      ← NEW
                        │
                 POST encrypted bundle to dataPushUrl            ← NEW
                        │
                 Log callback + update consent status            (existing)
```

### Nurse Vitals Flow (New)

```
Staff Mobile / Web ──▶ nurse.recordVitals (tRPC) ──▶ patients service
                            │
                            ▼
                   Agent copilot optionally reviews ──▶ flag abnormals
                            │
                            ▼
                   Audit log (compliance.audit_logger)
```

### Agent ABDM Tool Flow (New)

```
Clinical Agent (provider/nurse) ──▶ agent.tools.get_abha_profile
                                           │
                                           ▼
                                  abdm.agent_adapter.go ──▶ abdm.service.GetABHAProfile()
                                           │
                                           ▼
                                  Return ABHA profile to agent pipeline
```

---

## Recommended Project Structure Changes

```
services/backend/
├── abdm/
│   ├── agent_adapter.go        NEW — interface for agent service
│   ├── fhir_builder.go         NEW — FHIR R4 bundle construction
│   └── service.go              MODIFY — complete HIP data push
│
├── agent/
│   └── tools.go                MODIFY — add abdm tool category, nurse-accessible abdm tools
│
infra/k8s/
├── auth/                       NEW namespace manifests
│   ├── kustomization.yaml      NEW
│   └── openfga.yaml            NEW — Deployment + Service + Ingress
│
config/openfga/
└── authorization-model.fga     MODIFY — add nurse relation on tenant type

apps/web/src/
├── server/trpc/routers/
│   ├── compliance.ts           MODIFY — add ABDM status queries
│   └── nurse.ts                NEW — vitals, MAR, handoff procedures
│
├── features/provider/components/
│   ├── NurseSidebar.tsx        NEW
│   ├── VitalsEntryPanel.tsx    NEW
│   ├── MARPanel.tsx            NEW
│   └── HandoffNotePanel.tsx    NEW
│
└── lib/auth/
    └── openfga.ts              MODIFY — add nurse to ROLE_TO_RELATION

apps/mobile-staff/src/app/
└── nurse/                      NEW — nurse-specific tab screens
    ├── _layout.tsx             NEW
    ├── vitals.tsx              NEW
    ├── mar.tsx                 NEW
    └── handoff.tsx             NEW

packages/api-client/src/
├── schemas.ts                  MODIFY — nurse + ABDM schemas
└── mobile-contract.ts          MODIFY — nurse contract entries
```

---

## Architectural Patterns

### Pattern 1: Agent Adapter for Cross-Service Calls

**What:** Each Encore service that the agent needs to call exposes an `agent_adapter.go` file defining an interface and a concrete implementation that calls the service's internal functions.

**When to use:** ABDM tools in the agent need patient health records. Rather than the agent importing `abdm` directly (circular), an adapter in `abdm/agent_adapter.go` implements a `ABDMAgentService` interface that the agent package depends on via an injected interface.

**Existing examples:** `appointments/agent_adapter.go`, `patients/agent_adapter.go`, `jobs/agent_adapter.go`

**For ABDM:** `abdm/agent_adapter.go` should implement:
```go
type ABDMAgentService interface {
    GetABHAProfile(ctx context.Context, tenantID, patientID string) (*ABHAProfile, error)
    GetConsentStatus(ctx context.Context, tenantID, patientID string) (*ConsentStatusResponse, error)
    GetActiveConsents(ctx context.Context, tenantID, patientID string) ([]ConsentArtifact, error)
}
```

### Pattern 2: OpenFGA Contextual Tuples for Nurse Role

**What:** Rather than storing nurse role permanently in OpenFGA tuples, the existing contextual tuple approach is extended. When a nurse calls a procedure, the tRPC context injects `nurse` role as a contextual tuple for the request lifetime.

**Why this way:** Permanent tuples require an initial seeding operation. Contextual tuples (already in use for `isPatientSelf` and `isAssignedProvider`) are injected per-request from the tRPC context and require no tuple sync infrastructure.

**Implication for nurse:** The `authorizeAccess()` call in service modules for nurse-gated actions should add a contextual tuple:
```typescript
contextualTuples: [
  { user: `user:${userId}`, relation: 'nurse', object: `tenant:${tenantId}` }
]
```

### Pattern 3: OpenFGA Server Exposed via Dedicated Ingress

**What:** OpenFGA server in the `auth` K8s namespace is exposed via a cert-manager-managed ingress at `openfga.khanect.com`, separate from the Supabase Kong gateway at `db.khanect.com`.

**Why not through Kong:** Kong is configured for Supabase services (PostgREST, GoTrue, Realtime). Adding OpenFGA routing through Kong increases Kong config complexity and creates a coupling that makes Kong a SPOF for both Supabase and authorization.

**TLS:** cert-manager already manages Let's Encrypt certs for the cluster (used by Supabase ingress). The OpenFGA ingress follows the same pattern.

---

## Anti-Patterns

### Anti-Pattern 1: Enabling OpenFGA Enforce Without Server Validation

**What people do:** Set `OPENFGA_ENFORCEMENT_MODE=enforce` on the web container before validating that the server is reachable and the authorization matrix is correct.

**Why it's wrong:** With no OpenFGA server configured, `authorizeAccess()` at line 265-280 of `openfga.ts` hits `!isConfigured(config)` and in enforce mode will deny all requests. This takes down every tRPC route that calls `authorizeAccess()`.

**Do this instead:** Follow the enforce checklist in `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`. Start with shadow mode, validate observability events, confirm no false denies over a 24-hour window, then flip to enforce with rollback plan agreed.

### Anti-Pattern 2: ABDM FHIR Data Built In-Memory Without Tenant Scoping

**What people do:** Fetch all patient records then filter by patient ID in Go, trusting the service call to enforce tenant isolation.

**Why it's wrong:** The `patients` database uses RLS with `tenant_id` enforcement. Any direct query that bypasses RLS can cross tenant boundaries. The Go backend's Encore services use `encore_backend` user which may not have RLS enabled for internal service calls.

**Do this instead:** Always pass `tenantID` explicitly to all patient data queries in the ABDM service's FHIR builder. The `abdm` service's `service.go` already extracts `tenantID` from the auth context for all handlers — maintain this pattern in the new HIP data push implementation.

### Anti-Pattern 3: Nurse as a Provider Sub-Role (No OpenFGA Update)

**What people do:** Treat nurses as `provider` in the OpenFGA model, using feature flags only in the UI to limit what they see.

**Why it's wrong:** OpenFGA enforce mode with `nurse = provider` means nurses get full provider access at the authorization layer even if the UI is restricted. A compromised session or direct API call bypasses UI restrictions. Authorization must be at the data layer.

**Do this instead:** Add `nurse` as a distinct relation on `tenant` in the OpenFGA model. Define `can_edit_clinical` to include `tenant#nurse` for vitals/notes but not for `review_care_plan` or `lookup_icd11_code`. This is a separate relation from `provider`, not a sub-type.

---

## Integration Boundaries

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| OpenFGA Server | HTTP from web app (VPS) to openfga.khanect.com ingress | New ingress needed; TLS via cert-manager |
| LiveKit Cloud | Backend calls LiveKit REST API for token/room; mobile WebRTC | Production keys needed; build tag for Opus |
| ABDM Gateway | Backend HTTP to `dev.abdm.gov.in` (sandbox) or `abdm.gov.in` (prod) | Existing client; HIP push is missing |
| CloudNativePG | Add `openfga` database to existing cluster | Operator config change only |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| agent ↔ abdm | `abdm/agent_adapter.go` interface | Follow existing adapter pattern |
| web ↔ OpenFGA | `lib/auth/openfga.ts` via HTTP to openfga.khanect.com | Add nurse role mapping |
| mobile-staff ↔ nurse tRPC | `packages/api-client/mobile-contract.ts` typed contract | Follow mobile-contract pattern |
| agent ↔ nurse tools | `FeatureFlags.CanUseAgentTool("clinical", CompatRoleNurse, false)` | Already working in tests |

---

## Build Order (Dependency-Aware)

This ordering minimizes blocked work and addresses infrastructure prerequisites before feature work.

**Phase 19: OpenFGA Production Deploy**
- Rationale: All subsequent authorization changes (nurse role) require the server to be live in shadow mode first. This unblocks enforce validation.
- Deliverables: OpenFGA K8s manifests, database, initial store/model/tuples, shadow mode validation

**Phase 20: LiveKit Cloud Production**
- Rationale: Independent of OpenFGA. No code changes needed — pure infra/secrets. Can run in parallel with Phase 19 if team size permits, but is simpler alone.
- Deliverables: Production secrets in GitHub + K8s, Docker build with Opus tag, Prometheus metrics, device testing

**Phase 21: ABDM Clinical Agent Integration**
- Rationale: Depends on the existing abdm service (stable) and agent tools pattern (stable). Does not depend on OpenFGA being in enforce mode — shadow mode is fine for development. The HIP data push implementation is independent.
- Deliverables: `abdm/agent_adapter.go`, `abdm/fhir_builder.go`, ABDM tools in ToolCatalog, HIP data push implementation

**Phase 22: Nurse Clinical Tools**
- Rationale: Depends on the OpenFGA model update (nurse relation) which requires Phase 19's server to validate. The nurse tRPC router and UI components are independent, but cannot go to enforce mode until the OpenFGA nurse model is validated in shadow first.
- Deliverables: OpenFGA model update (nurse), nurse tRPC router, web UI panels, mobile-staff nurse screens

**Phase 23: OpenFGA Enforce Cutover**
- Rationale: Must come after Phases 19 and 22. Needs shadow mode validation data, nurse authorization matrix tested, rollback plan agreed.
- Deliverables: enforce mode enabled in staging → production, rollback tested

---

## Scalability Considerations

| Concern | Current State | At 5-10 hospitals |
|---------|---------------|-------------------|
| OpenFGA checks per request | 0 (shadow/disabled) | 1-2 checks per tRPC call; OpenFGA is low-latency (<5ms on same cluster) |
| ABDM callback volume | Low (sandbox) | ABDM callbacks are async and low-frequency; the `jobs` queue handles retries |
| Nurse tool concurrency | N/A | Vitals writes are low-frequency; no special scaling concern |
| LiveKit rooms | Staging keys (rate limited) | Production keys remove rate limits; LiveKit Cloud scales to 1000+ concurrent rooms |

---

## Sources

- Direct codebase inspection: `config/openfga/authorization-model.fga`, `services/backend/abdm/`, `services/backend/agent/`, `apps/web/src/lib/auth/openfga.ts`, `infra/k8s/`
- `.planning/phases/02-openfga-enforce-rollout/` — rollout checklist, context, research
- `.planning/codebase/ARCHITECTURE.md`, `INTEGRATIONS.md`, `CONCERNS.md`, `STACK.md`
- `CLAUDE.md` — infrastructure topology, current state

**Confidence by area:**

| Area | Confidence | Reason |
|------|------------|--------|
| OpenFGA K8s deployment | HIGH | Existing K8s patterns inspected; OpenFGA Postgres backend is documented |
| LiveKit production | HIGH | All code complete; only secrets and Docker build tag needed |
| ABDM agent tools | HIGH | Existing abdm service and adapter pattern both inspected |
| ABDM FHIR data push | MEDIUM | TODO stub inspected; FHIR R4 + ECDH encryption complexity not fully verified against ABDM spec |
| Nurse OpenFGA model | HIGH | Existing model inspected; contextual tuple pattern already in use |
| Nurse UI structure | HIGH | Existing feature module pattern fully understood |

---

*Architecture research for: Khanect Omni Health v2.17 — Production Auth, Voice, ABDM, Nurse Tools*
*Researched: 2026-03-20*
