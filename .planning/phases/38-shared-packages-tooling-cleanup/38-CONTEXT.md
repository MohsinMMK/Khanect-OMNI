# Phase 38: Shared Packages & Tooling Cleanup - Context

**Gathered:** 2026-03-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 38 removes duplicate or stale shared-package and workspace-tooling surfaces while preserving the shipped consumer paths. It can aggressively consolidate non-ambiguous shared/tooling paths, but it must not resolve the `apps/web` versus `apps/web-vite` runtime ambiguity indirectly through blocked root web scripts.

</domain>

<decisions>
## Implementation Decisions

### Script Consolidation Boundary
- **D-01:** Cleanup should be aggressive for non-ambiguous shared/tooling duplication, not limited to exact duplicate aliases.
- **D-02:** Phase 38 must not delete, retarget, or otherwise use blocked root web scripts to indirectly decide the canonical web runtime path. Anything still tied to the `apps/web` versus `apps/web-vite` ambiguity remains deferred to later phases.

### Shared Package Cleanup Depth
- **D-03:** Full consolidation inside shared/tooling packages is allowed if verification proves shipped consumer paths still work after each change.
- **D-04:** `packages/shared`, `packages/data-layer`, and `packages/api-client` remain protected keep-surfaces unless replacement proof exists; consolidation cannot turn into blind package removal.
- **D-05:** `packages/ui` is the highest-signal shared package review surface because it is active but currently consumed only by the migrated web surface.

### Verification Discipline
- **D-06:** Every meaningful cleanup commit must pass the full Phase 38 verification matrix, not just local spot checks.
- **D-07:** Plans should preserve tight rollback boundaries because verification is strict per change rather than deferred to the end of the phase.

### Canonical Workflow Naming
- **D-08:** Surviving shared/tooling commands should use fully explicit names wherever possible rather than generic defaults.
- **D-09:** Keep multiple command names only when they represent genuinely different supported runtimes rather than duplicate discoverability aliases.

### Claude's Discretion
- Exact command rename map, as long as blocked ambiguous web entrypoints are not collapsed here
- Internal package consolidation details that preserve verified public consumers
- Plan/task decomposition needed to keep strict per-change verification practical

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Milestone Scope
- `.planning/PROJECT.md` — Active cleanup milestone boundary and non-negotiable constraints
- `.planning/REQUIREMENTS.md` — `SIMP-01` and `SIMP-02` requirements for shared/tooling cleanup
- `.planning/ROADMAP.md` — Phase 38 goal, success criteria, and ordering relative to later cleanup phases
- `.planning/STATE.md` — Current milestone position and Phase 37 handoff

### Cleanup Audit Inputs
- `.planning/phases/37-dead-code-inventory-safety-rails/37-CONTEXT.md` — Audit-first constraints that Phase 38 must carry forward
- `.planning/phases/37-dead-code-inventory-safety-rails/37-SUMMARY.md` — Phase 37 findings and handoff summary
- `.planning/codebase/cleanup/MASTER-AUDIT.md` — Top-level supported, ambiguous, review, and protected cleanup inventory
- `.planning/codebase/cleanup/sections/shared-tooling.md` — Section-specific shared/tooling candidates and blockers
- `.planning/codebase/cleanup/VERIFICATION-MATRIX.md` — Required Phase 38 verification commands, protected surfaces, blockers, and rollback expectations

### Workspace and Tooling Surfaces
- `package.json` — Root script inventory and duplicate workflow entrypoints
- `pnpm-workspace.yaml` — Workspace package boundary that must remain intact
- `scripts/audit-cleanup-candidates.mjs` — Evidence collector used to classify cleanup candidates

### Shared Package Surfaces
- `packages/shared/package.json` — Shared foundation package surface and current package contract
- `packages/data-layer/package.json` — Shared data contract package surface
- `packages/api-client/package.json` — Shared API client contract package surface
- `packages/ui/package.json` — Review package for migrated web UI consolidation
- `apps/web-vite/package.json` — Current consumer of `@khanect/ui` and migrated-web tooling commands

### Codebase Guidance
- `.planning/codebase/CONVENTIONS.md` — Existing workspace aliasing, package path, and UI/package patterns
- `.planning/codebase/STRUCTURE.md` — Historical structure map useful for cleanup orientation
- `.planning/codebase/STACK.md` — Current stack boundaries that cleanup must preserve

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `package.json` already exposes the script inventory that Phase 38 should simplify
- `.planning/codebase/cleanup/sections/shared-tooling.md` already narrows the likely candidates, blockers, and keep-surfaces for this phase
- `scripts/audit-cleanup-candidates.mjs` provides a repeatable before/after snapshot for tooling classification

### Established Patterns
- Shared foundations are package-scoped and verified through package-level commands rather than ad hoc file checks
- Root workflow names currently mix generic defaults with scoped aliases, so naming cleanup is part of the implementation work, not just documentation
- `apps/web-vite` consumes `@khanect/ui` directly through package and alias wiring, so any `packages/ui` consolidation must keep that consumer verified

### Integration Points
- Root `package.json` scripts
- Workspace package manifests under `packages/`
- `apps/web-vite` package and alias references to `@khanect/ui`
- Phase 38 verification matrix commands for shared packages and tooling

</code_context>

<specifics>
## Specific Ideas

- Aggressive cleanup is desired for non-ambiguous shared/tooling duplication.
- Full consolidation inside shared/tooling packages is allowed as long as shipped consumers remain verified after each change.
- Strict per-change verification is mandatory.
- Fully explicit surviving workflow names are preferred over generic defaults.

</specifics>

<deferred>
## Deferred Ideas

- Resolving the `apps/web` versus `apps/web-vite` runtime ambiguity
- Deleting or retargeting blocked root web entrypoints such as `build:web`
- Broader web, mobile, or backend cleanup outside the shared/tooling boundary

</deferred>

---

*Phase: 38-shared-packages-tooling-cleanup*
*Context gathered: 2026-03-30*
