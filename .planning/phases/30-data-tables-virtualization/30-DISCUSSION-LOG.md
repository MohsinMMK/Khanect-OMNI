# Phase 30: Data Tables + Virtualization - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-03-27
**Phase:** 30-data-tables-virtualization
**Areas discussed:** table architecture, virtualization threshold, dense-screen virtualization, narrow-screen fallback, desktop presentation, interaction model, filtering scope, selection persistence, pagination model, server-side data operations

---

## Table Architecture

| Option | Description | Selected |
|--------|-------------|----------|
| Shared TanStack Table wrapper | One reusable abstraction for all table-heavy screens. | |
| Screen-specific tables | Each screen composes its own table using shared primitives as needed. | ✓ |

**User's choice:** Screen-specific tables
**Notes:** The user wanted the phase to stay route-specific instead of forcing a universal wrapper.

---

## Virtualization Threshold

| Option | Description | Selected |
|--------|-------------|----------|
| Fixed global row threshold | One universal row count triggers virtualization everywhere. | |
| Screen-specific density threshold | Decide per screen based on row count, column count, and content complexity. | ✓ |

**User's choice:** Screen-specific density threshold
**Notes:** The user said it depends on the logic and the number of rows and columns required.

---

## Dense-Screen Virtualization

| Option | Description | Selected |
|--------|-------------|----------|
| Row virtualization only | Window rows, keep all columns visible. | |
| Row + column virtualization | Window both axes for dense screens. | ✓ |

**User's choice:** Row + column virtualization
**Notes:** Chosen for dense screens that need both axes windowed.

---

## Narrow-Screen Fallback

| Option | Description | Selected |
|--------|-------------|----------|
| Horizontal scroll | Keep the table intact and let the user pan sideways. | |
| Stacked card rows | Collapse rows into compact summary cards with expandable details. | ✓ |
| Condensed detail list | Switch to a compact list-style view. | |

**User's choice:** Stacked card rows
**Notes:** The user asked for the most modern and unique UX. The chosen behavior is compact summary plus tap-to-expand details with smooth motion.

---

## Desktop Presentation

| Option | Description | Selected |
|--------|-------------|----------|
| Traditional grid | Clean grid with sticky header and straightforward spacing. | |
| Editorial hybrid | Soft card framing, sticky header, and subtle row hover lift. | ✓ |
| Dense operator view | Maximize rows per viewport with minimal visual treatment. | |

**User's choice:** Editorial hybrid
**Notes:** The user wanted the best modern option with a premium feel.

---

## Interaction Model

| Option | Description | Selected |
|--------|-------------|----------|
| Sorting only | Basic table ordering with no advanced controls. | |
| Sorting + filtering | Add filtering to sort-aware tables. | |
| Sorting + filtering + selection + bulk actions | Full interaction set. | ✓ |

**User's choice:** Sorting + filtering + selection + bulk actions
**Notes:** The user explicitly chose the richest interaction model.

---

## Filtering Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Global search only | Single free-text search across the whole table. | |
| Per-column filters only | Column-specific filters without global search. | |
| Global search + per-column filters | Both together. | ✓ |

**User's choice:** Global search + per-column filters
**Notes:** The user wanted both filtering modes.

---

## Selection Persistence

| Option | Description | Selected |
|--------|-------------|----------|
| Clear on result changes | Any sort or filter change clears selection. | |
| Persist until manually cleared | Selection survives sorting and filtering until the user clears it. | ✓ |

**User's choice:** Persist until manually cleared
**Notes:** The user explicitly rejected automatic clearing when the visible result set changes.

---

## Pagination Model

| Option | Description | Selected |
|--------|-------------|----------|
| Pagination only | All screens paginate. | |
| Infinite scroll only | All screens stream more rows on demand. | |
| Both, depending on the screen | Pick the right pattern per route. | ✓ |
| Neither | Rely only on virtualization and server-side slicing. | |

**User's choice:** Both, depending on the screen
**Notes:** The user wanted both patterns available per screen.

---

## Server-Side Data Operations

| Option | Description | Selected |
|--------|-------------|----------|
| Server-side for all tables | Sorting, filtering, and pagination always happen on the server. | ✓ |
| Server-side only for large datasets | Small tables stay client-side. | |
| Screen-specific | Decide per screen. | |

**User's choice:** Server-side for all tables
**Notes:** The user locked this globally.

---

## Claude's Discretion

- Exact row/column density thresholds per screen
- Which individual screens should use pagination versus infinite scroll
- Exact animation timing and easing
- Exact spacing values for the editorial hybrid desktop treatment

## Deferred Ideas

None - discussion stayed within phase scope.
