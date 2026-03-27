# Roadmap: Khanect Omni Health

## Overview

The active milestone is v3.0, which migrates the web surface to TanStack Start + Vite+ while preserving the existing hospital platform during transition. Unresolved closeout work from the prior milestone remains visible as carryover until it is completed or explicitly descoped.

## Milestones

- ✅ **v1.0 Production Hardening** — phases 1-7 (shipped 2026-03-12)
- ✅ **v2.16 Mobile & Compliance Enhancement** — phases 8-18 (shipped 2026-03-20)
- ⏸ **v2.17 Production Auth, Voice & ABDM** — carryover closeout (verification and phases 22-23 still open)
- 🚧 **v3.0 TanStack Start Migration + Mobile v2** — phases 24-37 (in progress)

## Phases

<details>
<summary>✅ v1.0 Production Hardening (Phases 1-7) — SHIPPED 2026-03-12</summary>

- [x] Phase 1: Production Hardening (3/3 plans)
- [x] Phase 2: OpenFGA Enforce Rollout (3/3 plans)
- [x] Phase 3: Mobile Type Safety (3/3 plans)
- [x] Phase 4: Release Workflow Cleanup (3/3 plans)
- [x] Phase 5: OpenFGA Parity Closure (3/3 plans)
- [x] Phase 6: Self-Hosted Supabase On BLR1
- [x] Phase 7: OpenFGA Enforce Readiness (3/3 plans)

</details>

<details>
<summary>✅ v2.16 Mobile & Compliance Enhancement (Phases 8-18) — SHIPPED 2026-03-20</summary>

- [x] Phase 8: Remove Retell & Foundation
- [x] Phase 9: Voice Session & Context Management (4/4 plans)
- [x] Phase 10: Sarvam Clients & Circuit Breaker (4/4 plans)
- [x] Phase 11: Voice Gateway — LiveKit SFU
- [x] Phase 12: Escalation & Safety
- [x] Phase 13: Adapters & Observability (4/4 plans)
- [x] Phase 14: Exotel Integration — Deferred
- [x] Phase 15: Clinical Agent Access & Foundation
- [x] Phase 16: Billing Agent Implementation (3/3 plans)
- [x] Phase 17: Compliance Agent Implementation
- [x] Phase 18: Mobile & Compliance Enhancement (3/3 plans)

</details>

<details>
<summary>⏸ v2.17 Production Auth, Voice & ABDM — CARRYOVER</summary>

- [x] Phase 19: OpenFGA Production Deploy (4/4 plans)
- [x] Phase 20: LiveKit Cloud Production (4/4 plans, manual verification pending)
- [x] Phase 21: ABDM Clinical Agent Integration (4/4 plans, external verification pending)
- [ ] Phase 22: Nurse Clinical Tools
- [ ] Phase 23: OpenFGA Enforce Cutover

</details>

### 🚧 v3.0 TanStack Start Migration + Mobile v2

- [x] **Phase 24: Vite+ Foundation** — TanStack Start with file-based routing
- [x] **Phase 25: Multi-Tenant Data Layer** — `@khanect/data-layer` package (completed 2026-03-26)
- [🚧] **Phase 26: File-Based Routing** — 40+ routes migration (9 plans, 5 complete)
- [ ] **Phase 27: OpenFGA Integration** — Fine-grained ReBAC
- [ ] **Phase 28: AI Agent Integration** — Streaming Genkit Go
- [ ] **Phase 29: Real-Time + LiveKit** — Voice and real-time sync
- [ ] **Phase 30: Data Tables + Virtualization** — TanStack Table
- [ ] **Phase 31: Forms + Valibot** — Type-safe validation
- [ ] **Phase 32: Mobile Data Alignment** — Shared data layer
- [ ] **Phase 33: Edge Deployment** — Cloudflare Workers India
- [ ] **Phase 34: Testing + Observability** — migration verification
- [ ] **Phase 35: Production Deploy** — migrated web live
- [ ] **Phase 36: Mobile Navigation v2** — unified patterns
- [ ] **Phase 37: Mobile UI Alignment** — shared design system

## Phase Details

### Phase 20: LiveKit Cloud Production
**Goal**: Voice calls work on physical devices in production with DPDP-compliant infrastructure and observable health metrics
**Depends on**: Nothing
**Requirements**: VOICE-01, VOICE-02, VOICE-03, VOICE-04, VOICE-05
**Success Criteria** (what must be TRUE):
  1. A developer can complete a full voice booking flow on a physical Android device
  2. The voice backend build proves `livekit_audio` is active and audio publishes correctly
  3. Grafana shows LiveKit media-plane and backend voice metrics together
  4. LiveKit credentials exist only in secret stores, not source control
  5. The production media path has a documented India-resident compliance story
**Plans**: 4 plans
**Checkpoint**: Code is complete; manual verification and production evidence remain open

### Phase 21: ABDM Clinical Agent Integration
**Goal**: Patients can link their ABHA ID, grant consent, and exchange health records through the ABDM workflow
**Depends on**: Nothing
**Requirements**: ABDM-01, ABDM-02, ABDM-03, ABDM-04, ABDM-05, ABDM-06
**Success Criteria** (what must be TRUE):
  1. Patient ABHA linking works through OTP verification
  2. Staff can create, poll, and revoke consent artifacts with auditability
  3. The ABDM callback path is publicly reachable and externally verified
  4. HIP pushes use FHIR R4 bundles and encrypted exchange
  5. Clinical Agent responses include ABDM-backed record retrieval when consent is active
**Plans**: 4 plans
**Checkpoint**: Code is complete; external callback verification remains open

### Phase 22: Nurse Clinical Tools
**Goal**: Nurses can document vitals, MAR events, and shift handoffs across web and mobile flows
**Depends on**: Phase 19
**Requirements**: NURSE-01, NURSE-02, NURSE-03, NURSE-04, NURSE-05, NURSE-06
**Success Criteria** (what must be TRUE):
  1. Nurse vitals entry persists with tenant isolation
  2. MAR events appear in medication history
  3. Shift handoff summaries include agent-generated content
  4. OpenFGA shadow logs show nurse actions being evaluated correctly
  5. Nurse mobile workflows support vitals and MAR entry
**Plans**: TBD

### Phase 23: OpenFGA Enforce Cutover
**Goal**: Authorization is enforced by the live OpenFGA server in staging and production
**Depends on**: Phase 19, Phase 22
**Requirements**: ENFORCE-05, ENFORCE-06
**Success Criteria** (what must be TRUE):
  1. Staging runs in enforce mode for 24+ hours with no unexpected lockouts
  2. Rollback from enforce to shadow takes under 2 minutes with no data loss
  3. Production enforce mode is active only after tuple coverage is confirmed
**Plans**: TBD

### Phase 24: Vite+ Foundation
**Goal**: Initialize TanStack Start with Vite+ and establish the migration foundation
**Depends on**: Nothing
**Requirements**: MIGRATE-01, MIGRATE-02, MIGRATE-03
**Success Criteria** (what must be TRUE):
  1. The migrated app builds successfully
  2. File-based route generation works
  3. Public and protected auth route groups are established
**Plans**: 1 plan
**Completed**: 2026-03-26

### Phase 25: Multi-Tenant Data Layer
**Goal**: Create `@khanect/data-layer` with shared tenant-safe data access for web and mobile
**Depends on**: Phase 24
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04
**Success Criteria** (what must be TRUE):
  1. Server functions use tenant-safe `createServerFn` patterns
  2. Shared TanStack Query hooks work in web and mobile contexts
  3. Valibot validators replace new Zod usage in the migrated stack
  4. Audit logging and tenant isolation remain intact through the new layer
**Plans**: 4 plans (all complete)
**Completed**: 2026-03-26

### Phase 26: File-Based Routing
**Goal**: Migrate all 42+ page routes from Next.js to TanStack Start file-based routing with full data layers, replacing the 525-line edge middleware with beforeLoad guards and server functions
**Depends on**: Phase 25
**Requirements**: ROUTE-01
**Success Criteria** (what must be TRUE):
  1. All 42+ routes render correctly in TanStack Start with file-based routing
  2. Auth/role gating uses beforeLoad hooks exclusively — no edge middleware
  3. Each route has its complete data layer (server functions, data-layer hooks, loaders)
  4. Layout routes use pathless nesting: _authenticated -> role layouts -> leaf routes
  5. Platform admin routes are isolated under _platform layout (separate from _authenticated)
  6. Code splitting: layout routes eager-loaded, leaf routes use .lazy()
**Plans**: 9 plans

Plans:
- [x] 26-01-PLAN.md — Shell infrastructure + Wave 0 tests + role guard layouts (✅ Complete)
- [x] 26-02-PLAN.md — Auth routes + root index redirect (✅ Complete 2026-03-27)
- [x] 26-03a-PLAN.md — Admin data-layer contracts (patients, staff) + CRUD routes (7 routes) (✅ Complete 2026-03-27)
- [x] 26-03b-PLAN.md — Admin data-layer contracts (billing, compliance, docs, stats) + remaining routes (7 routes) (✅ Complete 2026-03-27)
- [ ] 26-04-PLAN.md — Provider routes (5 pages, reuses patients/schedule contracts)
- [x] 26-05-PLAN.md — Facilities data-layer + routes (6 pages) (✅ Complete 2026-03-27)
- [x] 26-06-PLAN.md — Fulfillment data-layer + routes (6 pages) (✅ Complete 2026-03-27)
- [x] 26-07-PLAN.md — Platform shell + routes with super admin guard (✅ Complete 2026-03-27)
- [ ] 26-08-PLAN.md — Integration verification + human review

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1-7 | v1.0 | 21/21 | Complete | 2026-03-12 |
| 8-18 | v2.16 | 45/45 | Complete | 2026-03-20 |
| 19 | v2.17 | 4/4 | Complete | 2026-03-22 |
| 20 | v2.17 | 4/4 | In progress | Evidence pending |
| 21 | v2.17 | 4/4 | In progress | External verification pending |
| 22 | v2.17 | 0/? | Not started | - |
| 23 | v2.17 | 0/? | Not started | - |
| 24 | v3.0 | 1/1 | Complete | 2026-03-26 |
| 25 | v3.0 | 4/4 | Complete    | 2026-03-26 |
| 26 | v3.0 | 7/9 | In Progress | 2026-03-27 |
| 27-37 | v3.0 | 0/? | Not started | - |
