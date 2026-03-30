# Phase 37: Dead Code Inventory & Safety Rails - Context

**Gathered:** 2026-03-30
**Status:** Ready for planning
**Source:** Auto-discussed from the milestone brief to proceed with cleanup under strict GSD

<domain>
## Phase Boundary

Phase 37 establishes the evidence model, inventory format, and deletion safety rules for repo cleanup. It does not perform broad code removal yet. Its job is to tell later cleanup phases what is safe to remove, what must stay, and what remains ambiguous.

</domain>

<decisions>
## Implementation Decisions

### Evidence Standard
- **D-01:** Use a three-tier evidence model for every candidate:
  - `runtime-backed`: referenced by a supported runtime path, deploy path, or current operator workflow
  - `build-backed`: referenced by imports, package scripts, or verification commands but not yet confirmed as runtime-critical
  - `candidate-only`: currently appears unreferenced or superseded and is eligible for deeper audit
- **D-02:** No file or package is "dead" based on grep/import reachability alone; candidates must also be checked against scripts, deployment docs, and milestone artifacts before removal.

### Supported Path Classification
- **D-03:** Treat `v3.0` shipped artifacts as the first source of truth for supported paths.
- **D-04:** When current runtime wiring conflicts with milestone history, classify the area as `ambiguous` and preserve it until a later cleanup phase resolves the supported path explicitly.
- **D-05:** Root command routing is part of the audit surface. In particular, `package.json`, `scripts/run-web-command.mjs`, and `scripts/lib/load-web-env.mjs` must be used to determine whether `apps/web`, `apps/web-vite`, or both are still active operator paths.

### Inventory Shape
- **D-06:** Inventory output should be grouped by section in this order:
  1. shared packages and workspace tooling
  2. web surfaces
  3. mobile surfaces
  4. backend and AI services
- **D-07:** Each inventory row should record: path/group, current role, evidence tier, keep/remove/review status, blocking dependency, and verification command.

### Deletion Guardrails
- **D-08:** Exclude anything tied to tenant isolation, auth, deployment, compliance, external callbacks, or manual validation carryover from immediate deletion unless a replacement path is proven.
- **D-09:** Preserve ambiguous migration leftovers until later phases can prove that one path is unsupported without regressing the shipped platform.
- **D-10:** `AGENTS.md` is an unrelated local modification and must remain untouched during this phase.

### Claude's Discretion
- Exact scripts or local reports used to gather evidence
- Whether the phase emits a single master audit or per-section audit files, as long as the section ordering and evidence model stay intact

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Milestone Scope
- `.planning/PROJECT.md` — Current milestone goal and active cleanup constraints
- `.planning/REQUIREMENTS.md` — v3.1 cleanup requirements and traceability
- `.planning/ROADMAP.md` — Phase 37 boundary and ordering of later cleanup phases
- `.planning/milestones/v3.0-ROADMAP.md` — Shipped v3.0 scope used to judge supported paths
- `.planning/RETROSPECTIVE.md` — Closeout lessons about audit and archive drift

### Runtime and Task Entry Points
- `package.json` — Root workspace scripts and repeated operator entrypoints
- `scripts/run-web-command.mjs` — Current root web command routing logic
- `scripts/lib/load-web-env.mjs` — Current root web environment/path resolution for `apps/web`
- `apps/web/package.json` — Next.js app entrypoints still reachable from root wrappers
- `apps/web-vite/package.json` — Shipped TanStack Start app entrypoints and supported package-level commands

### Codebase Guidance
- `.planning/codebase/STRUCTURE.md` — Historical structure map, useful but not authoritative for current runtime truth
- `.planning/codebase/CONCERNS.md` — Existing tech-debt hotspots that may overlap with cleanup candidates

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `package.json` root scripts provide a direct inventory starting point for repeated workflows
- `scripts/run-web-command.mjs` and `scripts/lib/load-web-env.mjs` show that root `dev/build/start` still route through `apps/web`
- `apps/web-vite/package.json` provides the separate shipped command surface for the migrated web runtime

### Established Patterns
- The repo still carries both `apps/web` and `apps/web-vite`, so import reachability alone cannot decide what is dead
- Shared runtime foundations live in `packages/data-layer`, `packages/shared`, and `packages/ui`; these should be classified before app-level deletion begins
- Phase artifacts and milestone archives already contain the decisions needed to distinguish shipped scope from carryover scope

### Integration Points
- Root workspace scripts
- App package manifests
- Verification scripts under `scripts/`
- Deployment and milestone docs under `.planning/` and `docs/`

</code_context>

<specifics>
## Specific Ideas

- Cleanup proceeds section by section, not as a repo-wide delete sweep.
- Ambiguous web-path duplication is expected to be one of the first major audit topics because both `apps/web` and `apps/web-vite` exist and current root scripts still point at `apps/web`.

</specifics>

<deferred>
## Deferred Ideas

- Repo-wide feature or architecture redesign
- Direct deletion of ambiguous web/runtime paths before the inventory proves which path is supported

</deferred>

---

*Phase: 37-dead-code-inventory-safety-rails*
*Context gathered: 2026-03-30*
