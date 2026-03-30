# Roadmap: Khanect Omni Health

## Overview

The active milestone is v3.0, which migrates the web surface to TanStack Start + Vite+ while preserving the existing hospital platform during transition. Unresolved closeout work from the prior milestone remains visible as carryover until it is completed or explicitly descoped.

## Milestones

- ✅ **v1.0 Production Hardening** — phases 1-7 (shipped 2026-03-12)
- ✅ **v2.16 Mobile & Compliance Enhancement** — phases 8-18 (shipped 2026-03-20)
- ⏸ **v2.17 Production Auth, Voice & ABDM** — carryover closeout (verification and phases 22-23 still open)
- 🚧 **v3.0 TanStack Start Migration + Mobile v2** — phases 24-36 (in progress)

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

**CLI Guidance For Every v3.0 Phase:** `pnpm exec tanstack --help` and `pnpm exec vp --help` are available in this repo and may be consulted for official CLI help/guidance. They assist phase execution; they do not replace the repo's TanStack Start + Vite+ configuration.

- [x] **Phase 24: Vite+ Foundation** — verified Vite+ runner baseline for TanStack Start | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 25: Multi-Tenant Data Layer** — `@khanect/data-layer` package (completed 2026-03-26) | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 26: File-Based Routing** — 40+ routes migration (9 plans, completed 2026-03-27) | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 27: OpenFGA Integration** — Fine-grained ReBAC | ✅ Complete 2026-03-27 | 6 plans | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 28: AI Agent Integration** — Streaming Genkit Go | ✅ Complete 2026-03-27 | 3 plans | VERIFICATION.md | CLI guidance: `tanstack`, `vp`
- [x] **Phase 29: Real-Time + LiveKit** — Voice and real-time sync | ✅ Complete 2026-03-27 | 6 plans | VERIFICATION.md | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 30: Data Tables + Virtualization** - screen-specific TanStack Table experiences, row/column virtualization, responsive fallbacks | ✅ Complete 2026-03-28 | 5 plans | 30-VERIFICATION.md | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 31: Forms + Valibot** - type-safe validation, shared mutation schemas, and exemplar forms | Complete 2026-03-28 | 2 plans | VERIFICATION.md | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 32: Mobile Data Alignment** — shared data-layer contracts consumed by both mobile apps | Complete 2026-03-28 | 5 plans | VERIFICATION.md | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 33: Testing + Observability** — migration verification | ✅ Complete 2026-03-29 | 5 plans | 33-VALIDATION.md | 33-VERIFICATION.md | 33-UAT.md | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 34: Production Deploy** — migrated web live | ✅ Complete 2026-03-29 | 10 plans | 34-VALIDATION.md | 34-VERIFICATION.md | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 35: Mobile Navigation v2** — unified patterns | ✅ Complete 2026-03-30 | 5 plans | 35-VALIDATION.md | 35-VERIFICATION.md | CLI guidance available: `tanstack`, `vp`
- [x] **Phase 36: Mobile UI Alignment** — shared design system | CLI guidance available: `tanstack`, `vp` (completed 2026-03-29)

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
**Goal**: Establish `apps/web-vite` on a verified TanStack Start + Vite+ runner baseline
**Depends on**: Nothing
**Requirements**: MIGRATE-01, MIGRATE-02, MIGRATE-03
**CLI Guidance**: `pnpm exec tanstack --help` and `pnpm exec vp --help` are available during this phase. Use them for official CLI guidance while keeping `apps/web-vite` on the repo's existing TanStack Start + Vite+ config.
**Success Criteria** (what must be TRUE):
  1. `vite-plus` is installed at the workspace root and available via `pnpm exec vp`
  2. `apps/web-vite` uses `vp` for dev/build/preview/test/check while preserving TanStack Start routing from `app/routes`
  3. `pnpm --filter @khanect/web-vite run build`, `test:run`, and `check` pass on the Vite+ baseline
**Plans**: 1 plan
**Completed**: 2026-03-27

Plans:
- [x] 24-01-PLAN.md — Install Vite+ CLI, adopt `vp` baseline for `apps/web-vite`, fix compatibility gaps, and verify root/package workflows (✅ Complete 2026-03-27)

### Phase 25: Multi-Tenant Data Layer
**Goal**: Create `@khanect/data-layer` with shared tenant-safe data access for web and mobile
**Depends on**: Phase 24
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04
**CLI Guidance**: `pnpm exec tanstack --help` and `pnpm exec vp --help` are available during this phase. Use them as helpers for TanStack/Vite+ questions, not as a replacement for the established repo config and verification commands.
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
**CLI Guidance**: `pnpm exec tanstack --help` and `pnpm exec vp --help` are available during this phase. TanStack CLI may help with guidance, but route generation in this repo remains governed by the Start/Vite plugin config under `app/routes`.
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
- [x] 26-04-PLAN.md — Provider routes (5 pages, reuses patients/schedule contracts)
- [x] 26-05-PLAN.md — Facilities data-layer + routes (6 pages) (✅ Complete 2026-03-27)
- [x] 26-06-PLAN.md — Fulfillment data-layer + routes (6 pages) (✅ Complete 2026-03-27)
- [x] 26-07-PLAN.md — Platform shell + routes with super admin guard (✅ Complete 2026-03-27)
- [x] 26-08-PLAN.md — Integration verification + human review (✅ Complete 2026-03-27)

### Phase 27: OpenFGA Integration
**Goal**: Bring fine-grained ReBAC authorization to the migrated web surface via OpenFGA
**Depends on**: Phase 26
**Requirements**: AUTHZ-01
**Success Criteria** (what must be TRUE):
  1. OpenFGA client and authorization types are integrated into the TanStack Start stack
  2. Route guards and server functions can enforce resource-level permissions
  3. Authorization behavior is verified through tests, typecheck, lint, and build
**Plans**: 6 plans
**Completed**: 2026-03-27

### Phase 28: AI Agent Integration
**Goal**: Integrate streaming AI agent interactions into the migrated web surface
**Depends on**: Phase 27
**Requirements**: AI-01
**Success Criteria** (what must be TRUE):
  1. Shared AI data contracts exist in the data layer
  2. Server functions proxy AI query and stream flows to the backend
  3. The migrated shell exposes assistant UI backed by verified SSE streaming
**Plans**: 3 plans
**Completed**: 2026-03-27

### Phase 29: Real-Time + LiveKit
**Goal**: Integrate LiveKit real-time voice and data synchronization into the TanStack Start web-vite application for AI-assisted voice interactions.
**Depends on**: Phase 26
**Requirements**: REALTIME-01
**CLI Guidance**: `pnpm exec tanstack --help` and `pnpm exec vp --help` are available during this phase. Use them as helpers for LiveKit and TanStack Start questions, not as a replacement for the established repo config and verification commands.
**Success Criteria** (what must be TRUE):
  1. Voice calls connect from the web-vite app to LiveKit using server-generated tokens.
  2. The pre-join, active call, mute/end, and status UI flows work end to end.
  3. The Go backend remains the source of truth for JWT token generation.
  4. The Phase 29 verification report passes with tests, typecheck, and build green.
**Plans**: 6 plans
**Completed**: 2026-03-27

### Phase 30: Data Tables + Virtualization
**Goal**: Deliver screen-specific TanStack Table experiences with row and column virtualization, server-side table state, and responsive fallbacks in the web-vite app.
**Depends on**: Phase 29
**Requirements**: TABLE-01
**CLI Guidance**: `pnpm exec tanstack --help` and `pnpm exec vp --help` are available during this phase. Use them as helpers for TanStack Table and virtualization questions, not as a replacement for the established repo config and verification commands.
**Success Criteria** (what must be TRUE):
  1. Table-heavy routes use screen-specific table implementations instead of one shared generic wrapper.
  2. Dense screens stay responsive with row and column virtualization.
  3. Server-side sorting, filtering, pagination, and selection work consistently across table screens.
  4. Narrow screens collapse into compact expandable cards with smooth motion, and desktop uses the editorial hybrid treatment.
**Plans**: 5/5 complete

**Completed**: 2026-03-28

> Plans:
- [x] 30-01-PLAN.md — Wave 1 foundation: shared table contracts, UI primitives, and server-fn contracts
- [x] 30-02-PLAN.md — Wave 2 admin/provider patient, staff, and schedule tables
- [x] 30-03-PLAN.md — Wave 2 platform hospitals, users, and hospital-user tables
- [x] 30-04-PLAN.md — Wave 2 facilities history and fulfillment inventory tables
- [x] 30-05-PLAN.md — Wave 3 verification, roadmap/state sync, and phase closeout

### Phase 31: Forms + Valibot
**Goal**: Deliver type-safe form validation in the web-vite app using TanStack Form + Valibot, with shared mutation contracts in @khanect/data-layer and foundation + exemplar forms
**Depends on**: Phase 25
**Requirements**: FORM-01
**CLI Guidance**: `pnpm exec tanstack --help` and `pnpm exec vp --help` are available during this phase.
**Success Criteria** (what must be TRUE):
  1. TanStack Form + Valibot adapter is integrated with shared form primitives
  2. Mutation Valibot schemas live in @khanect/data-layer for entity CRUD, with route-local UI extensions
  3. Defense-in-depth validation: same schema validates on client (instant UX) and server (.inputValidator)
  4. 2-3 exemplar forms prove the pattern across different complexity levels (auth, entity CRUD, settings)
**Plans**: 2/2 complete
**Completed**: 2026-03-28
**UI hint**: yes

Plans:
- [x] 31-01-PLAN.md G�� TanStack Form foundation, shared field primitives, and mutation schemas
- [x] 31-02-PLAN.md G�� Exemplar login, patient creation, and settings forms with server validation

### Phase 32: Mobile Data Alignment
**Goal**: Align the mobile apps with `@khanect/data-layer` by wiring the real mobile-backed runtime domains, adding missing mobile contracts, and migrating legacy read paths domain-by-domain
**Depends on**: Phase 25
**Requirements**: ALIGN-01
**Success Criteria** (what must be TRUE):
  1. `@khanect/data-layer` covers the mobile-backed domains needed by the apps: patients, tasks, wards, alerts, billing summary, and compliance summary
  2. `createMobileRuntime()` and both Expo runtimes wire the real mobile transport surface while leaving unsupported namespaces explicit
  3. Patient billing/compliance and staff rounds/tasks/alerts/patient-chart reads use shared hooks instead of broad legacy read wrappers
  4. Offline sync layers (WatermelonDB/AsyncStorage) coexist with TanStack Query read cache, and sync completion invalidates the affected query keys
  5. The staff patient-cache recursion bug in `apps/mobile-staff/src/lib/api.ts` is removed or fixed during the migration
**Plans**: 5 plans

Plans:
- [x] 32-01-PLAN.md - shared contract and hook foundation for mobile-backed domains
- [x] 32-02-PLAN.md - runtime wiring and reusable mobile query-client foundation
- [x] 32-03-PLAN.md - patient mobile billing/compliance migration
- [x] 32-04-PLAN.md - staff mobile rounds/tasks/alerts/patient-chart migration and sync bridge
- [x] 32-05-PLAN.md - verification, docs sync, and phase closeout
### Phase 33: Testing + Observability
**Goal**: Verify migration quality with comprehensive test coverage and production observability
**Depends on**: Phase 26, Phase 31
**Requirements**: OBS-01
**Success Criteria** (what must be TRUE):
  1. Migration test coverage validates all critical user flows
  2. Observability dashboards monitor migration health
  3. No regression in existing test suites
**Plans**: 5 plans
**Completed**: 2026-03-29

### Phase 34: Production Deploy
**Goal**: Deploy the migrated web app to production with zero-downtime cutover
**Depends on**: Phase 33
**Requirements**: DEPLOY-01, EDGE-01
**Success Criteria** (what must be TRUE):
  1. Migrated web app serves production traffic
  2. Runtime configuration enables gradual rollout
  3. Rollback procedure verified
  4. Production runtime remains India-resident on the shipped infrastructure
**Plans**: 10 plans
**Completed**: 2026-03-29

### Phase 35: Mobile Navigation v2
**Goal**: Unify mobile navigation patterns across patient and staff Expo apps with shared utilities, restructured tabs, deep linking, and standardized transitions
**Depends on**: Phase 32
**Requirements**: NAV-01
**Success Criteria** (what must be TRUE):
  1. Shared navigation utilities (route constants, hooks, layout components) live in `@khanect/shared`
  2. Patient app has Home/Appointments/Records/Care/Profile tabs with Care grouping messages, voice, AI, emergency
  3. Staff app has Rounds/Tasks/Schedule/Alerts/Profile tabs with Scan as FAB + header icon
  4. Unified `khanect://` deep link scheme works for both apps with Valibot route param validation
  5. Push notification deep links navigate correctly in both apps
  6. Platform-native screen transitions (iOS slide/modal, Android material axis) with configurable modal/stack classification
  7. Icons migrated from Lucide to phosphor-react-native
  8. Navigation analytics track screen views, timing, gestures, and errors
**Plans**: 5 plans

Plans:
- [x] 35-01-PLAN.md — shared navigation foundation in `@khanect/shared`, deep-link parsing, route constants, and Wave 0 analytics/tests
- [x] 35-02-PLAN.md — patient NativeTabs shell, Care route group, Phosphor icon migration, and patient tab restructure
- [x] 35-03-PLAN.md — staff NativeTabs shell, Scan FAB/header actions, Profile tab, and staff tab restructure
- [x] 35-04-PLAN.md — cross-app `khanect://` deep linking and push-notification navigation wiring
- [x] 35-05-PLAN.md — transition classification, validation bookkeeping, and phase closeout

### Phase 36: Mobile UI Alignment
**Goal**: Shared design system across mobile apps aligned with web
**Depends on**: Phase 35
**Requirements**: UI-01
**Success Criteria** (what must be TRUE):
  1. Shared UI components align with web design system
  2. Consistent typography, spacing, and color tokens
**Plans**: 4 plans
**Completed**: 2026-03-30

Plans:
- [x] 36-01-PLAN.md — token and persona contract
- [x] 36-02-PLAN.md — shared foundation primitives in `@khanect/shared`
- [x] 36-03-PLAN.md — patient app adoption on representative screens
- [x] 36-04-PLAN.md — staff app adoption, validation, and closeout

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
| 24 | v3.0 | 1/1 | Complete | 2026-03-27 |
| 25 | v3.0 | 4/4 | Complete    | 2026-03-26 |
| 26 | v3.0 | 9/9 | Complete | 2026-03-27 |
| 27 | v3.0 | 6/6 | Complete | 2026-03-27 |
| 28 | v3.0 | 3/3 | Complete | 2026-03-27 |
| 29 | v3.0 | 6/6 | Complete | 2026-03-27 |
| 30 | v3.0 | 5/5 | Complete | 2026-03-28 |
| 31 | v3.0 | 2/2 | Complete | 2026-03-28 |
| 32 | v3.0 | 5/5 | Complete   | 2026-03-28 |
| 33 | v3.0 | 5/5 | Complete | 2026-03-29 |
| 34 | v3.0 | 10/10 | Complete | 2026-03-29 |
| 35 | v3.0 | 5/5 | Complete | 2026-03-30 |
| 36 | v3.0 | 4/4 | Complete | 2026-03-30 |


