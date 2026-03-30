---
gsd_state_version: 1.0
milestone: v3.1
milestone_name: Codebase Simplification
status: active
stopped_at: Phase 38 planned
last_updated: "2026-03-30T07:39:58.8031440+05:30"
progress:
  total_phases: 6
  completed_phases: 1
  total_plans: 7
  completed_plans: 3
---

# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-03-30)

**Core value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.
**Current focus:** Phase 38 is planned and ready for execution.

## Current Position

Phase: 38
Plan: 4 plans created
Status: Ready for execution
Last activity: 2026-03-30 — Phase 38 research, validation, and plan files created

**Next:** `/gsd:execute-phase 38`

## Milestone Breakdown

| Phase | Name | Status |
|-------|------|--------|
| 37 | Dead Code Inventory & Safety Rails | Completed |
| 38 | Shared Packages & Tooling Cleanup | Planned |
| 39 | Web Surface Cleanup | Not started |
| 40 | Mobile Surface Cleanup | Not started |
| 41 | Backend & Agent Cleanup | Not started |
| 42 | Final Simplification Pass & Closeout | Not started |

## Accumulated Context

- `v3.0` is archived, tagged, and no longer owns the live requirements file
- `v3.1` starts with audit-first cleanup rather than direct deletion
- Phase 37 now provides a master audit, section inventories, and a verification matrix for later cleanup work
- Phase 38 is locked to aggressive shared/tooling cleanup with strict per-change verification
- Phase 38 prefers fully explicit surviving workflow names over generic defaults
- Phase 38 now has four execute plans covering root tooling cleanup, protected shared package cleanup, `@khanect/ui` consumer normalization, and phase closeout
- Phase 38 treats `SIMP-02` as completion of the non-ambiguous shared/tooling duplicate cleanup while blocked root web compat paths remain explicit blockers for Phase 39
- Web cleanup remains blocked on the `apps/web` versus `apps/web-vite` ambiguity pair
- Mobile cleanup should target narrow candidates such as mixed icon sets, placeholder screens, and legacy API fallback wiring
- Backend cleanup must preserve ABDM, LiveKit voice, and other carryover-sensitive runtime paths until replacements are proven
- `v2.17` carryover remains separate so cleanup work does not get blocked on external/manual dependencies
- Unrelated local modification remains in `AGENTS.md` and must stay untouched
