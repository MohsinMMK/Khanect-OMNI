# Facilities Screen Specs

> Route group: _authenticated/_facilities | Shell: FacilitiesSidebar | Config: facilitiesSidebarConfig | Sidebar: [`../left-sidebar.md`](../left-sidebar.md)


---

## Source: alerts.md

# Facilities Alerts

- Route: `/facilities/alerts`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route

## Purpose

Facilities route for active alert and broadcast display. Shows unresolved and resolved facility alerts with severity-based styling.

## Page Composition

All composition lives inline in the lazy route file. There is **no** `PriorityAlert` component â€” alert cards are rendered directly in the page.

### Header

```
h1 â€” "Alerts"
p â€” "Priority notifications and warnings for facilities staff"
```

### Warning Banner

`Alert` with `WarningCircle` icon shown when `data.warning` is non-empty.

### Active Alerts Section

Rendered when `unresolvedAlerts.length > 0`:

```
h2 â€” "Active Alerts (N)" with Warning icon in text-destructive
```

Each unresolved alert is a `Card` with severity-based border/background:

| Severity | Card classes | Icon | Badge |
|----------|-------------|------|-------|
| `critical` | `border-destructive/20 bg-destructive/5` | `Warning` (destructive, fill) | `variant="destructive"` |
| `warning` | `border-warning/20 bg-warning/5` | `WarningCircle` (warning, fill) | `variant="outline"` |
| `info` (default) | `border-border bg-card` | `Info` (primary, fill) | `variant="secondary"` |

Card content: `flex items-start gap-4 p-6`
- Severity icon
- Title (`font-semibold`) + created timestamp (`text-sm text-muted-foreground`)
- Severity `Badge` on the right

### Resolved Section

Rendered when `resolvedAlerts.length > 0`:

```
h2 â€” "Resolved (N)" with CheckCircle icon in text-primary
```

Each resolved alert is a `Card` with `opacity-75`:
- `CheckCircle` icon (`text-primary`)
- Title (`font-medium`) + created timestamp
- `Badge variant="secondary"` â†’ "Resolved"

### Empty State

When `data.alerts.length === 0`:
```
Card â€” centered py-12
  CheckCircle â€” size-12 text-primary
  h3 â€” "All Clear"
  p â€” "No active alerts at the moment."
```

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

### Error
TanStack Router error boundary handles loader failures.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.alerts.lazy.tsx` | Inline page component |
| `@khanect/data-layer` â€” `facilitiesAlertsQueryOptions` | Alert data |
| `@khanect/ui` â€” `Card`, `CardContent`, `Badge`, `Alert`, `AlertDescription` |
| `@/components/icons/phosphor` â€” `Warning`, `WarningCircle`, `CheckCircle`, `Info` |

## Related Docs

- [`./my-jobs.md`](./my-jobs.md)

> **Note:** Earlier specs incorrectly claimed this route used a `PriorityAlert` component. No such component exists â€” alert rendering is fully inline.


---

## Source: history.md

# Facilities History

- Route: `/facilities/history`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.lazy.tsx` (page component)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route
- Primary screen entry: `FacilitiesHistoryTable` from `apps/web-vite/app/components/tables/facilities-history-table.tsx`

## Purpose

Facilities history route for completed and cancelled jobs.

## Page Composition

The lazy route is a thin wrapper:

```tsx
function FacilitiesHistoryPage() {
  return <FacilitiesHistoryTable />;
}
```

All table logic, columns, pagination, and data fetching live in the shared `FacilitiesHistoryTable` component.

## Implementation Notes

- The page delegates entirely to `components/tables/facilities-history-table`.
- Status badge styling in the table should be treated as the live implementation, even though the data source may include demo content.
- **Not inline** â€” this is one of the few facilities routes that uses a shared table component.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.lazy.tsx` | Route wrapper |
| `apps/web-vite/app/components/tables/facilities-history-table.tsx` | Shared table component |

## Related Docs

- [`./my-jobs.md`](./my-jobs.md)


---

## Source: location-map.md

# Facilities Location Map

- Route: `/facilities/map`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route

## Purpose

Placeholder facilities map route for future floor-plan and location workflows.

## Page Composition

All composition lives inline in the lazy route file.

### Header

```
h1 â€” "Facility Map"
p â€” "Interactive floor plan and location tracking"
```

### Placeholder Grid

`Card` > `CardContent` with `min-h-[400px]` containing:

- A 4Ã—4 grid of squares representing a floor plan
- Three special cells with semantic icons:
  - Cell 5: `WarningCircle` â€” "Critical Alert" (`border-destructive/40 bg-destructive/5`)
  - Cell 10: `Compass` â€” "In Progress" (`border-warning/40 bg-warning/5`)
  - Cell 3: `MapPin` â€” "Staff Location" (`border-primary/40 bg-primary/5`)
  - All others: dashed border (`border-dashed border-border`)

- Legend row with 4 labeled color swatches

### Coming-Soon Notice

Centered below the grid:
```
Building â€” size-12 text-muted-foreground
h3 â€” "Interactive Map"
p â€” "Full interactive facility map with real-time staff locations, job markers, and navigation will be implemented here."
```

## Implementation Notes

- Current implementation is explicitly a coming-soon placeholder.
- Do not document interactive map behavior as if it already exists.
- **No separate component file** â€” everything is inline in the lazy route.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.map.lazy.tsx` | Inline page component |
| `@khanect/ui` â€” `Card`, `CardContent` |
| `@/components/icons/phosphor` â€” `MapPin`, `Compass`, `Building`, `WarningCircle` |

## Related Docs

- [`./my-jobs.md`](./my-jobs.md)


---

## Source: my-jobs.md

# Facilities My Jobs

- Route: `/facilities`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.tsx` (route definition + loader)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` (page component â€” all composition inline)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route
- Navigation source: `facilitiesSidebarConfig` (facilities persona sidebar)
- No right drawer: facilities persona does not render the shared right drawer

## Purpose

Primary landing surface for facilities staff. Surfaces the worker's active job queue â€” housekeeping, maintenance, and security tasks â€” with priority-driven visual hierarchy, quick-action controls, and a filterable/sortable list that keeps the most urgent work visible without cognitive overhead.

The screen is intentionally high-signal and low-noise: overdue and urgent jobs dominate the top of the view; completed work fades to secondary weight. Every card action (Start / Mark Done) is reachable in one tap to support both desktop and tablet use.

---

## Page Composition

### Full Layout

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  My Jobs                                  [ðŸ” Search] [Sort â–¾]       â”‚
â”‚  Manage your housekeeping, maintenance, and security tasks            â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  [All]  [Pending]  [In Progress]  [Overdue]  [Completed]             â”‚ â† filter strip
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”‚
â”‚  â”‚ ðŸ“‹ 12  Total â”‚ â”‚ âš  2  Overdue â”‚ â”‚ âŸ³ 5  Active  â”‚ â”‚ âœ“ 3  Done  â”‚ â”‚ â† stats row
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  â–¸ URGENT & OVERDUE  (2)                                             â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”‚
â”‚  â”‚â–Œ[ðŸ”§] Boiler Room Pressure Check         [Overdue] [Urgent]      â”‚ â”‚
â”‚  â”‚â–Œ     Maintenance Â· Due: 2h ago                                  â”‚ â”‚
â”‚  â”‚â–Œ                                        [Start Job] [Details â†’] â”‚ â”‚
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â”‚
â”‚                                                                       â”‚
â”‚  â–¸ IN PROGRESS  (5)                                                   â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”‚
â”‚  â”‚â–Œ[ðŸ§¹] Room 204 Deep Clean                [In Progress] [High]    â”‚ â”‚
â”‚  â”‚â–Œ     Housekeeping Â· Due: Today 3:00 PM                          â”‚ â”‚
â”‚  â”‚â–Œ     Started 1h ago                     [Mark Done] [Details â†’] â”‚ â”‚
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â”‚
â”‚                                                                       â”‚
â”‚  â–¸ PENDING  (3)                                                       â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â” â”‚
â”‚  â”‚  [ðŸ”’] Security Patrol â€” Block C          [Pending] [Medium]     â”‚ â”‚
â”‚  â”‚        Security Â· Due: Today 6:00 PM                            â”‚ â”‚
â”‚  â”‚        Assigned 10:30 AM                 [Start Job] [Detailsâ†’] â”‚ â”‚
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜ â”‚
â”‚                                                                       â”‚
â”‚  â–¸ COMPLETED  (3)  [collapsed by default]                            â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

The `â–Œ` symbol represents the 4px left-border priority accent stripe (see Priority Accent Stripe below).

---

## Stats Strip

Four metric tiles arranged in a `grid grid-cols-2 gap-3 sm:grid-cols-4` above the job list. Each tile is a `Card` with `CardContent`.

| Tile | Icon | Metric | Token treatment |
|------|------|--------|-----------------|
| **Total Jobs** | `ClipboardText` | All non-cancelled jobs | `text-foreground` |
| **Overdue** | `WarningCircle` | `status === 'overdue'` count | `text-destructive` â€” icon and count |
| **In Progress** | `CircleNotch` | `status === 'in_progress'` count | `text-primary` â€” icon and count |
| **Done Today** | `CheckCircle` | `status === 'completed'` count | `text-success` â€” icon and count |

Stats tiles use `bg-card border border-border rounded-xl p-4`. The count number uses `text-2xl font-semibold tabular-nums`. Label uses `text-xs text-muted-foreground mt-0.5`.

Critical: stats are derived client-side from the already-fetched job list â€” no extra network call.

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
| `overdue` | Overdue | overdue count â€” `bg-destructive/10 text-destructive` tint |
| `completed` | Completed | completed count |

Active tab: `border-primary/30 bg-primary/10 text-primary`. Overdue tab tint persists even when inactive to signal urgency.

### Search Input

`Input` with `MagnifyingGlass` icon inline-start, placeholder `"Search jobsâ€¦"`. Filters job list client-side by `title` and `description`. `w-44` at rest, expands to `w-56` on focus via `transition-all duration-200`.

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
| **Completed** | `status === 'completed'` | `text-muted-foreground` section label â€” collapsed |

Each section header is `flex items-center gap-2 text-xs font-semibold uppercase tracking-wide py-2` with a `CaretRight` icon that rotates 90Â° when expanded (`transition-transform duration-200`), a section label, and a job count `Badge`.

When an active filter narrows the view (e.g., "In Progress" selected in the toolbar), section grouping is replaced with a flat filtered list â€” sections only apply in the `all` view.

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

Plus the priority accent (see below). Overdue cards also apply `motion-safe:animate-pulse` to the accent stripe only â€” `motion-reduce:animate-none`.

### Priority Accent Stripe

A `border-l-4` left border applied on the `Card` itself:

| Priority | Class | Visual |
|----------|-------|--------|
| `urgent` | `border-l-destructive` | destructive red |
| `high` | `border-l-warning` | warning amber |
| `medium` | `border-l-primary` | primary accent |
| `low` | `border-l-border` | neutral border |

Cards with `status === 'overdue'` override the priority stripe with `border-l-destructive` regardless of declared priority.

### Row 1 â€” Title Row

```
flex items-start gap-3 p-4 pb-2
```

**Left side:**
- `CategoryIcon` (size-4) in a `rounded-lg size-8 flex items-center justify-center` pill
- `h3` job title: `font-semibold text-sm leading-snug truncate`
- Optional `description` below: `text-xs text-muted-foreground line-clamp-2 mt-0.5`

**Right side:**
- `StatusBadge` â€” see token map below
- `PriorityBadge` â€” see token map below

### Row 2 â€” Meta Row

```
flex items-center gap-2 px-4 py-1.5 text-xs text-muted-foreground
```

- `Clock` icon (size-3) + due time string: `"Due in 2h"` / `"2h ago"` (overdue)
- Overdue due-time text: `text-destructive font-medium`

### Row 3 â€” Action Footer

```
flex items-center justify-between px-4 pb-4 pt-1
```

**Left:** Muted meta â€” `"Started 1h ago"` / `"Assigned 10:30 AM"` in `text-xs text-muted-foreground`

**Right:** Action buttons (context-sensitive):

| Status | Primary CTA | Secondary |
|--------|-------------|-----------|
| `pending` | `Button size="sm" variant="outline"` â†’ "Start Job" | `Button variant="ghost" size="sm"` â†’ "Details" |
| `in_progress` | `Button size="sm"` with success-toned classes â†’ "Mark Done" | `Button variant="ghost" size="sm"` â†’ "Details" |
| `overdue` | `Button size="sm" variant="destructive"` â†’ "Start Now" | `Button variant="ghost" size="sm"` â†’ "Details" |
| `completed` | â€” | `Button variant="ghost" size="sm"` â†’ "Details" |

The "Mark Done" button uses `bg-success/10 text-success hover:bg-success/20 border border-success/20` via `cn()` â€” not a new variant, just composed inline.

Clicking anywhere on the card (except buttons) also opens the detail sheet.

---

## Category Icon Map

Derived client-side from job `title` keyword matching. Falls back to `ClipboardText`.

| Category | Title keywords (case-insensitive) | Icon | bg-pill token |
|----------|----------------------------------|------|--------------|
| Maintenance | boiler, pipe, electrical, repair, fix, broken, leak, hvac, plumbing, generator, filter, wiring, lift, elevator | `Wrench` | `bg-warning/10 text-warning` |
| Housekeeping | clean, mop, sweep, sanitize, linen, laundry, room, ward, bathroom, disinfect, polish, lobby | `Sparkle` | `bg-primary/10 text-primary` |
| Security | patrol, lock, access, badge, visitor, door, surveillance, fire, cctv, security | `Shield` | `bg-info/10 text-info` |
| General (default) | â€” | `ClipboardText` | `bg-muted text-muted-foreground` |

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
Sheet â€” side="right"
SheetContent â€” className="w-[480px] flex flex-col gap-0 p-0 sm:max-w-[480px]"
```

### Sheet Header

```
SheetHeader â€” px-6 pt-6 pb-4 border-b border-border
  SheetTitle â€” text-sm font-semibold leading-snug
  SheetDescription â€” sr-only (accessibility)
```

Includes the `StatusBadge` and `PriorityBadge` inline next to the title, plus the category icon.

### Sheet Body

Scrollable `flex flex-col gap-5 px-6 py-5 overflow-y-auto flex-1`:

**Description block** â€” Full text in `p text-sm text-muted-foreground leading-relaxed`. Renders only if `job.description` is present.

**Separator**

**Metadata block** â€” `dl` with `dt`/`dd` pairs in `grid grid-cols-2 gap-y-4 text-sm`:

| Field | Source | Treatment |
|-------|--------|-----------|
| Category | derived | Category icon + label |
| Priority | `job.priority` | `PriorityBadge` |
| Due | `job.due_at` | Formatted; `text-destructive` if overdue |
| Assigned | `job.assigned_to` | `font-mono text-xs text-muted-foreground` (truncated) |
| Created | `job.created_at` | Formatted date-time, `text-muted-foreground` |
| Job ID | `job.id` | `font-mono text-xs text-muted-foreground` (truncated) |

**Separator**

**Status Timeline** â€” Three-step inline stepper showing `Assigned â†’ In Progress â†’ Done` with filled/hollow dots tied to current status. Uses `div` with `h-px w-16` separator between steps. Circles: `size-2.5 rounded-full bg-primary` (reached) vs `bg-border` (not reached).

### Sheet Footer

`flex items-center justify-between px-6 py-4 border-t border-border`:

| Status | Left button | Right button(s) |
|--------|-------------|-----------------|
| `pending` | â€” | `Button` â†’ "Start Job" |
| `in_progress` | `Button variant="outline"` â†’ "Reassign" | `Button` success-toned â†’ "Mark Done" |
| `overdue` | `Button variant="outline"` â†’ "Reassign" | `Button variant="destructive"` â†’ "Start Now" |
| `completed` | â€” | `Button variant="outline"` â†’ "Close" |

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
Skeleton â€” rounded-xl h-24 w-full   (Ã— 3 cards)
Skeleton â€” rounded-xl h-9 w-32      (stat tiles Ã— 4)
```

### Empty â€” No Jobs Assigned

Renders when `data.jobs.length === 0` and no filter is active. Uses demo data (`DEMO_JOBS`) as fallback, so this empty state is rarely seen:

```
Card â€” CardContent centered, py-16
  ClipboardText â€” size-10 text-muted-foreground
  h3 â€” "No jobs assigned"
  p â€” "You're all caught up. New jobs will appear here when assigned."
```

### Empty â€” Filter No Match

Renders when the active filter or search yields zero results:

```
Card â€” CardContent centered, py-12
  Funnel â€” size-10 text-muted-foreground
  h3 â€” "No [filter label] jobs found"
  p â€” "Try a different filter or clear your search."
  Button variant="outline" â€” "Clear filters"
```

### Error / Suspense Boundary

If `facilitiesJobsQueryOptions` throws, the route-level error boundary catches it. The screen itself does not implement local error UI â€” rely on the shared error boundary.

---

## Motion & Accessibility

| Concern | Implementation |
|---------|----------------|
| Card hover lift | `transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md` |
| Overdue accent pulse | `motion-safe:animate-pulse` on the `border-l-4` stripe element only â€” `motion-reduce:animate-none` |
| Section caret rotation | `transition-transform duration-200` with `open && "rotate-90"` via `Collapsible` |
| Filter tab switch | No animation â€” instant update (list data is already in memory) |
| Sheet slide-in | Default 300ms ease-out (Base UI `Sheet` component) |
| Critical overdue info | Never gated behind animation; content visible at `0ms` even with pulse on accent |
| Focus rings | `focus-visible:ring-2 focus-visible:ring-ring` on all interactive elements via primitives |
| Touch targets | All action buttons minimum `h-7` â€” job cards themselves are large enough as tap targets |
| ARIA | `SheetTitle` always rendered; filter buttons have implicit `role="button"` |

---

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.lazy.tsx` | Route component â€” all page composition lives here |
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.tsx` | Route definition with `facilitiesJobsQueryOptions` loader |
| `@khanect/data-layer` â€” `facilitiesJobsQueryOptions` | TanStack Query options for job list |
| `@khanect/data-layer` â€” `FacilitiesJob`, `FacilitiesJobStatus`, `FacilitiesJobPriority` | Domain types from Valibot contracts |
| `@khanect/ui` â€” `Card`, `CardContent` | Job cards and stat tiles |
| `@khanect/ui` â€” `Badge` | Status and priority badges |
| `@khanect/ui` â€” `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetFooter` | Job detail panel |
| `@khanect/ui` â€” `Alert`, `AlertDescription` | Warning banner |
| `@khanect/ui` â€” `Input` | Search input |
| `@khanect/ui` â€” `Button` | All CTAs |
| `@khanect/ui` â€” `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuGroup` | Sort dropdown |
| `@khanect/ui` â€” `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent` | Priority section groups |
| `@khanect/ui` â€” `Separator` | Visual dividers in meta row and sheet |
| `@/components/icons/phosphor` | `ClipboardText`, `WarningCircle`, `Warning`, `CheckCircle`, `CircleNotch`, `Wrench`, `Sparkle`, `Shield`, `Clock`, `MagnifyingGlass`, `Faders`, `Funnel`, `CaretRight`, `X` |

---

## Implementation Notes

### Inline Route Composition

All composition (stats, filter bar, grouped list, sheet) lives directly in the route's `FacilitiesJobsPage` component â€” no dedicated page-content component. This matches the existing pattern in `_authenticated._facilities.facilities.lazy.tsx`.

### Client-Side Derived State

Stats counts, category inference, section grouping, filter matching, and search are all derived client-side from the single `facilitiesJobsQueryOptions` response. No secondary queries.

### Action Handlers (Stub)

"Start Job" and "Mark Done" CTAs are currently visual stubs â€” no mutation query is wired. When the mutation layer is added, use optimistic updates to flip `status` immediately, then reconcile with the server response. The spec documents the intended target state; backend mutation endpoints are out of scope here.

### No Right Drawer

The facilities persona does not render the shared right drawer from `AppShell`. Do not add drawer triggers or right padding adjustments.

---

## Related Docs

- [`./alerts.md`](./alerts.md) â€” Facilities alerts screen
- [`./history.md`](./history.md) â€” Completed and cancelled job history
- [`./schedule.md`](./schedule.md) â€” Facilities schedule view
- [`./location-map.md`](./location-map.md) â€” Floor-plan location screen (placeholder)
- [`../../08-design-system-quick-reference.md`](../../08-design-system-quick-reference.md) â€” Token and spacing reference
- [`../../10-shadcn-compliance.md`](../../10-shadcn-compliance.md) â€” shadcn composition rules
- [`../../motion/README.md`](../../motion/README.md) â€” Motion and animation guidance
- [`../../color-and-theme/README.md`](../../color-and-theme/README.md) â€” Semantic color token map


---

## Source: README.md

# Facilities Screens

Verified against `apps/web-vite/app/routes/_authenticated._facilities.*`.

## Persona Scope

- route group: `_authenticated._facilities`
- layout file: `apps/web-vite/app/routes/_authenticated._facilities.tsx`
- shell: `AppShell persona="facilities"`
- sidebar: `FacilitiesSidebar` (from `components/shell/FacilitiesSidebar.tsx`)
- right drawer: not rendered for the facilities persona

## Route Inventory

| Route | Lazy route file | Primary screen entry | Page type | Doc status |
| --- | --- | --- | --- | --- |
| `/facilities` | `_authenticated._facilities.facilities.lazy.tsx` | inline `FacilitiesJobsPage` | inline | documented |
| `/facilities/schedule` | `_authenticated._facilities.facilities.schedule.lazy.tsx` | inline `FacilitiesSchedulePage` | inline | documented |
| `/facilities/map` | `_authenticated._facilities.facilities.map.lazy.tsx` | inline `FacilitiesMapPage` (placeholder) | inline | documented |
| `/facilities/history` | `_authenticated._facilities.facilities.history.lazy.tsx` | `FacilitiesHistoryTable` from `components/tables/facilities-history-table` | shared component | documented |
| `/facilities/alerts` | `_authenticated._facilities.facilities.alerts.lazy.tsx` | inline `FacilitiesAlertsPage` | inline | documented |
| `/facilities/settings` | `_authenticated._facilities.facilities.settings.lazy.tsx` | inline `FacilitiesSettingsPage` | inline | documented |

## Notes

- All facilities routes are TanStack Router flat files in `apps/web-vite/app/routes/`.
- Nearly all pages are inline in their lazy route files â€” only history delegates to a shared table component.
- There is no facilities right drawer in the shell.
- **Removed/Incorrect references:** `SchedulePageContent`, `SettingsPageContent`, `PriorityAlert` do not exist as claimed in older specs. Shell is now `AppShell`.

## Screen Docs

- [`my-jobs.md`](./my-jobs.md)
- [`schedule.md`](./schedule.md)
- [`location-map.md`](./location-map.md)
- [`history.md`](./history.md)
- [`alerts.md`](./alerts.md)
- [`settings.md`](./settings.md)


---

## Source: schedule.md

# Facilities Schedule

- Route: `/facilities/schedule`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route

## Purpose

Facilities route for the weekly schedule view. Displays shift assignments and scheduled events in a 7-day calendar grid.

## Page Composition

All composition lives inline in the lazy route file.

### Header

```
h1 â€” "Schedule"
p â€” "Weekly schedule and shift assignments"
```

### Warning Banner

`Alert` with `WarningCircle` icon shown when `data.warning` is non-empty.

### Weekly Calendar Grid

Rendered inside a `Card` > `CardContent`:

- Week range header: `Calendar` icon + `weekStart.toLocaleDateString()` â€” `weekEnd.toLocaleDateString()`
- Event count: `data.events.length` events
- 7-column grid (`grid grid-cols-7 gap-4`) with day names (Sunâ€“Sat)
- Each day column shows events sorted by time

### Event Card

Each event renders as a rounded box with status-based styling:

| Status | Classes |
|--------|---------|
| `completed` | `border border-border bg-muted/40` |
| `cancelled` | `border border-destructive/20 bg-destructive/5` |
| default | `border border-primary/20 bg-primary/5` |

Content:
- `event.reason || "Appointment"` â€” truncated, `font-medium text-xs`
- `Clock` icon + formatted time
- `User` icon + "Patient" (if `patientId` present)
- `Badge` with status label

### Empty Day

`No events` â€” `text-xs text-muted-foreground py-4`

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

### Empty
When `data.events.length === 0`, all 7 day columns show the empty day state.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.lazy.tsx` | Inline page component |
| `@khanect/data-layer` â€” `scheduleWindowQueryOptions` | Weekly schedule data |
| `@khanect/ui` â€” `Card`, `CardContent`, `Badge`, `Alert`, `AlertDescription` |
| `@/components/icons/phosphor` â€” `Calendar`, `Clock`, `User`, `WarningCircle` |

## Related Docs

- [`../admin/schedule.md`](../admin/schedule.md)
- [`../../10-shadcn-compliance.md`](../../10-shadcn-compliance.md)

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/schedule/pages/SchedulePageContent.tsx`. That component does not exist â€” the schedule page is fully inline in the lazy route file.


---

## Source: settings.md

# Facilities Settings

- Route: `/facilities/settings`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route

## Purpose

Facilities route for staff preferences and account settings.

## Page Composition

All composition lives inline in the lazy route file. There is **no** shared `SettingsPageContent` component.

### Header

```
h1 â€” "Settings"
p â€” "Manage your preferences and account settings"
```

### Settings Cards (max-w-2xl)

#### Notifications Card
- Icon: `Bell`
- Toggle rows (native `<input type="checkbox">`):
  - Push notifications
  - Email notifications
  - SMS alerts

#### Appearance Card
- Icon: `Moon`
- Toggle rows:
  - Dark mode
  - Compact view

#### Account Card
- Icon: `User`
- Button rows (`variant="outline"`, full-width, left-aligned):
  - `Shield` â†’ Change password
  - `DeviceMobile` â†’ Update phone number
  - `Globe` â†’ Language preferences

### Save Button

`Button` with `FloppyDisk` icon at the bottom right of the card stack.

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.settings.lazy.tsx` | Inline page component |
| `@khanect/ui` â€” `Card`, `CardHeader`, `CardTitle`, `CardContent`, `Button` |
| `@/components/icons/phosphor` â€” `Bell`, `Moon`, `Shield`, `DeviceMobile`, `User`, `Globe`, `FloppyDisk` |

## Related Docs

- [`../admin/settings.md`](../admin/settings.md)

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/settings/pages/SettingsPageContent.tsx`. That component does not exist â€” the settings page is fully inline in the lazy route file.
