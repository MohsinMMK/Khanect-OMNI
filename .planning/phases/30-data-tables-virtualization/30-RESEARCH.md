# Phase 30: Data Tables + Virtualization - Research

**Researched:** 2026-03-27
**Status:** Complete

## 1. Current State Analysis

### Table-heavy web-vite routes

The web-vite app still has several raw or semi-structured table surfaces:

- `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx` - raw HTML table
- `apps/web-vite/app/routes/_authenticated._provider.provider.patients.lazy.tsx` - raw HTML table
- `apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx` - raw HTML table
- `apps/web-vite/app/routes/_authenticated._admin.schedule.lazy.tsx` - raw HTML table
- `apps/web-vite/app/routes/_platform.platform.hospitals.lazy.tsx` - responsive card grid, table-like management surface
- `apps/web-vite/app/routes/_platform.platform.hospitals.$id.lazy.tsx` - hospital detail with a users list
- `apps/web-vite/app/routes/_platform.platform.users.lazy.tsx` - list view with local search and cards
- `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx` - searchable table
- `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.tsx` and `.lazy.tsx` - route loader plus route-local page

The current implementation style is inconsistent across these screens. Some use raw `<table>` markup, some use card grids, and some still have placeholder or route-local list rendering.

### Shared UI package surface

`packages/ui` currently exports `cn` only. `apps/web-vite` already imports `cn` from `@khanect/ui/lib/utils`, so the package is already part of the web-vite component surface, but it does not yet provide table primitives.

### Data-layer state support

The shared data-layer already has list inputs for several domains, but they are still minimal in most cases:

- `patients` and `staff` accept only `limit` and `offset`
- `schedule` has `from`, `to`, `providerId`, `patientId`, `status`, `limit`, and `offset`
- `facilities` already has list inputs for status, priority, resolved state, and pagination
- `fulfillment` and `platform` are still handled locally in web-vite server functions

That means Phase 30 needs both UI changes and input-shape changes for server-side sorting, filtering, and pagination.

## 2. Technical Findings

### Shared primitive, not shared wrapper

The user explicitly chose screen-specific tables. The best fit is a shared primitive table component, not a universal `DataTable` abstraction that hides route-level behavior.

### Server-side table state

Because sorting, filtering, and pagination are server-side for all tables, the plan needs typed query-state inputs that can be passed through query options and server functions.

### Responsive behavior

The chosen mobile fallback is summary-first expandable cards with subtle motion. Desktop should remain table-first, but the visual treatment should be editorial and premium rather than dense and utilitarian.

## 3. Validation Architecture

The most reliable checks for this phase are:

- route-source tests that fail if raw table markup remains in the target screens
- data-layer tests that validate query-state parsing and query-key stability
- typecheck and lint on the touched packages
- manual browser verification for the expandable-card fallback and the desktop editorial table treatment

These checks can be run incrementally after each wave and again as a full suite before completion.
