---
gsd_state_version: 1.0
milestone: v2.17
milestone_name: Production Auth, Voice & ABDM
status: executing
stopped_at: Phase 20 planned
last_updated: "2026-03-22T00:00:00.000Z"
progress:
  total_phases: 5
  completed_phases: 1
  total_plans: 8
  completed_plans: 4
---

# Session State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-20)

**Core value:** Unified, compliant hospital operations with AI agents
**Current focus:** Milestone v2.17 - Phase 19 complete, Phase 20 planned

## Position

**Milestone:** v2.17 Production Auth, Voice & ABDM
**Phase:** 20 - LiveKit Cloud Production
**Status:** Phase 19 complete and verified; Phase 20 is the next planned execution target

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

## Session

**Last Date:** 2026-03-20T11:10:26.808Z
**Stopped At:** Phase 20 planned
**Resume File:** .planning/phases/20-livekit-cloud-production/20-01-PLAN.md
