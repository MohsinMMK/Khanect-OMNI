# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v3.0 — TanStack Start Migration + Mobile v2

**Shipped:** 2026-03-30
**Phases:** 13 | **Plans:** 53 | **Sessions:** multiple

### What Was Built
- Rebased the migrated web surface on TanStack Start + Vite+ and shipped the new routing/runtime foundation
- Landed `@khanect/data-layer` and `@khanect/shared` as the cross-surface foundations for web and mobile
- Shipped migrated web features for routing, authorization, AI, real-time, forms, tables, observability, and production deployment
- Unified patient and staff mobile apps around shared navigation and shared mobile UI primitives

### What Worked
- Phase-scoped summaries and verification artifacts made late milestone auditing recoverable
- Shared runtime contracts let web and mobile work converge without duplicating every integration pattern
- Keeping production deployment, mobile navigation, and mobile UI as separate late phases reduced cross-surface merge risk

### What Was Inefficient
- Roadmap, requirements, and milestone history drifted after late scope changes and had to be reconciled manually at closeout
- Some workspace verification depended on package-local commands because aggregate Nx targets were not uniformly wired

### Patterns Established
- Requirement completion should be recorded in phase summary frontmatter so milestone audits can extract coverage mechanically
- Package-local verification is a valid fallback when workspace-level target wrappers drift from the real execution paths
- Shared mobile tokens and primitives belong in `@khanect/shared`, not app-local duplicate layers

### Key Lessons
1. Milestone completion needs its own explicit cleanup pass; otherwise archive, roadmap, and requirement drift accumulate even when code is done.
2. Shared contracts and shared UI primitives reduce refactor risk because cleanup can target one source of truth instead of multiple partial copies.

### Cost Observations
- Model mix: not tracked consistently across sessions
- Sessions: multiple
- Notable: normalizing evidence files before the final audit was cheaper than reopening completed implementation phases

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v3.0 | multiple | 13 | Milestone-scoped audit, archive, and verification evidence became mandatory instead of optional closeout polish |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v3.0 | Multi-surface suites shipped | Evidence-based, not normalized to one percentage | Not tracked consistently |

### Top Lessons (Verified Across Milestones)

1. Shared contracts and shared primitives lower the cost of multi-surface change.
2. Archive and audit drift should be fixed immediately instead of being deferred to the next milestone.
