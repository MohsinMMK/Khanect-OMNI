---
gsd_state_version: 1.0
milestone: v2.17
milestone_name: Production Auth, Voice & ABDM
status: executing
stopped_at: Phase 20 - Plan 20-01 complete
last_updated: "2026-03-22T15:46:57.800Z"
progress:
  total_phases: 5
  completed_phases: 1
  total_plans: 8
  completed_plans: 5
---

# Session State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-20)

**Core value:** Unified, compliant hospital operations with AI agents
**Current focus:** Phase 20 — LiveKit Cloud Production

## Position

**Milestone:** v2.17 Production Auth, Voice & ABDM
**Phase:** 20 - LiveKit Cloud Production
**Status:** Executing Phase 20 (Plan 20-01 complete)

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

## Plan 20-01 Decisions

| Decision | Rationale |
|----------|-----------|
| Self-hosted LiveKit on DOKS BLR1 as default | DPDP compliance, Grafana integration, infrastructure control |
| Staging mirrors production topology | Validates network shape before pilot rollout |
| DigitalOcean Droplet for demos | Cost-controlled (<$15/month), non-production proving ground |
| LiveKit Cloud as fallback only | Documented but not default path |

## Files Added/Modified in 20-01

| File | Purpose |
|------|---------|
| `infra/livekit/values.production.yaml` | Production Helm values (2 replicas, autoscaling) |
| `infra/livekit/values.staging.yaml` | Staging Helm values (1 replica, debug logging) |
| `infra/livekit/README.md` | Operator documentation and architecture |
| `docs/operations/voice/livekit-production-runbook.md` | Deployment, rollback, compliance docs |
| `.planning/phases/20-livekit-cloud-production/20-01-SUMMARY.md` | This plan summary |

## Session

**Last Date:** 2026-03-22T15:46:57.800Z
**Stopped At:** Phase 20 - Plan 20-01 complete
**Resume File:** .planning/phases/20-livekit-cloud-production/20-02-PLAN.md (next: backend secret injection and audio-tagged build path)
