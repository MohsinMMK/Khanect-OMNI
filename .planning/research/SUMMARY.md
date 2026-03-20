# Project Research Summary

**Project:** Khanect Omni Health — v2.17 Production Auth, Voice & ABDM
**Domain:** Multi-tenant hospital management platform — authorization enforcement, WebRTC voice, Indian health data exchange, nurse clinical workflows
**Researched:** 2026-03-20
**Confidence:** HIGH (infrastructure, authorization patterns) / MEDIUM (ABDM FHIR encryption, LiveKit DPDP analysis)

## Executive Summary

v2.17 is an infrastructure and compliance maturation milestone on top of a fully-shipped v2.16 product. All four areas — OpenFGA authorization enforcement, LiveKit Cloud production, ABDM health data exchange, and nurse clinical tools — have substantial implementation already in the codebase. The milestone is about completing unfinished stubs, deploying missing infrastructure, and gating features that exist in code but are not yet safely operable in production. No new frameworks are needed; the existing Go/Next.js/Encore/LiveKit/OpenFGA stack handles everything required.

The recommended approach is a strict dependency-first phase ordering: deploy the OpenFGA server before adding the nurse relation to its model, validate shadow mode against the real server before enabling enforce, and implement ABDM callbacks end-to-end before implementing FHIR data push. This order prevents the two highest-severity risks — a full user lockout from premature enforce cutover, and silent ABDM compliance failures from a stub that returns `OK` without pushing data. Every suggested phase has a clear "definition of done" check that should prevent false-completion.

The most significant risk is the OpenFGA enforce transition. The existing `authorizeAccess()` implementation correctly fail-closes in enforce mode, which means incomplete tuple data locks out all users with no tuples. Shadow-mode observability must be connected to the real OpenFGA server before any enforce conversation starts. The second major risk is the ABDM FHIR data push stub at `service.go:750-755` — it returns `Status: "OK"` without actually transmitting data, which will pass basic consent flow tests but fail ABDM production certification. Both risks are well-understood and have documented mitigation paths; they just require discipline to follow.

## Key Findings

### Recommended Stack

The existing stack requires zero new package dependencies for v2.17. All required libraries — `openfga/go-sdk` (not needed, web BFF uses raw HTTP), FHIR libraries (not needed, hand-crafted structs match existing pattern), LiveKit SDK updates (not needed, v2.16.0 is tested and pinned) — were evaluated and rejected. The work is infrastructure provisioning, stub completion, and environment variable configuration, not new library integration.

**Core technologies (existing, confirmed for v2.17):**
- `openfga/openfga:v1.8.x` Docker image on DOKS — OpenFGA server, plain K8s manifests (not Helm), postgres backend via existing CloudNativePG `openfga` database
- `server-sdk-go/v2 v2.16.0` — LiveKit backend; production deploy needs `LIVEKIT_URL/API_KEY/API_SECRET` secrets + `-tags livekit_audio` Docker build flag + `libopus-dev libsoxr-dev`
- `services/backend/abdm/` — existing HIP/HIU service; new `fhir_builder.go` (hand-crafted FHIR R4 structs) + `agent_adapter.go` to complete the data push TODO
- `apps/web/src/features/provider/` + new `nurse/` router — nurse UI follows existing feature module pattern; Recharts, shadcn/ui, Zod all already in stack

**What NOT to add:** `@openfga/sdk` npm package, `openfga/go-sdk` in go.mod, any FHIR library, LiveKit SDK version bump, Temporal.io for nurse workflows.

### Expected Features

The research identifies 8 P1 must-haves, all tied to production readiness or regulatory compliance:

**Must have (table stakes):**
- OpenFGA server deployed on DOKS + relationship tuples seeded for all tenants — without this `authorizeAccess()` silently allows everything
- Shadow→enforce cutover (staging first, then production) — actual security gate, currently shadow allows all
- LiveKit Cloud credentials in production secrets + physical device voice test — voice feature is non-functional in production without these
- ABHA ID linking UI + OTP flow — ABDM mandate; `abha_number` field already on patient record, no data model created yet
- Consent artifact management (create, poll, list, revoke) — required for ABDM HIU role; types exist in `types.go`
- ABDM gateway callback handler verification — public `ABDM_CALLBACK_BASE_URL` must be reachable from NIC infrastructure
- Vitals entry form + DB migration — most frequent nurse action; no vitals table exists yet
- MAR (medication administration record) DB migration + form — legally required nursing documentation

**Should have (competitive):**
- FHIR bundle delivery as HIP (ECDH encrypt + push to dataPushUrl) — completes HIP/HIU loop, required for ABDM certification
- Shift handoff summary UI — agent-generated from existing vitals/MAR data
- ABDM-integrated Clinical Agent — agent calls discoverHealthRecords after consent is live
- Vitals trend chart (Recharts, already in stack)
- OpenFGA audit trail dashboard

**Defer (v2.18+):**
- Nurse-specific OpenFGA model split (high disruption to enforce rollout)
- Nursing assessment templates (tenant-configurable, high design effort)
- Pharmacy-MAR reconciliation
- ABHA creation from Aadhaar (linking existing ABHA is sufficient for v2.17)
- IoT/bedside monitor integration

### Architecture Approach

The v2.17 architecture extends four existing boundaries without restructuring them. OpenFGA moves from a TypeScript HTTP client pointed at nothing to a real server behind a dedicated ingress (`openfga.khanect.com`). ABDM extends its existing Encore service with a `fhir_builder.go` and `agent_adapter.go` to complete the HIP data push and expose ABDM tools to the Clinical Agent. Nurse tools follow the existing `agent_adapter.go` pattern for cross-service calls and add a new `nurse.ts` tRPC router co-located with the existing `compliance.ts`, `mobile.ts`, and `schedule.ts` routers. LiveKit requires only secrets and Docker build configuration.

**Major components and changes:**
1. **OpenFGA server (new infra)** — `infra/k8s/auth/openfga.yaml` (Deployment + Service + Ingress), `openfga` database added to CloudNativePG, new `openfga` K8s namespace; web app connects via `openfga.khanect.com`
2. **ABDM service extensions** — `abdm/agent_adapter.go` (interface for agent), `abdm/fhir_builder.go` (FHIR R4 bundle construction), `abdm/service.go` (implement HIP data push TODO at line 750)
3. **Nurse tRPC router + UI** — `routers/nurse.ts`, `features/provider/components/NurseSidebar.tsx`, `VitalsEntryPanel.tsx`, `MARPanel.tsx`, `HandoffNotePanel.tsx`; mobile-staff nurse screens
4. **OpenFGA model update** — add `nurse` relation to `config/openfga/authorization-model.fga`; update `ROLE_TO_RELATION` in `openfga.ts`
5. **Database migrations** — `022_vitals.sql`, `023_medication_admin.sql`, `024_shift_handoffs.sql` in `supabase/migrations/`

**Key pattern to follow:** Contextual tuples (already used for `isPatientSelf` and `isAssignedProvider`) should be extended for the nurse role — inject `nurse` relation contextually from tRPC context rather than requiring permanent tuple seeding infrastructure for every nurse user assignment.

### Critical Pitfalls

1. **OpenFGA enforce with incomplete tuples = total user lockout** — Write a preflight script verifying >0 admin-relation tuples per tenant before allowing mode flip. Follow `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md` strictly. Never shortcut.

2. **Shadow mode observability gap leads to false enforce confidence** — Update all caller sites to emit structured observability for `shadow_mode_denied` events before deploying the OpenFGA server. Run shadow mode against the real server for 24-48 hours minimum, watch `openfga.shadow_deny` in Grafana.

3. **FHIR data push stub returns OK without transmitting data** — The stub at `service.go:750-755` will pass sandbox consent flows but fail ABDM production certification. Implement full ECDH Curve25519 encryption + HTTP push to `dataPushUrl` before any certification attempt. Use ABDM sandbox HIU simulator to verify.

4. **ABDM callback URL not publicly reachable = consent stuck in REQUESTED forever** — Set `ABDM_CALLBACK_BASE_URL` to the public-facing backend URL. Verify with an out-of-cluster HTTP POST before implementing any consent flows.

5. **LiveKit Cloud region selection may violate DPDP Act 2023** — Patient voice audio contains PHI. If LiveKit Cloud has no India/AP region, self-host LiveKit SFU on DOKS BLR1 instead of using LiveKit Cloud. This decision must be made before provisioning any production credentials.

6. **OpenFGA single-replica deployment = enforce mode outage on pod restart** — Deploy OpenFGA with `replicas: 2` and a PodDisruptionBudget of `minAvailable: 1` before enabling enforce mode. A single pod restart in enforce mode denies all requests.

7. **Nurse role not in OpenFGA model = runtime deny on new nurse actions** — Any new tRPC action string that calls `authorizeAccess()` without a matching entry in `actionToTuple` hits the `default` case mapping to `member` relation, which denies nurses. Update `AuthorizationAction` type, `actionToTuple`, and the FGA model in a single commit with every new nurse action type.

## Implications for Roadmap

Based on research, five phases in strict dependency order:

### Phase 19: OpenFGA Production Deploy
**Rationale:** All authorization model work (nurse relation, enforce cutover) requires a live OpenFGA server. Shadow mode against the real server is the only valid validation path before enforce. This is the foundation everything else depends on. Must ship before Phase 22 (nurse tools) and Phase 23 (enforce cutover).
**Delivers:** OpenFGA server on DOKS (`auth` namespace), `openfga` database in CloudNativePG, store created, authorization model published, relationship tuples seeded for all existing tenants, shadow mode pointed at real server
**Addresses:** Table-stakes authorization features (P1), shadow mode observability requirement
**Avoids:** Pitfall 1 (incomplete tuples lockout), Pitfall 2 (shadow observability gap), Pitfall 6 (single-replica availability)
**Research flag:** Standard K8s deployment pattern — no additional research needed. Follow existing Supabase namespace pattern. Verify OpenFGA image version against hub.docker.com/r/openfga/openfga before apply.

### Phase 20: LiveKit Cloud Production
**Rationale:** Fully independent of OpenFGA. All code is complete; only secrets, Docker build configuration, and a DPDP region decision are needed. The DPDP region analysis (Pitfall 5) is the only decision blocker — must resolve India/AP region availability vs self-hosted before provisioning. Parallelizable with Phase 19 if team permits.
**Delivers:** `LIVEKIT_URL/API_KEY/API_SECRET` in GitHub Secrets + K8s, Dockerfile updated with `-tags livekit_audio` + `libopus-dev libsoxr-dev`, Prometheus LiveKit metrics in Grafana, physical device voice test passing
**Uses:** Existing `server-sdk-go/v2 v2.16.0`, existing `livekit_config.go`/`livekit_token.go`/`livekit_agent.go`
**Avoids:** Pitfall 5 (DPDP region), Pitfall (missing Opus build tag)
**Research flag:** Needs one decision before starting — check LiveKit Cloud region map for India/AP availability. If India region is absent, scope shifts to self-hosted LiveKit on DOKS (adds ~1 week).

### Phase 21: ABDM Clinical Agent Integration
**Rationale:** Depends on the existing abdm Encore service (stable) and agent adapter pattern (stable). Does not require OpenFGA to be in enforce mode. The HIP data push stub (Pitfall 3, 4) is the highest compliance risk in the codebase — completing it is the primary objective. ABDM tools in the Clinical Agent are a secondary deliverable that follow naturally once the service layer is solid.
**Delivers:** `abdm/agent_adapter.go`, `abdm/fhir_builder.go` (FHIR R4 bundle construction), HIP data push implemented with ECDH Curve25519 encryption, ABHA linking UI + OTP flow, consent artifact management tRPC endpoints, ABDM gateway callback URL verified publicly reachable, ABDM tools in Clinical Agent ToolCatalog
**Avoids:** Pitfall 3 (FHIR stub), Pitfall 4 (callback URL reachability)
**Research flag:** ECDH Curve25519 encryption for ABDM key exchange needs verification against ABDM spec before implementation. The `KeyMaterial` struct in `types.go:296-308` has the right shape but the crypto implementation is absent — verify ABDM's exact DH parameters (nonce handling, key derivation) before coding.

### Phase 22: Nurse Clinical Tools
**Rationale:** Depends on OpenFGA server being live in shadow mode (Phase 19) so the nurse OpenFGA model extension can be validated. The tRPC router, UI components, and database migrations are independent, but the OpenFGA model update (`nurse` relation) must be tested in shadow before any enforce cutover. Build nurse tools while Phase 19's shadow validation is running.
**Delivers:** OpenFGA model updated with `nurse` relation, `config/openfga/authorization-model.fga` + `openfga.ts` ROLE_TO_RELATION, `routers/nurse.ts`, `features/provider/components/` nurse panels (Vitals, MAR, Handoff), `apps/mobile-staff/src/app/nurse/` screens, DB migrations `022_vitals.sql`/`023_medication_admin.sql`/`024_shift_handoffs.sql`
**Implements:** Nurse sidebar, VitalsEntryPanel, MARPanel, HandoffNotePanel (all follow existing `ProviderClinicalCopilotSidebar` pattern)
**Avoids:** Pitfall 7 (nurse action not in OpenFGA model), Pitfall (medication safety — dose range validation required)
**Research flag:** Standard pattern — existing provider components and compliance tRPC router are the templates. No additional research needed. Nurse SBAR handoff and vitals data models are established clinical domain knowledge, verified in STACK.md.

### Phase 23: OpenFGA Enforce Cutover
**Rationale:** Must come last. Requires Phases 19 (server live, tuples seeded) and 22 (nurse model validated in shadow) to be complete. Shadow mode must have run against the real server for at least 24-48 hours with no unexpected deny events. Enforce is a config-only change once the prerequisites are met — no code deploy required.
**Delivers:** `OPENFGA_ENFORCEMENT_MODE=enforce` in staging, shadow deny events monitored and cleared, rollback tested, enforce enabled in production
**Avoids:** Pitfall 1 (incomplete tuples), Pitfall 2 (shadow gap), Pitfall 6 (single-replica), Pitfall (enforce before server validation)
**Research flag:** No research needed — `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md` is the complete playbook.

### Phase Ordering Rationale

- Phase 19 before all others: OpenFGA server is the prerequisite for both model validation (Phase 22) and enforce cutover (Phase 23). Shadow mode validation requires the real server.
- Phase 20 parallelizable: LiveKit Cloud is fully independent. Run concurrently with Phase 19 if bandwidth allows; otherwise run sequentially after.
- Phase 21 independent: ABDM integration has no OpenFGA dependency for development, but benefits from happening before Phase 23 so ABDM-related tRPC routes are covered by enforce mode from day one.
- Phase 22 after Phase 19: Nurse model extension requires a live OpenFGA server to validate in shadow mode. Without Phase 19, the model change cannot be validated and should not go to enforce.
- Phase 23 last: Enforce cutover is the terminal gate. Rushing it before shadow validation is complete is the single highest-risk action in the milestone.

### Research Flags

Phases needing deeper pre-implementation research:
- **Phase 20 (LiveKit):** Resolve LiveKit Cloud India/AP region availability vs self-hosted on DOKS decision before provisioning. One targeted check against LiveKit Cloud's region docs.
- **Phase 21 (ABDM):** Verify ABDM's exact ECDH Curve25519 + AES-GCM parameters for HIP data push encryption before implementing `fhir_builder.go`. The ABDM Health Data Management spec is the source; verify nonce construction and key derivation steps.

Phases with standard well-documented patterns (skip research-phase):
- **Phase 19 (OpenFGA Deploy):** K8s Deployment/Service/Ingress follows existing Supabase namespace pattern. OpenFGA postgres backend is documented; CNPG cluster extension is a config-only change.
- **Phase 22 (Nurse Tools):** Existing `features/provider/`, `features/compliance/`, and `routers/compliance.ts` are direct templates. Nurse data models (vitals, MAR, SBAR) are established clinical standards.
- **Phase 23 (Enforce Cutover):** Existing rollout checklist at `.planning/phases/02-openfga-enforce-rollout/` is the complete playbook.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All additions based on direct `go.mod` and `package.json` inspection; all "do not add" decisions are codebase-verified. Only OpenFGA image version (v1.8.x) is training-based — verify against hub.docker.com/r/openfga/openfga before deploy. |
| Features | HIGH (infra) / MEDIUM (ABDM) | OpenFGA and nurse features directly from codebase inspection. ABDM HIP/HIU flows grounded in existing `types.go`/`service.go`; FHIR R4 resource mapping and ECDH encryption are training-based and require spec verification. |
| Architecture | HIGH | All architectural decisions based on direct codebase inspection. Existing adapter pattern, contextual tuple pattern, and K8s namespace patterns all verified. LiveKit production and OpenFGA ingress patterns follow directly from existing infrastructure. |
| Pitfalls | HIGH | Every pitfall is grounded in specific file/line references in the codebase. The OpenFGA fail-closed behavior, FHIR stub location, callback URL risk, and shadow observability gap are all codebase-verified, not inferred. |

**Overall confidence:** HIGH for scope definition and phase ordering. MEDIUM for ABDM encryption implementation details (needs spec verification before coding).

### Gaps to Address

- **ABDM ECDH encryption spec:** The `KeyMaterial` struct exists in `types.go:296-308` but the crypto implementation is absent. Before implementing `fhir_builder.go`, verify ABDM Health Data Management Policy v1.1 for exact DH parameter requirements (Curve25519 vs NIST P-256, nonce format, AES-GCM vs AES-CBC). Handle during Phase 21 planning.
- **LiveKit Cloud India region availability:** As of research date, LiveKit Cloud's Asia-Pacific region coverage for India is not confirmed. Determine before Phase 20 begins whether LiveKit Cloud can satisfy DPDP data residency or whether self-hosted LiveKit on DOKS BLR1 is required. This decision changes Phase 20 scope significantly.
- **OpenFGA Helm chart vs plain manifests:** STACK.md recommends plain K8s manifests (consistent with existing infra style) and notes the official Helm chart version is training-based. Confirm openfga/helm-charts version at openfga.dev if the team prefers Helm; otherwise plain manifests as recommended.
- **Tuple seeding completeness:** No tenant roster is available from codebase inspection. The preflight script for Phase 23 (enforce cutover) must enumerate all production tenants from Supabase `tenant_memberships` and assert OpenFGA tuple coverage. This script does not exist yet and should be built in Phase 19.

## Sources

### Primary (HIGH confidence — direct codebase inspection)
- `D:/Khanect OMNI/services/backend/go.mod` — exact dependency versions
- `D:/Khanect OMNI/services/backend/abdm/service.go` — HIP data push stub (line 750), callback handling
- `D:/Khanect OMNI/services/backend/abdm/types.go` — FHIR types, KeyMaterial structure, ABHA types
- `D:/Khanect OMNI/apps/web/src/lib/auth/openfga.ts` — enforce/shadow semantics, fail-closed behavior, ROLE_TO_RELATION
- `D:/Khanect OMNI/config/openfga/authorization-model.fga` — current model (no nurse relation)
- `D:/Khanect OMNI/.planning/phases/02-openfga-enforce-rollout/` — rollout checklist, context, research
- `D:/Khanect OMNI/infra/k8s/` — existing namespace and deployment patterns
- `D:/Khanect OMNI/.planning/codebase/INTEGRATIONS.md`, `ARCHITECTURE.md`, `CONCERNS.md`, `STACK.md`
- `D:/Khanect OMNI/CLAUDE.md` — current infrastructure state, confirmed OpenFGA shadow fallback

### Secondary (MEDIUM confidence — training knowledge, codebase-consistent)
- OpenFGA server v1.8.x image behavior and postgres backend configuration
- ABDM HIP/HIU API callback flows and FHIR R4 resource types for ABDM exchange
- SBAR nursing handoff protocol and clinical vitals data models
- LiveKit Cloud regional infrastructure (India/AP region availability unverified)

### Tertiary (LOW confidence — requires verification before implementation)
- ABDM production gateway URL (`live.abdm.gov.in`) — verify against NHA ABDM docs before switching from sandbox
- ABDM ECDH Curve25519 encryption parameters for HIP data push — verify against ABDM Health Data Management Policy before implementing
- OpenFGA Helm chart version (`v0.2.x`) — training-based; verify at openfga.dev/docs/getting-started/setup-openfga/helm

---
*Research completed: 2026-03-20*
*Ready for roadmap: yes*
