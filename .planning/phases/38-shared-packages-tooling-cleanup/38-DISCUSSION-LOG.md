# Phase 38: Shared Packages & Tooling Cleanup - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-30
**Phase:** 38-shared-packages-tooling-cleanup
**Areas discussed:** Script consolidation boundary, Shared package cleanup depth, Verification strictness, Canonical workflow naming

---

## Script Consolidation Boundary

| Option | Description | Selected |
|--------|-------------|----------|
| Conservative | Remove only exact duplicate aliases now; leave review-only migrated-web alternates alone | |
| Moderate | Remove exact duplicates now and consolidate proven migrated-web alternates when verification allows | |
| Aggressive | Collapse every non-ambiguous duplicate and stale shared/tooling path now | ✓ |

**User's choice:** Aggressive
**Notes:** This is still constrained by Phase 37: blocked root web scripts and unresolved web-runtime ambiguity cannot be resolved indirectly in Phase 38.

---

## Shared Package Cleanup Depth

| Option | Description | Selected |
|--------|-------------|----------|
| Surface-first | Trim exports, stale entrypoints, and dead files without changing package responsibilities | |
| Internal pruning | Remove duplicate internals while keeping public APIs stable | |
| Full consolidation | Allow moving or collapsing shared/tooling responsibilities when verification proves consumers still work | ✓ |

**User's choice:** Full consolidation
**Notes:** Protected keep-surfaces remain protected; this widens internal cleanup scope without authorizing blind package removal.

---

## Verification Strictness

| Option | Description | Selected |
|--------|-------------|----------|
| Strict per change | Run the full Phase 38 matrix after every meaningful cleanup commit | ✓ |
| Hybrid | Narrow checks per task, full matrix per plan or wave | |
| Broad pass only | Rely on one broad verification sweep at the end | |

**User's choice:** Strict per change
**Notes:** Aggressive cleanup and full consolidation increase risk, so rollback boundaries must stay tight.

---

## Canonical Workflow Naming

| Option | Description | Selected |
|--------|-------------|----------|
| One canonical command plus scoped alternates | Keep one default plus explicit alternates for truly different runtimes | |
| Fully explicit names everywhere | Prefer scoped command names over generic defaults | ✓ |
| Keep generic defaults plus aliases | Preserve overlapping short names for discoverability | |

**User's choice:** Fully explicit names everywhere
**Notes:** The surviving shared/tooling command surface should prefer explicit runtime labels rather than generic defaults where possible.

## Claude's Discretion

- Exact rename map and package consolidation steps that preserve strict verification and Phase 37 blockers

## Deferred Ideas

- Resolving the canonical shipped web runtime path
- Deleting or retargeting blocked web-entrypoint scripts within Phase 38
