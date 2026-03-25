---
gsd_state_version: 1.0
milestone: v2.17
milestone_name: Production Auth, Voice & ABDM
status: planning
stopped_at: Completed Phase 21, Plan 04 - ABDM Clinical Agent Tool Exposure
last_updated: "2026-03-24T16:45:00.000Z"
progress:
  total_phases: 5
  completed_phases: 3
  total_plans: 12
  completed_plans: 12
---

# Session State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-20)

**Core value:** Unified, compliant hospital operations with AI agents
**Current focus:** Phase 20 — LiveKit Cloud Production (CI verified, awaiting Android device checkpoint)

## Position

**Milestone:** v2.17 Production Auth, Voice & ABDM
**Phase:** 22
**Status:** Ready to plan

## Phase Structure

| Phase | Goal | Dependencies |
|-------|------|--------------|
| 19. OpenFGA Production Deploy | Server on DOKS, tuples seeded, shadow connected | None |
| 20. LiveKit Cloud Production | DPDP-compliant voice in production | None (independent) |
| 21. ABDM Clinical Agent Integration | ABHA linking, consent, FHIR HIP push | None (independent) |
| 22. Nurse Clinical Tools | Vitals, MAR, handoffs, nurse OpenFGA relation | Phase 19 |
| 23. OpenFGA Enforce Cutover | Staging + production enforce mode active | Phases 19, 22 |

## Dependency Chain

```
Phase 19 -> Phase 22 -> Phase 23
Phase 20 (independent - can run in parallel with 19)
Phase 21 (independent - can run after 19 or in parallel)
```

## Key Risks (from research)

- OpenFGA enforce with incomplete tuples = total user lockout; preflight script required before any enforce attempt.
- FHIR data push stub at `abdm/service.go:750` returns OK without transmitting data; must be replaced before ABDM certification.
- Phase 20 now plans for self-hosted LiveKit on DOKS BLR1; execution risk is the dedicated networking/TURN setup plus enforcing the `livekit_audio` production build path.
- ABDM ECDH Curve25519 encryption parameters still need spec verification before implementing `fhir_builder.go`.

## Deferred Work (from v2.16)

- Exotel integration (SMS/WhatsApp/phone)
- Model evaluation and quality gates automation

## Infrastructure Optimization Todos (Added 2026-03-24)

See `.planning/todos/infra/` for detailed specs.

| Priority | Todo | File | Impact |
|----------|------|------|--------|
| **🔴 High** | Deploy ntfy notifications | `ntfy-notifications.md` | Patient/staff alerts, DPDP compliant |
| **🔴 High** | Setup Velero backups | `velero-backups.md` | HIPAA compliance, disaster recovery |
| 🟡 Medium | KEDA autoscaling | `keda-autoscaling.md` | 40-60% cost reduction |
| 🟡 Medium | Trivy security scanning | `trivy-security-scanning.md` | HIPAA compliance |
| 🟢 Low | GitHub-hosted runner eval | `github-hosted-runner.md` | Cost optimization |

### Resolved Infra Todo

- 2026-03-24: `fix-hostinger-docker.md` marked resolved after repo verification showed `ci.yaml` still hard-fails without Docker and Phase 20 records confirmed Encore tests passed on the self-hosted runner with Docker.

## Session Log

- 2026-03-20: **Milestone v2.17 started** - defining requirements
- 2026-03-20: **Roadmap created** - 5 phases (19-23), 23 requirements mapped, 100% coverage
- 2026-03-20: **Phase 19 context gathered** - OpenFGA deployment boundary, tuple coverage, and shadow validation decisions captured
- 2026-03-20: **Phase 19 planned** - research, validation strategy, and 4 execution plans created for OpenFGA production deploy
- 2026-03-20: **Phase 20 planned** - research, validation strategy, and 4 execution plans created for LiveKit production voice
- 2026-03-22: **Phase 19 complete** - OpenFGA deployed on DOKS, model published, CI/CD validated, and live verification passed
- 2026-03-22: **Plan 20-01 complete** - Self-hosted LiveKit media-plane contract established
  - Production and staging Helm values created for DOKS BLR1
  - LiveKit README with architecture and quick start
  - Production runbook with DPDP compliance documentation
  - Restricted demo exception documented with $15/month cost cap
  - All commits: `3d33c6cfc`, `103b0509e`
- 2026-03-22: **Plan 20-02 complete** - Backend secret injection and audio-tagged build path
  - Dockerfile.livekit with CGO, libopus, livekit_audio tag
  - scripts/check-livekit-secrets.mjs static guard
  - Deploy workflows wired with LIVEKIT_* secrets
  - Hardened livekit_config.go with comprehensive tests
  - Commits: `1f8e48521`, `ba1306945`, `d1f083c14`, `1c845b823`
- 2026-03-22: **Plan 20-03 complete** - LiveKit plus backend metrics wiring, scrape rules, and Grafana artifacts
  - Wired Prometheus collector when AGENT_PROMETHEUS_ENABLED
  - Added LiveKit-specific metrics (room joins, disconnects, reconnects, audio failures)
  - Created prometheus-scrape.yaml, alerts.yaml, livekit-dashboard.json
  - Created operator smoke checklist with Android-first validation
  - Commits: `95f38bb95`, `97396a73d`, `8332285a5`
- 2026-03-22: **Plan 20-04 complete** - Mobile runtime hardening and pilot rollout documentation
  - Voice availability contract with typed error codes (VOICE_NOT_ENABLED, VOICE_UNAVAILABLE, etc.)
  - LiveKit bootstrap with registerGlobals() and AudioSession
  - Reconnect-first behavior with bounded retry (3 attempts) before handoff
  - Visible voice button for disabled tenants with unavailable state UI
  - Unavailable/Reconnecting/Handoff UI states in voice-call.tsx
  - Android device validation checklist (English/Hindi/Telugu, Wi-Fi/4G)
  - Pilot rollout runbook with 24/7 operation guidelines
  - Commit: `bd67c2d3f`
- 2026-03-22: **CI Verification passed** - Backend Encore tests, lint, typecheck all green
  - Commit: `fe75913ee` - Warning fixes and Encore type alias fix
  - All Go tests passed on self-hosted runner with Docker
  - 0 lint warnings, typecheck clean
  - Status: Code complete, awaiting human verification checkpoint

## Plan 20-04 Decisions

| Decision | Rationale |
|----------|-----------|
| 3 max reconnect attempts | Balance recovery chance with fast handoff decision (was 6) |
| Keep voice visible when unavailable | Per locked requirement - visibility over hiding |
| Snake case in JSON responses | Match Go backend conventions (handoff_options not handoffOptions) |
| Manual pilot expansion | Human judgment over automatic threshold-based rollout |

## Plan 20-04 Files

| File | Purpose |
|------|---------|
| `services/backend/agent/livekit_token.go` | Typed availability error contract |
| `services/backend/agent/voice_gateway.go` | Error code to HTTP status mapping |
| `services/backend/agent/voice_gateway_test.go` | Availability error tests |
| `apps/mobile-patient/src/app/_layout.tsx` | LiveKit bootstrap initialization |
| `apps/mobile-patient/src/hooks/useVoiceRoom.ts` | Reconnect-first behavior |
| `apps/mobile-patient/src/contexts/VoiceContext.tsx` | Availability state propagation |
| `apps/mobile-patient/src/components/voice/VoiceButton.tsx` | Visible unavailable state |
| `apps/mobile-patient/src/app/voice-call.tsx` | Fallback UI states |
| `apps/mobile-patient/src/types/voice.ts` | Extended availability types |
| `docs/operations/voice/phase-20-android-checklist.md` | Android validation evidence |
| `docs/operations/voice/phase-20-pilot-rollout.md` | Pilot rollout runbook |

## Plan 20-03 Decisions

| Decision | Rationale |
|----------|-----------|
| Use gobreaker.State in interface | Fixes interface mismatch with circuit breaker library |
| Hash tenant IDs in metrics | Privacy compliance consistent with Phase 13 |
| Combined media+app dashboard | One view for operators during incidents |
| Audio publish failures as critical | Direct patient impact if TTS fails |

## Plan 20-02 Decisions

| Decision | Rationale |
|----------|-----------|
| Dockerfile.livekit over encore build | Need CGO + native deps, explicit control over audio tag |
| Partial config = error | Prevents ambiguous half-configured operational state |
| Secret guard focuses on critical files | Minimize false positives, maximize security signal |
| Self-hosted LiveKit URLs supported | wss://host:port format for DOKS internal routing |

## Phase 20 Verification Status

| Gate | Status | Details |
|------|--------|---------|
| Code Review | ✅ Complete | All 4 plans implemented |
| CI / Lint | ✅ Pass | 0 warnings |
| CI / Typecheck | ✅ Pass | Clean |
| CI / Backend Tests | ✅ Pass | Encore tests passed on self-hosted runner |
| Human Checkpoint | ⏸️ Pending | Android device validation required |

### Human Verification Required

Before Phase 20 is fully complete:

1. Install Expo dev build on Android (pilot + disabled tenant)
2. Test booking/escalation/reconnect in English/Hindi/Telugu on Wi-Fi and 4G
3. Archive recordings per checklist
4. Complete pilot hospital selection in runbook
5. Type "approved" to confirm

## Known Issues

- **Backend Import Cycle** - Pre-existing issue between `backend/agent` and `backend/observability/agent` prevents `go test` from running locally without Encore. Not introduced by this plan. CI tests pass on self-hosted runner.

## Session

**Last Date:** 2026-03-22T17:58:05.297Z
**Stopped At:** Completed Phase 21, Plan 04 - ABDM Clinical Agent Tool Exposure
**Checkpoint:** None
**CI Status:** ✅ ABDM agent tools build clean, test binary compiles (Encore runtime required for execution)

## Plan 21-04 Decisions

| Decision | Rationale |
|----------|-----------|
| ABDM tools restricted to provider and admin | ABDM records are clinical-professional data; nursing workflow handles nurse access separately |
| Separate buildABDMQueryResponse | Keeps ABDM state machine logic isolated from generic deterministic path |
| No new runtime required | Honest ABDM state representation, not live tool execution, is the Phase 21 scope |

## Plan 21-04 Files

| File | Purpose |
|------|---------|
| `services/backend/agent/abdm_access_test.go` | Role-gating and definition correctness tests for ABDM tools |
| `services/backend/agent/tools.go` | Three ABDM clinical-read tools: get_abdm_health_records, get_abdm_record_status, get_abdm_consent_state |
| `services/backend/agent/query.go` | ABDMQueryContext, buildABDMQueryResponse, pending-vs-ready content logic |
| `services/backend/agent/query_test.go` | Ready, pending, no-consent, and unlinked ABDM query scenarios |

## Phase 21 Status

All 4 plans complete. Phase 21 ABDM Clinical Agent Integration is done.
