# Facilities My Jobs

- Route: `/facilities`
- Route group: `_authenticated._facilities`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx`
- Primary screen entries:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` (inline route composition)
- Layout shell: `UniversalLayout persona="facilities"`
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
│  │▌     Maintenance · Ward 3B · Due: 2h ago                        │ │
│  │▌                                        [Start Job] [Details →] │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ▸ IN PROGRESS  (5)                                                   │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │▌[🧹] Room 204 Deep Clean                [In Progress] [High]    │ │
│  │▌     Housekeeping · OPD Block · Due: Today 3:00 PM              │ │
│  │▌     Started 1h ago                     [Mark Done] [Details →] │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ▸ PENDING  (3)                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │  [🔒] Security Patrol — Block C          [Pending] [Medium]     │ │
│  │        Security · Main Block · Due: Today 6:00 PM               │ │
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

A `ToggleGroup` (single-select) with these items:

| Value | Label | Count badge |
|-------|-------|-------------|
| `all` | All | total count |
| `pending` | Pending | pending count |
| `in_progress` | In Progress | in_progress count |
| `overdue` | Overdue | overdue count — `bg-destructive/10 text-destructive` tint |
| `completed` | Completed | completed count |

Active tab: `bg-primary/10 text-primary border-primary/20`. Overdue tab tint persists even when inactive to signal urgency.

### Search Input

`Input` with `MagnifyingGlass` icon inline-start, placeholder `"Search jobs…"`. Filters job list client-side by `title` and `description`. `w-48` at rest, expands to `w-64` on focus via `transition-all duration-200`.

### Sort Dropdown

`DropdownMenu` triggered by a `Button variant="outline" size="sm"` labelled `Sort` with `ArrowsDownUp` icon inline-start.

Sort options inside a `DropdownMenuGroup`:
- Due Date (default)
- Priority
- Created Date
- Status

Active sort option shown with a `Check` icon inline-end.

---

## Priority-Grouped Job List

Jobs are grouped into four `Collapsible` sections rendered in fixed order. Completed is collapsed by default; the rest are expanded.

| Section | Status filter | Section header accent |
|---------|--------------|----------------------|
| **Urgent & Overdue** | `priority === 'urgent'` OR `status === 'overdue'` | `text-destructive` section label |
| **In Progress** | `status === 'in_progress'` | `text-primary` section label |
| **Pending** | `status === 'pending'` (non-urgent) | `text-foreground` section label |
| **Completed** | `status === 'completed'` | `text-muted-foreground` section label — collapsed |

Each section header is `flex items-center gap-2 text-sm font-medium py-2` with a `CaretRight` icon that rotates 90° when expanded (`transition-transform duration-200`), a section label, and a job count `Badge`.

When an active filter narrows the view (e.g., "In Progress" selected in the toolbar), section grouping is replaced with a flat filtered list — sections only apply in the `all` view.

---

## Job Card Anatomy

Each job renders as a `Card` with a 4px left-border priority accent stripe and a three-row content layout.

### Card Shell

```
rounded-xl border border-border bg-card
transition-all duration-200
hover:-translate-y-0.5 hover:shadow-elevated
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
flex items-start justify-between gap-3 p-4 pb-0
```

**Left side:**
- `CategoryIcon` (size-5) in a `rounded-lg size-8 flex items-center justify-center bg-muted` pill
- `h3` job title: `font-semibold text-sm leading-snug line-clamp-1`
- Optional `description` below: `text-xs text-muted-foreground line-clamp-2 mt-0.5`

**Right side:**
- `StatusBadge` — see token map below
- `PriorityBadge` — see token map below

### Row 2 — Meta Row

```
flex items-center gap-3 px-4 py-2 text-xs text-muted-foreground
```

- `MapPin` icon (size-3) + location string (parsed from description or a future `location` field; falls back to blank if absent)
- `Separator orientation="vertical" className="h-3"` (when location is present)
- `Clock` icon (size-3) + due time string: `"Due: Today 3:00 PM"` / `"Due in 2h"` / `"Due: 2h ago"` (overdue)
- Overdue due-time text: `text-destructive font-medium`

### Row 3 — Action Footer

```
flex items-center justify-between px-4 pb-4
```

**Left:** Muted meta — `"Started 1h ago"` / `"Assigned 10:30 AM"` in `text-xs text-muted-foreground`

**Right:** Action buttons (context-sensitive):

| Status | Primary CTA | Secondary |
|--------|-------------|-----------|
| `pending` | `Button size="sm"` → "Start Job" | `Button variant="ghost" size="sm"` → "Details" |
| `in_progress` | `Button size="sm"` variant success-toned → "Mark Done" | `Button variant="ghost" size="sm"` → "Details" |
| `overdue` | `Button size="sm" variant="destructive"` → "Start Now" | `Button variant="ghost" size="sm"` → "Details" |
| `completed` | — | `Button variant="ghost" size="sm"` → "Details" |

The "Mark Done" button uses `bg-success/10 text-success hover:bg-success/20 border border-success/20` via `cn()` — not a new variant, just composed inline.

Clicking anywhere on the card (except buttons) also opens the detail sheet.

---

## Category Icon Map

Derived client-side from job `title` keyword matching. Falls back to `ClipboardText`.

| Category | Title keywords (case-insensitive) | Icon | bg-pill token |
|----------|----------------------------------|------|--------------|
| Maintenance | boiler, pipe, electrical, repair, fix, broken, leak, hvac, plumbing, generator | `Wrench` | `bg-warning/10` |
| Housekeeping | clean, mop, sweep, sanitize, linen, laundry, room, ward, bathroom, disinfect | `Broom` | `bg-primary/10` |
| Security | patrol, lock, access, badge, visitor, door, surveillance, fire | `ShieldChevron` | `bg-info/10` |
| General (default) | — | `ClipboardText` | `bg-muted` |

---

## Status & Priority Token Reference

### Status Badges

| Status | Display label | Badge classes |
|--------|---------------|---------------|
| `pending` | Pending | `bg-secondary text-secondary-foreground` |
| `in_progress` | In Progress | `bg-primary/10 text-primary border border-primary/20` |
| `completed` | Completed | `bg-success/10 text-success border border-success/20` |
| `overdue` | Overdue | `bg-destructive/10 text-destructive border border-destructive/20` |

### Priority Badges

| Priority | Display label | Badge classes |
|----------|---------------|---------------|
| `urgent` | Urgent | `bg-destructive/10 text-destructive border border-destructive/20` |
| `high` | High | `bg-warning/10 text-warning border border-warning/20` |
| `medium` | Medium | `bg-primary/10 text-primary border border-primary/20` |
| `low` | Low | `bg-secondary text-secondary-foreground` |

All badges use `Badge` from `@khanect/ui`. No raw palette classes.

---

## Job Detail Sheet

Opens when the user clicks anywhere on a job card body, or the explicit "Details" button.

```
Sheet — side="right"
SheetContent — className="w-[480px] flex flex-col gap-0 p-0"
```

### Sheet Header

```
SheetHeader — px-6 pt-6 pb-4 border-b border-border
  SheetTitle — text-base font-semibold
  SheetDescription — sr-only (accessibility) or muted subtitle with category
```

Includes the `StatusBadge` and `PriorityBadge` inline next to the title.

### Sheet Body

Scrollable `flex flex-col gap-6 px-6 py-6 overflow-y-auto flex-1`:

**Metadata block** — `dl` with `dt`/`dd` pairs in `grid grid-cols-2 gap-y-3 text-sm`:

| Field | Source | Treatment |
|-------|--------|-----------|
| Job ID | `job.id` | `font-mono text-xs text-muted-foreground` (truncated) |
| Status | `job.status` | `StatusBadge` |
| Priority | `job.priority` | `PriorityBadge` |
| Created | `job.created_at` | Formatted date-time, `text-muted-foreground` |
| Due | `job.due_at` | Formatted; `text-destructive` if overdue |
| Category | derived | Category icon + label |

**Description** — Full text in `p text-sm text-muted-foreground leading-relaxed`. Renders only if `job.description` is present.

**Separator**

**Status Timeline** — Three-step inline stepper showing `Assigned → Started → Done` with filled/hollow dots tied to current status. Uses `div` with `Separator` between steps. Circles: `size-2.5 rounded-full bg-primary` (reached) vs `bg-border` (not reached).

### Sheet Footer

`flex items-center justify-between px-6 py-4 border-t border-border`:

| Status | Left button | Right button |
|--------|-------------|--------------|
| `pending` | — | `Button` → "Start Job" |
| `in_progress` | `Button variant="outline"` → "Reassign" | `Button` success-toned → "Mark Done" |
| `overdue` | `Button variant="outline"` → "Reassign" | `Button variant="destructive"` → "Start Now" |
| `completed` | — | `Button variant="outline"` → "Close" |

---

## Warning Banner

When `data.warning` is present (a backend advisory, e.g., "Jobs may be delayed due to system sync"), render a top-of-page `Alert` above the stats strip:

```tsx
<Alert>
  <WarningCircle className="text-warning" />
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

Renders when `data.jobs.length === 0` and no filter is active:

```
Card — CardContent centered, py-16
  ClipboardText — size-12 text-muted-foreground
  h3 — "No jobs assigned"
  p — "You're all caught up. New jobs will appear here when assigned."
```

### Empty — Filter No Match

Renders when the active filter or search yields zero results:

```
Card — CardContent centered, py-12
  FunnelX — size-10 text-muted-foreground
  h3 — "No [filter label] jobs"
  p — "Try a different filter or clear your search."
  Button variant="outline" — "Clear filters"
```

### Error / Suspense Boundary

If `facilitiesJobsQueryOptions` throws, the route-level error boundary catches it. The screen itself does not implement local error UI — rely on the shared error boundary.

---

## Motion & Accessibility

| Concern | Implementation |
|---------|----------------|
| Card hover lift | `transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated` |
| Overdue accent pulse | `motion-safe:animate-pulse` on the `border-l-4` stripe element only — `motion-reduce:animate-none` |
| Section caret rotation | `transition-transform duration-200 data-[state=open]:rotate-90` via `Collapsible` |
| Filter tab switch | No animation — instant update (list data is already in memory) |
| Sheet slide-in | Default 300ms ease-out (Base UI `Sheet` component) |
| Critical overdue info | Never gated behind animation; content visible at `0ms` even with pulse on accent |
| Focus rings | `focus-visible:ring-2 focus-visible:ring-ring` on all interactive elements via primitives |
| Touch targets | All action buttons minimum `h-9` (≥ 36px) — job cards themselves are large enough as tap targets |
| ARIA | `SheetTitle` always rendered; `ToggleGroup` role="group" with `aria-label="Filter jobs by status"` |

---

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` | Route component — all page composition lives here |
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.tsx` | Route definition with `facilitiesJobsQueryOptions` loader |
| `@khanect/data-layer` — `facilitiesJobsQueryOptions` | TanStack Query options for job list |
| `@khanect/data-layer` — `FacilitiesJob`, `FacilitiesJobStatus`, `FacilitiesJobPriority` | Domain types from Valibot contracts |
| `@khanect/ui` — `Card`, `CardContent`, `CardHeader`, `CardTitle`, `CardFooter` | Job cards and stat tiles |
| `@khanect/ui` — `Badge` | Status and priority badges |
| `@khanect/ui` — `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter` | Job detail panel |
| `@khanect/ui` — `Alert`, `AlertDescription` | Warning banner |
| `@khanect/ui` — `Skeleton` | Loading placeholders |
| `@khanect/ui` — `Input` | Search input |
| `@khanect/ui` — `Button` | All CTAs |
| `@khanect/ui` — `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuGroup` | Sort dropdown |
| `@khanect/ui` — `ToggleGroup`, `ToggleGroupItem` | Status filter strip |
| `@khanect/ui` — `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent` | Priority section groups |
| `@khanect/ui` — `Separator` | Visual dividers in meta row and sheet |
| `@khanect/ui` — `Tooltip`, `TooltipTrigger`, `TooltipContent` | Due-time tooltip on truncated timestamps |
| `@/components/icons/phosphor` | `ClipboardText`, `WarningCircle`, `Warning`, `CheckCircle`, `CircleNotch`, `Wrench`, `Broom`, `ShieldChevron`, `MapPin`, `Clock`, `MagnifyingGlass`, `ArrowsDownUp`, `FunnelX`, `CaretRight` |

---

## Implementation Notes

### Inline Route Composition

All composition (stats, filter bar, grouped list, sheet) lives directly in the route's `FacilitiesJobsPage` component — no dedicated page-content component. This matches the existing pattern in `facilities.lazy.tsx`.

### Client-Side Derived State

Stats counts, category inference, section grouping, filter matching, and search are all derived client-side from the single `facilitiesJobsQueryOptions` response. No secondary queries.

### Action Handlers (Stub)

"Start Job" and "Mark Done" CTAs are currently visual stubs — no mutation query is wired. When the mutation layer is added, use optimistic updates to flip `status` immediately, then reconcile with the server response. The spec documents the intended target state; backend mutation endpoints are out of scope here.

### No Right Drawer

The facilities persona does not render the shared right drawer from `UniversalLayout`. Do not add drawer triggers or `pr-16` right padding adjustments.

### Sheet Positioning

The detail sheet should match the admin dashboard pattern for proper spacing:

```tsx
className="data-[side=right]:top-4 data-[side=right]:bottom-4 data-[side=right]:right-2 data-[side=right]:h-auto w-[480px]"
```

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
- [`../admin/dashboard.md`](../admin/dashboard.md) — Sheet positioning patterns
