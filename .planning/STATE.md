---
gsd_state_version: 1.0
milestone: v3.1
milestone_name: Codebase Simplification
status: planning
stopped_at: Requirements definition
last_updated: "2026-03-30T06:21:06.6243067+05:30"
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
---

# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-03-30)

**Core value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.
**Current focus:** Define milestone v3.1 for dead-code removal, simplification, and section-by-section optimization.

## Current Position

Phase: Not started (defining requirements)
Plan: —
Status: Defining requirements
Last activity: 2026-03-30 — Milestone v3.1 started

## Milestone Intent

- Audit dead and duplicated code before deleting it
- Clean the repo one section at a time instead of running a repo-wide sweep
- Keep verification and rollback confidence explicit for every section

## Carryover Context

- `v2.17` closeout remains tracked separately and is not part of the v3.1 simplification scope
- `v3.0` is archived and tagged at `v3.0`

## Accumulated Context

- Shared foundations in `@khanect/data-layer` and `@khanect/shared` should be treated as primary sources of truth during cleanup
- The migrated TanStack Start web app is now the shipped web path; cleanup should not re-open migration decisions unless dead code proves the path is still duplicated
- Unrelated local modification remains in `AGENTS.md` and must stay untouched
