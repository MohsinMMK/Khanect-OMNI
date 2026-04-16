---
phase: "04"
name: pilot-hardening
status: ready-for-planning
gathered: "2026-04-16"
---

# Phase 04: Pilot Hardening - Context

**Gathered:** 2026-04-16
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers production readiness for real hospital traffic by hardening the platform against infrastructure failures, validating external integrations, and proving stability on physical devices.

Specifically, this phase covers:
1. **Node failure resilience** — Simulate a DOKS worker node failure and ensure the platform recovers with <2 min downtime
2. **ABDM callback verification** — Validate HMAC/signature verification for ABDM callbacks using test-stub secrets (sandbox credentials are blocked)
3. **LiveKit physical device stability** — Run a 5-minute stable video/voice call on a physical Android device using an EAS development build
4. **Evidence capture** — Document test procedures, results, and rollback runbooks

Out of scope for this phase: iOS physical device testing (deferred), actual ABDM sandbox live integration (blocked on credentials), multi-node cluster scaling, and production traffic migration.
</domain>

<decisions>
## Implementation Decisions

### Node Failure Simulation
- **D-01:** Use **node drain simulation** (`kubectl drain`) as the canonical failure test. This is realistic without destroying infrastructure.
- **D-02:** Scope includes **web + backend + database** tiers in the <2 min recovery SLA. CloudNativePG/Supabase database failover must be included.
- **D-03:** LiveKit SFU and Redis are explicitly **excluded** from the 2-min SLA for this phase. They are stateful and may take longer to recover.

### ABDM Callback Verification
- **D-04:** Sandbox credentials are **blocked**. Instead of waiting, build **integration tests with known test secrets** that exercise the full HMAC verification path in `services/backend/abdm/security.go`.
- **D-05:** The test must prove both HMAC and ECDSA signature paths work correctly, and that callbacks without valid signatures are rejected with 403.
- **D-06:** When real ABDM sandbox credentials arrive, the existing smoke script (`scripts/abdm/verify-callback-reachability.mjs`) can be run manually as a follow-up.

### LiveKit Physical Device Testing
- **D-07:** Scope is **Android only via EAS build**. iOS testing is deferred to a future phase.
- **D-08:** The test must demonstrate a **5-minute stable call** on a physical Android device (Android 12+, API 31+).
- **D-09:** Use the **Expo development build** route (not Expo Go) because WebRTC is required. Build via EAS.
- **D-10:** Physical device procurement/access is assumed available; if not, this becomes a blocker to surface during planning.

### Downtime Measurement
- **D-11:** Use **synthetic monitoring via k6 or curl loop** to measure downtime from the client perspective.
- **D-12:** The measurement script must poll key endpoints (web root, backend `/__encore/healthz`) every 5 seconds during the node drain.
- **D-13:** Downtime is defined as the continuous window from the first failed request to the last failed request before all services are healthy again.
- **D-14:** Evidence must be captured as a timestamped log file archived in the phase directory.

### Claude's Discretion
- Exact tooling choice for synthetic monitoring (k6 vs curl vs custom script) — use whatever is already available in the environment
- Specific node selection strategy for drain — pick a non-critical worker node with all app tiers scheduled
- Format of the evidence report — follow existing runbook patterns

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Infrastructure & Operations
- `docs/operations/voice/livekit-production-runbook.md` — LiveKit production deployment status and blockers
- `docs/operations/voice/phase-20-android-checklist.md` — Android physical device validation scenarios
- `docs/operations/voice/phase-20-pilot-rollout.md` — Voice pilot rollout runbook and gating criteria
- `docs/operations/abdm/phase-21-callback-smoke.md` — ABDM callback reachability smoke test documentation

### Backend Code
- `services/backend/abdm/security.go` — ABDM signature/HMAC verification implementation
- `services/backend/abdm/callbacks.go` — ABDM callback handlers
- `services/backend/abdm/callback_integration_test.go` — Existing callback integration tests

### Infrastructure Manifests
- `infra/k8s/base/deployments.yaml` — Base K8s deployment patterns (replicas, probes)
- `infra/k8s/web-vite/overlays/production/kustomization.yaml` — Web production overlay
- `infra/livekit/values.production.yaml` — LiveKit Helm values for production

### Project Conventions
- `.planning/codebase/CONVENTIONS.md` — Naming and pattern conventions
- `.planning/codebase/STACK.md` — Tech stack reference

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `services/backend/abdm/security.go` already implements HMAC and ECDSA verification. Tests can stub the `SecurityManager` with known secrets.
- K8s manifests already define 2+ replicas for backend and web deployments with readiness/liveness probes.
- EAS workflow files exist for mobile builds (`apps/mobile-patient/eas.json` likely present).
- LiveKit token and agent code is fully implemented in `services/backend/agent/`.

### Established Patterns
- Backend uses Encore.go with health endpoint at `/__encore/healthz`.
- Mobile uses Expo 55 with `expo-dev-client` for development builds.
- K8s overlays use kustomize for environment-specific patches.

### Integration Points
- ABDM callbacks are public raw Encore APIs at `/abdm/callback/*`.
- LiveKit connects via `wss://voice.khanect.com` (production) — DNS and certs pending per runbook.
- Node drain test must avoid the node running the measurement script itself.

</code_context>

<specifics>
## Specific Ideas

- The node drain test should be scripted and repeatable so it can run in staging and later in production
- ABDM tests should use table-driven tests covering: valid HMAC, invalid HMAC, valid ECDSA, invalid ECDSA, missing signature
- Android test should focus on a single 5-minute call stability test (not the full Phase 20 checklist)
- Evidence should be archived under `.planning/phases/04-pilot-hardening/evidence/`

</specifics>

<deferred>
## Deferred Ideas

- iOS physical device testing — belongs in a future mobile-focused hardening phase
- Full ABDM sandbox live integration — blocked on credentials, to be executed manually when available
- LiveKit production namespace deployment — partially in scope if DNS/secrets are resolved, but full rollout is Phase 20 territory
- Multi-region disaster recovery — far beyond this phase's scope

</deferred>

---

*Phase: 04-pilot-hardening*
*Context gathered: 2026-04-16*
