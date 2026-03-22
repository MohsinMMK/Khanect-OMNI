---
gsd_state_version: 1.0
milestone: v2.17
milestone_name: Production Auth, Voice & ABDM
status: executing
stopped_at: Phase 20 - Plan 20-03 complete
last_updated: "2026-03-22T15:55:00.800Z"
progress:
  total_phases: 5
  completed_phases: 1
  total_plans: 8
  completed_plans: 7
---

# Session State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-20)

**Core value:** Unified, compliant hospital operations with AI agents
**Current focus:** Phase 20 — LiveKit Cloud Production

## Position

**Milestone:** v2.17 Production Auth, Voice & ABDM
**Phase:** 20 - LiveKit Cloud Production
**Status:** Executing Phase 20 (Plan 20-02 complete)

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

## Files Added/Modified in 20-02

| File | Purpose |
|------|---------|
| `services/backend/Dockerfile.livekit` | Audio-enabled production build with libopus |
| `scripts/check-livekit-secrets.mjs` | Static credential leak prevention guard |
| `.github/workflows/deploy-staging.yaml` | LiveKit secrets + Dockerfile.livekit build |
| `.github/workflows/deploy-production.yaml` | LiveKit secrets + Dockerfile.livekit build |
| `services/backend/infra-config.staging.json` | LiveKit secret placeholders |
| `services/backend/infra-config.production.json` | LiveKit secret placeholders |
| `services/backend/agent/livekit_config.go` | Hardened with documentation |
| `services/backend/agent/voice_gateway_test.go` | Comprehensive test coverage |

## Session

**Last Date:** 2026-03-22T15:55:00.800Z
**Stopped At:** Phase 20 - Plan 20-03 complete
**Resume File:** .planning/phases/20-livekit-cloud-production/20-04-PLAN.md (next: Mobile fallback UX and Android device evidence)
