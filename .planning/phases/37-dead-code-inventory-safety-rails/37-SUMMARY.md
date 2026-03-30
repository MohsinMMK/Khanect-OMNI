---
phase: 37-dead-code-inventory-safety-rails
completed: 2026-03-30
requirements-completed:
  - AUDIT-01
  - AUDIT-02
---

# Phase 37 Summary

## Phase 37

Phase 37 established the evidence model and safety rails for the cleanup milestone before any broad code deletion starts.

## What Shipped

- A repeatable cleanup audit collector in `scripts/audit-cleanup-candidates.mjs`
- A baseline cleanup schema and master inventory under `.planning/codebase/cleanup/`
- Per-section inventories for shared/tooling, web, mobile, and backend/agent surfaces
- A verification matrix that tells Phases 38-42 what must pass before and after removal

## Supported Versus Ambiguous Findings

- `apps/web` remains `runtime-backed` and `ambiguous` because root web wrappers and Hostinger scripts still route through it
- `apps/web-vite` remains `supported` because dedicated dev, build, check, and test entrypoints still keep it active as the migrated web surface
- Both mobile apps remain `supported`, while mobile cleanup should focus on narrower candidates such as mixed icon sets, placeholder flows, and legacy API fallback wiring
- `services/backend`, ABDM, and LiveKit voice surfaces remain `protected`; compatibility and stub layers are recorded for review, not blind removal

## Removal-Ready Handoff

- Phase 38 can now focus on shared packages and tooling with explicit candidate, blocked, and protected rows instead of rediscovering them
- Phase 39 can resolve web cleanup against a documented ambiguity pair rather than forcing deletion first
- Phase 40 and Phase 41 now have section-specific verification and rollback expectations

## Requirements Completed

- `AUDIT-01`
- `AUDIT-02`

## Handoff

Phase 37 is complete. The next strict GSD step is `Phase 38`, starting with `/gsd:discuss-phase 38`, because no Phase 38 context or plan files exist yet.
