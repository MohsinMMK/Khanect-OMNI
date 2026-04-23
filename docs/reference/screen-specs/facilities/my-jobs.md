# Facilities My Jobs

- Route: `/facilities`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.tsx` (route definition + loader)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` (page component — all composition inline)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route
- Navigation source: `facilitiesSidebarConfig` (facilities persona sidebar)
- No right drawer: facilities persona does not render the shared right drawer

## Purpose

Primary landing surface for facilities staff. Surfaces the worker's active job queue — housekeeping, maintenance, and security tasks — with priority-driven visual hierarchy, quick-action controls, and a filterable/sortable list that keeps the most urgent work visible without cognitive overhead.

The screen is intentionally high-signal and low-noise: overdue and urgent jobs dominate the top of the view; completed work fades to secondary weight. Every card action (Start / Mark Done) is reachable in one tap to support both desktop and tablet use.

---

## Page Composition

### Full Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│  My Jobs                                  [🔍 Search] [Sort ▾]       │
│  Manage your housekeeping, maintenance, and security tasks            │
├──────────────────────────────────────────────────────────────────────┤
│  [All]  [Pending]  [In Progress]  [Overdue]  [Completed]             │ ← filter strip
├──────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌─────────────┐ │
│  │ 📋 12  Total │ │ ⚠ 2  Overdue │ │ ⟳ 5  Active  │ │ ✓ 3  Done  │ │ ← stats row
│  └──────────────┘ └──────────────┘ └──────────────┘ └─────────────┘ │
├──────────────────────────────────────────────────────────────────────┤
│  ▸ URGENT & OVERDUE  (2)                                             │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │▌[🔧] Boiler Room Pressure Check         [Overdue] [Urgent]      │ │
│  │▌     Maintenance · Due: 2h ago                                  │ │
│  │▌                                        [Start Job] [Details →] │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ▸ IN PROGRESS  (5)                                                   │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │▌[🧹] Room 204 Deep Clean                [In Progress] [High]    │ │
│  │▌     Housekeeping · Due: Today 3:00 PM                          │ │
│  │▌     Started 1h ago                     [Mark Done] [Details →] │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ▸ PENDING  (3)                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │  [🔒] Security Patrol — Block C          [Pending] [Medium]     │ │
│  │        Security · Due: Today 6:00 PM                            │ │
│  │        Assigned 10:30 AM                 [Start Job] [Details→] │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ▸ COMPLETED  (3)  [collapsed by default]                            │
└──────────────────────────────────────────────────────────────────────┘
```

The `▌` symbol represents the 4px left-border priority accent stripe (see Priority Accent Stripe below).

---

## Stats Strip

Four metric tiles arranged in a `grid grid-cols-2 gap-3 sm:grid-cols-4` above the job list. Each tile is a `Card` with `CardContent`.

| Tile | Icon | Metric | Token treatment |
|------|------|--------|-----------------|
| **Total Jobs** | `ClipboardText` | All non-cancelled jobs | `text-foreground` |
| **Overdue** | `WarningCircle` | `status === 'overdue'` count | `text-destructive` — icon and count |
| **In Progress** | `CircleNotch` | `status === 'in_progress'` count | `text-primary` — icon and count |
| **Done Today** | `CheckCircle` | `status === 'completed'` count | `text-success` — icon and count |

Stats tiles use `bg-card border border-border rounded-xl p-4`. The count number uses `text-2xl font-semibold tabular-nums`. Label uses `text-xs text-muted-foreground mt-0.5`.

Critical: stats are derived client-side from the already-fetched job list — no extra network call.

---

## Filter & Sort Toolbar

Rendered as a `flex items-center gap-2 flex-wrap` row between the page header and the stats strip.

### Status Filter Tabs

A row of plain `<button>` pill elements (single-select) with these items:

| Value | Label | Count badge |
|-------|-------|-------------|
| `all` | All | total count |
| `pending` | Pending | pending count |
| `in_progress` | In Progress | in_progress count |
| `overdue` | Overdue | overdue count — `bg-destructive/10 text-destructive` tint |
| `completed` | Completed | completed count |

Active tab: `border-primary/30 bg-primary/10 text-primary`. Overdue tab tint persists even when inactive to signal urgency.

### Search Input

`Input` with `MagnifyingGlass` icon inline-start, placeholder `"Search jobs…"`. Filters job list client-side by `title` and `description`. `w-44` at rest, expands to `w-56` on focus via `transition-all duration-200`.

### Sort Dropdown

`DropdownMenu` triggered by a `Button variant="outline" size="sm"` labelled with `Faders` icon and current sort label.

Sort options inside a `DropdownMenuGroup`:
- Due Date (default)
- Priority
- Created Date
- Status

Active sort option shown with `text-primary font-medium`.

---

## Priority-Grouped Job List

Jobs are grouped into four `Collapsible` sections rendered in fixed order. Completed is collapsed by default; the rest are expanded.

| Section | Status filter | Section header accent |
|---------|--------------|----------------------|
| **Urgent & Overdue** | `priority === 'urgent'` OR `status === 'overdue'` | `text-destructive` section label |
| **In Progress** | `status === 'in_progress'` | `text-primary` section label |
| **Pending** | `status === 'pending'` (non-urgent) | `text-foreground` section label |
| **Completed** | `status === 'completed'` | `text-muted-foreground` section label — collapsed |

Each section header is `flex items-center gap-2 text-xs font-semibold uppercase tracking-wide py-2` with a `CaretRight` icon that rotates 90° when expanded (`transition-transform duration-200`), a section label, and a job count `Badge`.

When an active filter narrows the view (e.g., "In Progress" selected in the toolbar), section grouping is replaced with a flat filtered list — sections only apply in the `all` view.

---

## Job Card Anatomy

Each job renders as a `Card` with a 4px left-border priority accent stripe and a three-row content layout.

### Card Shell

```
rounded-xl border border-border bg-card
transition-all duration-200
hover:-translate-y-0.5 hover:shadow-md
cursor-pointer
```

Plus the priority accent (see below). Overdue cards also apply `motion-safe:animate-pulse` to the accent stripe only — `motion-reduce:animate-none`.

### Priority Accent Stripe

A `border-l-4` left border applied on the `Card` itself:

| Priority | Class | Visual |
|----------|-------|--------|
| `urgent` | `border-l-destructive` | destructive red |
| `high` | `border-l-warning` | warning amber |
| `medium` | `border-l-primary` | primary accent |
| `low` | `border-l-border` | neutral border |

Cards with `status === 'overdue'` override the priority stripe with `border-l-destructive` regardless of declared priority.

### Row 1 — Title Row

```
flex items-start gap-3 p-4 pb-2
```

**Left side:**
- `CategoryIcon` (size-4) in a `rounded-lg size-8 flex items-center justify-center` pill
- `h3` job title: `font-semibold text-sm leading-snug truncate`
- Optional `description` below: `text-xs text-muted-foreground line-clamp-2 mt-0.5`

**Right side:**
- `StatusBadge` — see token map below
- `PriorityBadge` — see token map below

### Row 2 — Meta Row

```
flex items-center gap-2 px-4 py-1.5 text-xs text-muted-foreground
```

- `Clock` icon (size-3) + due time string: `"Due in 2h"` / `"2h ago"` (overdue)
- Overdue due-time text: `text-destructive font-medium`

### Row 3 — Action Footer

```
flex items-center justify-between px-4 pb-4 pt-1
```

**Left:** Muted meta — `"Started 1h ago"` / `"Assigned 10:30 AM"` in `text-xs text-muted-foreground`

**Right:** Action buttons (context-sensitive):

| Status | Primary CTA | Secondary |
|--------|-------------|-----------|
| `pending` | `Button size="sm" variant="outline"` → "Start Job" | `Button variant="ghost" size="sm"` → "Details" |
| `in_progress` | `Button size="sm"` with success-toned classes → "Mark Done" | `Button variant="ghost" size="sm"` → "Details" |
| `overdue` | `Button size="sm" variant="destructive"` → "Start Now" | `Button variant="ghost" size="sm"` → "Details" |
| `completed` | — | `Button variant="ghost" size="sm"` → "Details" |

The "Mark Done" button uses `bg-success/10 text-success hover:bg-success/20 border border-success/20` via `cn()` — not a new variant, just composed inline.

Clicking anywhere on the card (except buttons) also opens the detail sheet.

---

## Category Icon Map

Derived client-side from job `title` keyword matching. Falls back to `ClipboardText`.

| Category | Title keywords (case-insensitive) | Icon | bg-pill token |
|----------|----------------------------------|------|--------------|
| Maintenance | boiler, pipe, electrical, repair, fix, broken, leak, hvac, plumbing, generator, filter, wiring, lift, elevator | `Wrench` | `bg-warning/10 text-warning` |
| Housekeeping | clean, mop, sweep, sanitize, linen, laundry, room, ward, bathroom, disinfect, polish, lobby | `Sparkle` | `bg-primary/10 text-primary` |
| Security | patrol, lock, access, badge, visitor, door, surveillance, fire, cctv, security | `Shield` | `bg-info/10 text-info` |
| General (default) | — | `ClipboardText` | `bg-muted text-muted-foreground` |

---

## Status & Priority Token Reference

### Status Badges

| Status | Display label | Badge classes |
|--------|---------------|---------------|
| `pending` | Pending | `variant="secondary"` |
| `in_progress` | In Progress | `bg-primary/10 text-primary border border-primary/20` |
| `completed` | Completed | `bg-success/10 text-success border border-success/20` |
| `overdue` | Overdue | `bg-destructive/10 text-destructive border border-destructive/20` |

### Priority Badges

| Priority | Display label | Badge classes |
|----------|---------------|---------------|
| `urgent` | Urgent | `bg-destructive/10 text-destructive border border-destructive/20` |
| `high` | High | `bg-warning/10 text-warning border border-warning/20` |
| `medium` | Medium | `bg-primary/10 text-primary border border-primary/20` |
| `low` | Low | `variant="secondary"` |

All badges use `Badge` from `@khanect/ui`. No raw palette classes.

---

## Job Detail Sheet

Opens when the user clicks anywhere on a job card body, or the explicit "Details" button.

```
Sheet — side="right"
SheetContent — className="w-[480px] flex flex-col gap-0 p-0 sm:max-w-[480px]"
```

### Sheet Header

```
SheetHeader — px-6 pt-6 pb-4 border-b border-border
  SheetTitle — text-sm font-semibold leading-snug
  SheetDescription — sr-only (accessibility)
```

Includes the `StatusBadge` and `PriorityBadge` inline next to the title, plus the category icon.

### Sheet Body

Scrollable `flex flex-col gap-5 px-6 py-5 overflow-y-auto flex-1`:

**Description block** — Full text in `p text-sm text-muted-foreground leading-relaxed`. Renders only if `job.description` is present.

**Separator**

**Metadata block** — `dl` with `dt`/`dd` pairs in `grid grid-cols-2 gap-y-4 text-sm`:

| Field | Source | Treatment |
|-------|--------|-----------|
| Category | derived | Category icon + label |
| Priority | `job.priority` | `PriorityBadge` |
| Due | `job.due_at` | Formatted; `text-destructive` if overdue |
| Assigned | `job.assigned_to` | `font-mono text-xs text-muted-foreground` (truncated) |
| Created | `job.created_at` | Formatted date-time, `text-muted-foreground` |
| Job ID | `job.id` | `font-mono text-xs text-muted-foreground` (truncated) |

**Separator**

**Status Timeline** — Three-step inline stepper showing `Assigned → In Progress → Done` with filled/hollow dots tied to current status. Uses `div` with `h-px w-16` separator between steps. Circles: `size-2.5 rounded-full bg-primary` (reached) vs `bg-border` (not reached).

### Sheet Footer

`flex items-center justify-between px-6 py-4 border-t border-border`:

| Status | Left button | Right button(s) |
|--------|-------------|-----------------|
| `pending` | — | `Button` → "Start Job" |
| `in_progress` | `Button variant="outline"` → "Reassign" | `Button` success-toned → "Mark Done" |
| `overdue` | `Button variant="outline"` → "Reassign" | `Button variant="destructive"` → "Start Now" |
| `completed` | — | `Button variant="outline"` → "Close" |

---

## Warning Banner

When `data.warning` is present (a backend advisory, e.g., "Jobs may be delayed due to system sync"), render a top-of-page `Alert` above the stats strip:

```tsx
<Alert>
  <WarningCircle className="size-4 text-warning" />
  <AlertDescription>{data.warning}</AlertDescription>
</Alert>
```

---

## Screen States

### Loading

`ContentSkeleton` (route-level `pendingComponent`) handles the full-page suspend boundary. Within the component, individual skeleton cards match job card dimensions:

```
Skeleton — rounded-xl h-24 w-full   (× 3 cards)
Skeleton — rounded-xl h-9 w-32      (stat tiles × 4)
```

### Empty — No Jobs Assigned

Renders when `data.jobs.length === 0` and no filter is active. Uses demo data (`DEMO_JOBS`) as fallback, so this empty state is rarely seen:

```
Card — CardContent centered, py-16
  ClipboardText — size-10 text-muted-foreground
  h3 — "No jobs assigned"
  p — "You're all caught up. New jobs will appear here when assigned."
```

### Empty — Filter No Match

Renders when the active filter or search yields zero results:

```
Card — CardContent centered, py-12
  Funnel — size-10 text-muted-foreground
  h3 — "No [filter label] jobs found"
  p — "Try a different filter or clear your search."
  Button variant="outline" — "Clear filters"
```

### Error / Suspense Boundary

If `facilitiesJobsQueryOptions` throws, the route-level error boundary catches it. The screen itself does not implement local error UI — rely on the shared error boundary.

---

## Motion & Accessibility

| Concern | Implementation |
|---------|----------------|
| Card hover lift | `transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md` |
| Overdue accent pulse | `motion-safe:animate-pulse` on the `border-l-4` stripe element only — `motion-reduce:animate-none` |
| Section caret rotation | `transition-transform duration-200` with `open && "rotate-90"` via `Collapsible` |
| Filter tab switch | No animation — instant update (list data is already in memory) |
| Sheet slide-in | Default 300ms ease-out (Base UI `Sheet` component) |
| Critical overdue info | Never gated behind animation; content visible at `0ms` even with pulse on accent |
| Focus rings | `focus-visible:ring-2 focus-visible:ring-ring` on all interactive elements via primitives |
| Touch targets | All action buttons minimum `h-7` — job cards themselves are large enough as tap targets |
| ARIA | `SheetTitle` always rendered; filter buttons have implicit `role="button"` |

---

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` | Route component — all page composition lives here |
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.tsx` | Route definition with `facilitiesJobsQueryOptions` loader |
| `@khanect/data-layer` — `facilitiesJobsQueryOptions` | TanStack Query options for job list |
| `@khanect/data-layer` — `FacilitiesJob`, `FacilitiesJobStatus`, `FacilitiesJobPriority` | Domain types from Valibot contracts |
| `@khanect/ui` — `Card`, `CardContent` | Job cards and stat tiles |
| `@khanect/ui` — `Badge` | Status and priority badges |
| `@khanect/ui` — `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter` | Job detail panel |
| `@khanect/ui` — `Alert`, `AlertDescription` | Warning banner |
| `@khanect/ui` — `Input` | Search input |
| `@khanect/ui` — `Button` | All CTAs |
| `@khanect/ui` — `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuGroup` | Sort dropdown |
| `@khanect/ui` — `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent` | Priority section groups |
| `@khanect/ui` — `Separator` | Visual dividers in meta row and sheet |
| `@/components/icons/phosphor` | `ClipboardText`, `WarningCircle`, `Warning`, `CheckCircle`, `CircleNotch`, `Wrench`, `Sparkle`, `Shield`, `Clock`, `MagnifyingGlass`, `Faders`, `Funnel`, `CaretRight`, `X` |

---

## Implementation Notes

### Inline Route Composition

All composition (stats, filter bar, grouped list, sheet) lives directly in the route's `FacilitiesJobsPage` component — no dedicated page-content component. This matches the existing pattern in `_authenticated._facilities.facilities.lazy.tsx`.

### Client-Side Derived State

Stats counts, category inference, section grouping, filter matching, and search are all derived client-side from the single `facilitiesJobsQueryOptions` response. No secondary queries.

### Action Handlers (Stub)

"Start Job" and "Mark Done" CTAs are currently visual stubs — no mutation query is wired. When the mutation layer is added, use optimistic updates to flip `status` immediately, then reconcile with the server response. The spec documents the intended target state; backend mutation endpoints are out of scope here.

### No Right Drawer

The facilities persona does not render the shared right drawer from `AppShell`. Do not add drawer triggers or right padding adjustments.

---

## Related Docs

- [`./alerts.md`](./alerts.md) — Facilities alerts screen
- [`./history.md`](./history.md) — Completed and cancelled job history
- [`./schedule.md`](./schedule.md) — Facilities schedule view
- [`./location-map.md`](./location-map.md) — Floor-plan location screen (placeholder)
- [`../../08-design-system-quick-reference.md`](../../08-design-system-quick-reference.md) — Token and spacing reference
- [`../../10-shadcn-compliance.md`](../../10-shadcn-compliance.md) — shadcn composition rules
- [`../../motion/README.md`](../../motion/README.md) — Motion and animation guidance
- [`../../color-and-theme/README.md`](../../color-and-theme/README.md) — Semantic color token map
