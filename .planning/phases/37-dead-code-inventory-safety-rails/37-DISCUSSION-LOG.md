# Phase 37: Dead Code Inventory & Safety Rails - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-30
**Phase:** 37-dead-code-inventory-safety-rails
**Areas discussed:** Evidence standard, supported path classification, inventory shape, deletion guardrails

---

## Evidence Standard

| Option | Description | Selected |
|--------|-------------|----------|
| Import-only | Treat unimported code as dead immediately | |
| Three-tier evidence model | Separate runtime-backed, build-backed, and candidate-only evidence before deletion | ✓ |
| Manual-only | Leave classification entirely to human review notes | |

**User's choice:** Three-tier evidence model (auto-selected to preserve strict cleanup safety)
**Notes:** Later cleanup phases should delete only after evidence exceeds simple import reachability.

---

## Supported Path Classification

| Option | Description | Selected |
|--------|-------------|----------|
| Treat milestone history as absolute truth | Use shipped milestone docs only, ignore current scripts | |
| Treat current scripts as absolute truth | Use current runtime wiring only, ignore shipped milestone docs | |
| Preserve conflicts as ambiguous until proven | Use milestone history as first source of truth, but keep conflicting paths until supported path is proven | ✓ |

**User's choice:** Preserve conflicts as ambiguous until proven
**Notes:** This is especially important for `apps/web` versus `apps/web-vite` and for any root scripts that still route through legacy paths.

---

## Inventory Shape

| Option | Description | Selected |
|--------|-------------|----------|
| Flat candidate list | One list for the whole repo | |
| Per-section table | Group by section with evidence, status, blockers, and verification | ✓ |
| Per-file notes only | Ad hoc notes with no consistent structure | |

**User's choice:** Per-section table
**Notes:** Section order is shared/tooling, web, mobile, backend/AI to match the milestone roadmap.

---

## Deletion Guardrails

| Option | Description | Selected |
|--------|-------------|----------|
| Aggressive cleanup | Delete anything not obviously imported or tested | |
| Protected-surface exclusion | Exclude auth, tenant isolation, deploy, compliance, carryover, and manual-validation paths from immediate deletion | ✓ |
| No exclusions | Review every path with the same deletion rules | |

**User's choice:** Protected-surface exclusion
**Notes:** The phase is inventory-first. Protected or ambiguous surfaces should be classified, not deleted.

---

## Claude's Discretion

- Exact evidence-gathering commands
- Whether the audit is captured as one file or a small set of phase documents

## Deferred Ideas

- Repo-wide redesign work
- Immediate deletion of ambiguous migration leftovers before audit evidence exists
