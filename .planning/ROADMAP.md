# Roadmap

## Milestones

- ✅ **v1.0 Production Hardening** — Phases 1-7 (shipped 2026-03-12)
- ✅ **v2.16 Mobile & Compliance Enhancement** — Phases 8-18 (shipped 2026-03-20)
- 🔄 **v2.17 Production Auth, Voice & ABDM** — Phases 19-23 (completing)
- 🚀 **v3.0 TanStack Start Migration** — Phases 24-37 (14 phases, active)

## Phases

<details>
<summary>✅ v1.0 Production Hardening (Phases 1-7) — SHIPPED 2026-03-12</summary>

- [x] Phase 1: Production Hardening (3/3 plans)
- [x] Phase 2: OpenFGA Enforce Rollout (3/3 plans)
- [x] Phase 3: Mobile Type Safety (3/3 plans)
- [x] Phase 4: Release Workflow Cleanup (3/3 plans)
- [x] Phase 5: OpenFGA Parity Closure (3/3 plans)
- [x] Phase 6: Self-Hosted Supabase On BLR1 (infra)
- [x] Phase 7: OpenFGA Enforce Readiness (3/3 plans)

</details>

<details>
<summary>✅ v2.16 Mobile & Compliance Enhancement (Phases 8-18) — SHIPPED 2026-03-20</summary>

- [x] Phase 8: Remove Retell & Foundation
- [x] Phase 9: Voice Session & Context Management (4/4 plans)
- [x] Phase 10: Sarvam Clients & Circuit Breaker (4/4 plans)
- [x] Phase 11: Voice Gateway — LiveKit SFU (3 plans)
- [x] Phase 12: Escalation & Safety (2 plans)
- [x] Phase 13: Adapters & Observability (4/4 plans)
- [x] Phase 14: Exotel Integration — DEFERRED
- [x] Phase 15: Clinical Agent Access & Foundation (4 plans)
- [x] Phase 16: Billing Agent Implementation (3/3 plans)
- [x] Phase 17: Compliance Agent Implementation (3 plans)
- [x] Phase 18: Mobile & Compliance Enhancement (3/3 plans)

</details>

### v2.17 Production Auth, Voice & ABDM (Phases 19-23) — ACTIVE

- [x] **Phase 19: OpenFGA Production Deploy** - Deploy server on DOKS, seed tuples, connect shadow mode to real server (4 plans)
- [x] **Phase 20: LiveKit Cloud Production** - Resolve DPDP region, configure secrets, enable audio build, validate on device (4 plans)
  - [x] Plan 20-01: Self-hosted LiveKit media-plane contract (infra + runbook)
  - [x] Plan 20-02: Backend secret injection and audio-tagged build path
  - [x] Plan 20-03: LiveKit plus backend metrics wiring, scrape rules, and Grafana artifacts
  - [x] Plan 20-04: Mobile fallback UX, Android device evidence, and pilot rollout runbook
    - Status: Code complete, CI verified ✅
    - Checkpoint: Human verification of Android pilot flow (booking, escalation, reconnect in English/Hindi/Telugu)
  - [x] **Mobile Web Runtime Fixes** (post-Plan 20-04)
    - Fixed `requireNativeComponent` crash - LiveKit native imports gated by Platform.OS
    - Fixed NativeWind CSS loading - added babel.config.js with jsxImportSource
    - Fixed dark mode configuration - added darkMode: 'class' to tailwind config
    - Fixed signup tenant association - fetches tenants via RPC, includes tenant_id + role in metadata
    - Updated database trigger to use role from user metadata
    - Status: Complete, user logged in via mobile web app ✅
- [x] **Phase 21: ABDM Clinical Agent Integration** - ABHA linking, consent management, FHIR R4 HIP push, agent tools (completed 2026-03-22)
- [ ] **Phase 22: Nurse Clinical Tools** - Vitals, MAR, shift handoffs, OpenFGA nurse relation, web + mobile UI
- [ ] **Phase 23: OpenFGA Enforce Cutover** - Shadow validation, staging enforce, production enforce

### v3.0 TanStack Start Migration (Phases 24-37) — ACTIVE 🚀

**Timeline:** 10-12 weeks | **Team:** 2-3 senior devs | **Start:** 2026-03-26

- [x] **Phase 24: Vite+ Foundation** - TanStack Start with file-based routing
  - ✅ Vite+ CLI installed
  - ✅ TanStack Router project initialized
  - ✅ File-based routing working
  - ✅ Auth guard patterns (_auth, _authenticated)
  - ✅ Build time: ~2s, Bundle: 88KB gzipped
- [ ] **Phase 25: Multi-Tenant Data Layer** - `@khanect/data-layer` package
- [ ] **Phase 26: File-Based Routing** - 40+ routes migration
- [ ] **Phase 27: OpenFGA Integration** - Fine-grained ReBAC
- [ ] **Phase 28: AI Agent Integration** - Streaming Genkit Go
- [ ] **Phase 29: Real-Time + LiveKit** - Voice and real-time sync
- [ ] **Phase 30: Data Tables + Virtualization** - TanStack Table
- [ ] **Phase 31: Forms + Valibot** - Type-safe validation (10x smaller)
- [ ] **Phase 32: Mobile Data Alignment** - Shared data layer
- [ ] **Phase 33: Edge Deployment** - Cloudflare Workers India
- [ ] **Phase 34: Testing + Observability** - 100% coverage
- [ ] **Phase 35: Production Deploy** - Web live
- [ ] **Phase 36: Mobile Navigation v2** - Unified patterns
- [ ] **Phase 37: Mobile UI Alignment** - Shared design system

## Phase Details

### Phase 19: OpenFGA Production Deploy
**Goal**: The authorization system enforces real access decisions backed by a live OpenFGA server — replacing the current allow-all shadow fallback with verified tuple coverage
**Depends on**: Nothing (first phase of milestone)
**Requirements**: ENFORCE-01, ENFORCE-02, ENFORCE-03, ENFORCE-04
**Success Criteria** (what must be TRUE):
  1. Admin can verify OpenFGA server pod is running and healthy in the `auth` namespace on DOKS
  2. Shadow mode logs show structured `shadow_mode_denied` events in Grafana — not silence — proving the server is reachable and evaluating requests
  3. All existing tenant role memberships have corresponding OpenFGA tuples and the preflight script reports zero uncovered tenants
  4. Preflight script exits non-zero when any tenant has zero admin-relation tuples, blocking any enforce cutover attempt
**Plans**:
  - Wave 1: `19-01` runtime deployment, `19-02` tuple bootstrap and sync
  - Wave 2: `19-03` shadow integration and observability, `19-04` coverage preflight gate

### Phase 20: LiveKit Cloud Production
**Goal**: Voice calls work on physical devices in production with DPDP-compliant infrastructure and observable health metrics
**Depends on**: Nothing (independent of Phase 19)
**Requirements**: VOICE-01, VOICE-02, VOICE-03, VOICE-04, VOICE-05
**Success Criteria** (what must be TRUE):
  1. A developer can place a voice call on a physical device using the Expo development build and complete a full booking flow
  2. The Docker image builds successfully with the `livekit_audio` tag and audio is published to the LiveKit room (not silently dropped)
  3. LiveKit connection and track metrics are visible in the Grafana dashboard alongside existing backend metrics
  4. LiveKit credentials are absent from source code and present only in K8s secrets and GitHub Secrets
  5. DPDP compliance is documented — either LiveKit Cloud India/AP region confirmed, or self-hosted LiveKit on DOKS BLR1 is deployed
**Plans**: 4 plans
**Plan list**:
- [x] 20-01-PLAN.md — Self-hosted LiveKit media-plane infra and BLR1 residency topology
- [x] 20-02-PLAN.md — Backend secret injection, audio-tagged build path, and runtime env contract
- [x] 20-03-PLAN.md — LiveKit plus backend metrics wiring, scrape rules, and Grafana artifacts
- [x] 20-04-PLAN.md — Mobile fallback UX, Android device evidence, and pilot rollout runbook (awaiting human verification)
**Wave Structure**:
  - Wave 1: `20-01` production media-plane infra, `20-02` backend secrets/build/runtime wiring
  - Wave 2: `20-03` observability/dashboard integration, `20-04` mobile runtime/device validation/rollout

### Phase 21: ABDM Clinical Agent Integration
**Goal**: Patients can link their ABHA ID, grant consent, and have their health records securely exchanged — completing the HIP/HIU data flow that currently stubs with a false OK
**Depends on**: Nothing (independent; ABDM service is stable)
**Requirements**: ABDM-01, ABDM-02, ABDM-03, ABDM-04, ABDM-05, ABDM-06
**Success Criteria** (what must be TRUE):
  1. Patient can link their ABHA ID via OTP verification flow in the web app and see it confirmed on their profile
  2. Staff can create, poll, and revoke consent artifacts for a patient's health records via tRPC endpoints with full audit trail
  3. An out-of-cluster HTTP POST to the ABDM callback URL succeeds, confirming the gateway is publicly reachable from NIC infrastructure
  4. FHIR R4 bundle is constructed and pushed to the HIU data push URL with ECDH Curve25519 encryption — not returned as a stub OK
  5. Clinical Agent returns ABDM health record data when provider queries a patient with linked ABHA ID and active consent
**Plans**: 4 plans
**Plan list**:
- [x] 21-01-PLAN.md — Canonical ABDM state machine, read model, and typed tRPC contracts
- [x] 21-02-PLAN.md — Dedicated ABHA intake step plus patient header/detail ABDM UX
- [x] 21-03-PLAN.md — Public callback verification, FHIR document packaging, and Curve25519 encrypted HIP push
- [x] 21-04-PLAN.md — Clinical Agent ABDM retrieval with async pending and ready summaries
**Wave Structure**:
  - Wave 1: `21-01` canonical ABDM backend contract and read model
  - Wave 2: `21-02` intake/patient-detail UX, `21-03` callback plus encrypted exchange backend
  - Wave 3: `21-04` clinical agent ABDM integration

### Phase 22: Nurse Clinical Tools
**Goal**: Nurses can document vitals, medication administration, and shift handoffs through dedicated workflows — and the OpenFGA model covers nurse actions before enforce cutover
**Depends on**: Phase 19 (OpenFGA server must be live in shadow mode to validate nurse model changes)
**Requirements**: NURSE-01, NURSE-02, NURSE-03, NURSE-04, NURSE-05, NURSE-06
**Success Criteria** (what must be TRUE):
  1. Nurse can enter a patient's vitals through the web UI and see the record persisted with correct tenant isolation
  2. Nurse can record a medication administration event in the MAR and see it in the patient's medication history
  3. Nurse can generate a shift handoff summary that includes agent-generated content from the current patient list
  4. OpenFGA shadow mode logs show nurse actions being evaluated — not falling through to the default `member` deny — confirming model coverage
  5. Nurse can enter vitals and MAR records on the mobile-staff app from a phone
**Plans**: TBD

### Phase 23: OpenFGA Enforce Cutover
**Goal**: Authorization is enforced by the real OpenFGA server in both staging and production — ending the allow-all shadow fallback that has existed since v1.0
**Depends on**: Phase 19 (server live, tuples seeded), Phase 22 (nurse model validated in shadow)
**Requirements**: ENFORCE-05, ENFORCE-06
**Success Criteria** (what must be TRUE):
  1. Staging runs in enforce mode for 24+ hours with zero unexpected user lockouts and all existing test scenarios passing
  2. Rollback from enforce to shadow completes in under 2 minutes by reverting a single environment variable, with no data loss
  3. Production enforce mode is active and the preflight script confirms all tenants have tuple coverage before the cutover is committed
**Plans**: TBD

### Phase 24: Vite+ Foundation (v3.0)
**Goal**: Initialize TanStack Start with Vite+ toolchain, establishing the foundation for Next.js migration with file-based routing
**Depends on**: Nothing (first phase of v3.0)
**Requirements**: MIGRATE-01, MIGRATE-02, MIGRATE-03
**Success Criteria** (what must be TRUE):
  1. `vp dev` starts development server in under 2 seconds
  2. File-based routing generates route tree automatically from `app/routes/`
  3. Build pipeline produces edge-compatible bundle under 100KB gzipped
  4. Auth guard patterns work (_auth for public, _authenticated for protected)
**Deliverables**:
  - `apps/web-vite/` project structure
  - TanStack Router with file-based routing
  - Vite+ configuration with TanStack plugin
  - 6 working routes (/, /login, /dashboard, etc.)
**Completed**: 2026-03-26

### Phase 25: Multi-Tenant Data Layer (v3.0)
**Goal**: Create `@khanect/data-layer` package with unified data access for web and mobile
**Depends on**: Phase 24
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04
**Success Criteria** (what must be TRUE):
  1. Server functions use `createServerFn` with tenant isolation
  2. TanStack Query hooks work in both web and mobile contexts
  3. Valibot validators provide 10x smaller bundle than Zod
  4. DPDP audit logging integrated
**Plans**: TBD

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1-7 | v1.0 | 21/21 | Complete | 2026-03-12 |
| 8-18 | v2.16 | 45/45 | Complete | 2026-03-20 |
| 19. OpenFGA Production Deploy | v2.17 | 4/4 | Complete | 2026-03-22 |
| 20. LiveKit Cloud Production | v2.17 | 4/4 | Complete | 2026-03-22 |
| 21. ABDM Clinical Agent Integration | v2.17 | 4/4 | Complete | 2026-03-22 |
| 22. Nurse Clinical Tools | v2.17 | 0/? | Not started | - |
| 23. OpenFGA Enforce Cutover | v2.17 | 0/? | Not started | - |
| 24. Vite+ Foundation | v3.0 | 1/1 | Complete | 2026-03-26 |
| 25. Multi-Tenant Data Layer | v3.0 | 0/? | Not started | - |
| 26-37 | v3.0 | 0/? | Not started | - |

## Archives

- `milestones/v2.16-ROADMAP.md` — Full phase details for v2.16
- `milestones/v2.16-REQUIREMENTS.md` — Requirements with traceability

## Verification Commands

```bash
# Backend tests (requires Encore CLI with Docker)
cd services/backend && encore test ./agent/...

# Local verification (without Encore runtime)
cd services/backend && go build ./agent/... && go vet ./agent/...

# Full verification
pnpm nx run-many -t lint,typecheck,test,build --all

# Web specific
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
```
