# Phase 30: Data Tables + Virtualization - Context

**Gathered:** 2026-03-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver table-heavy experiences in the web-vite app using TanStack Table patterns, with virtualization or equivalent windowing for dense datasets and accessible narrow-screen fallbacks.

**In Scope:**
- Screen-specific TanStack Table composition for table-heavy routes
- Server-side sorting, filtering, and pagination for all tables
- Row and column virtualization for dense screens
- Compact expandable card rows on narrow screens
- Sorting, filtering, selection, and bulk actions
- Accessible table semantics, labels, and keyboard affordances

**Out of Scope:**
- New non-table product areas
- Mobile app table redesigns
- One-size-fits-all global virtualization thresholds
- Backend data model changes unrelated to table delivery
</domain>

<decisions>
## Implementation Decisions

### D-01: Screen-Specific Table Ownership
**Decision:** Each table-heavy screen owns its own TanStack Table composition instead of standardizing on one shared wrapper.

**Rationale:** The user explicitly chose screen-specific tables. That keeps route-level behavior flexible while still allowing shared primitives underneath.

### D-02: Density-Based Virtualization Trigger
**Decision:** Use screen-specific virtualization triggers based on row count, column count, and content complexity rather than a fixed global threshold.

**Rationale:** The user said the trigger depends on the logic and the number of rows and columns required.

### D-03: Dense Screens Virtualize Rows and Columns
**Decision:** When a screen is dense enough to virtualize, apply both row virtualization and column virtualization.

**Rationale:** The user explicitly chose the combined model for dense screens.

### D-04: Narrow Screens Use Expandable Cards
**Decision:** On narrow screens, tables collapse into compact summary cards with tap-to-expand details.

**Motion:** Use smooth, subtle expand/collapse transitions so the cards feel polished without becoming noisy.

**Rationale:** The user wanted the most modern, unique, high-quality mobile behavior.

### D-05: Desktop Uses Editorial Hybrid Tables
**Decision:** Desktop presentation should use an editorial hybrid treatment: sticky header, soft framing, and subtle row hover lift.

**Rationale:** The user selected the more modern premium option over a dense operator grid.

### D-06: Table Interactions Are Rich
**Decision:** Tables support sorting, filtering, selection, and bulk actions.

**Filtering:** Use both global search and per-column filters.

**Rationale:** The user explicitly chose the richest interaction model.

### D-07: Selection Persists Until Manually Cleared
**Decision:** Selected rows remain selected across sorting and filtering changes until the user manually clears them.

**Rationale:** The user rejected automatic clearing when the visible result set changes.

### D-08: Pagination and Infinite Scroll Are Both Allowed
**Decision:** Use pagination and infinite scroll as screen-specific choices.

**Rationale:** The user wanted both available depending on the screen.

### D-09: Server-Side Control for All Tables
**Decision:** Sorting, filtering, and pagination are server-side for all table screens.

**Rationale:** The user locked this globally.

### D-10: Accessibility and Semantics Must Stay Intact
**Decision:** Preserve semantic table markup, visible labels, proper `scope` usage, and keyboard affordances even when using virtualization or card fallbacks.

**Rationale:** The accessibility docs already define accessible table expectations, and this phase must not regress them.

### Claude's Discretion
- Exact per-screen density thresholds for triggering virtualization
- Which screens use pagination versus infinite scroll
- Exact motion timing and easing values
- Exact desktop spacing details, so long as the editorial hybrid pattern stays intact
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` - TABLE-01 requires virtualization support for large hospital datasets.

### Accessibility and UI Primitives
- `docs/reference/accessibility/screen-readers.md` - semantic data table example with `aria-label`, `scope`, and accessibility expectations.
- `docs/reference/10-shadcn-compliance.md` - shared primitive composition, semantic token usage, and layout rules for repo UI.
- `docs/reference/components/README.md` - table, card, badge, and composition inventory for shared primitives.
- `docs/reference/typography/README.md` - numeric data display, table readability, and `tabular-nums` guidance.

### Screen Specs
- `docs/reference/screen-specs/admin/patients.md` - admin patient list is a table-heavy screen.
- `docs/reference/screen-specs/admin/staff.md` - admin staff route is the main employee table, filter, and creation surface.
- `docs/reference/screen-specs/platform/overview.md` - platform overview includes the hospitals table.
- `docs/reference/screen-specs/platform/hospitals.md` - dedicated hospitals management route and hospital table.
- `docs/reference/screen-specs/platform/users.md` - cross-tenant user listing with search and pagination.
- `docs/reference/screen-specs/provider/patients.md` - provider patient routes reuse table-heavy patient screens.
- `docs/reference/screen-specs/facilities/history.md` - route-local history table pattern and mock-data-backed current state.
- `docs/reference/screen-specs/fulfillment/inventory.md` - inventory route has placeholder table work queued for this phase.

### Existing Code Patterns
- `apps/web/src/components/ui/table.tsx` - shared shadcn-style table primitive and horizontal scroll wrapper.
- `apps/web/src/features/platform-admin/components/HospitalTable.tsx` - shared table primitives used with row-level actions.
- `apps/web/src/features/platform-admin/components/UserTable.tsx` - shared table primitives with local state and action buttons.
- `apps/web/src/features/billing/components/InvoiceTable.tsx` - card-framed table with filter pills and inline actions.
- `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx` - raw route-local HTML table in web-vite.
- `apps/web-vite/app/routes/_authenticated._provider.provider.patients.lazy.tsx` - second raw route-local patient table in web-vite.

No external specs beyond the items above.
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `apps/web/src/components/ui/table.tsx` provides the base table primitives, row/cell composition, and horizontal scroll wrapper.
- `apps/web/src/components/ui/card.tsx`, `badge.tsx`, and `button.tsx` are already available for desktop shells and narrow-screen card fallbacks.
- `cn()` from `apps/web/src/lib/utils.ts` is the existing conditional class helper.
- `useSuspenseQuery` and query-options patterns in `apps/web-vite` and `packages/data-layer` already support server-driven table data.

### Established Patterns
- Web-vite route pages currently render plain HTML tables with route-local wrappers, so the phase can evolve those screens incrementally.
- Platform-admin feature tables already use shared table primitives for row actions and empty states.
- The billing invoice table shows a card-framed data display with filter pills and inline action buttons.
- Accessibility docs already expect semantic table headers, labels, and scope attributes.
- Typography docs already prefer tabular numbers for aligned metrics and IDs.

### Integration Points
- `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx`
- `apps/web-vite/app/routes/_platform.platform.hospitals.lazy.tsx`
- `apps/web-vite/app/routes/_platform.platform.users.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._provider.provider.patients.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx`
- `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.lazy.tsx`
- `apps/web/src/features/platform-admin/components/HospitalTable.tsx`
- `apps/web/src/features/platform-admin/components/UserTable.tsx`
- `apps/web/src/features/billing/components/InvoiceTable.tsx`

</code_context>

<specifics>
## Specific Ideas

- The user wants screen-specific tables, not a single reusable TanStack Table wrapper.
- Dense screens should use both row and column virtualization.
- Narrow screens should use compact summary cards with tap-to-expand details and subtle motion.
- Desktop should feel modern and premium: editorial hybrid framing, sticky header, and soft row hover lift.
- Sorting, filtering, and pagination are server-side for all tables.
- Selection should survive sorting and filtering until manually cleared.
- Both pagination and infinite scroll are allowed, depending on the screen.
</specifics>

<deferred>
## Deferred Ideas

None - discussion stayed within phase scope.

</deferred>

---

*Phase: 30-data-tables-virtualization*
*Context gathered: 2026-03-27*
*Based on: TABLE-01 requirement, accessibility docs, shared table primitives, and current web-vite table screens*
