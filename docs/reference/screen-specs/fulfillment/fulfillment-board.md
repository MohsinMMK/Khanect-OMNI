# Fulfillment Board

- Route: `/fulfillment`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.tsx` (route definition + loader)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route
- Navigation source: `fulfillmentSidebarConfig` (fulfillment persona sidebar)

## Purpose

Primary command center for the fulfillment persona. Displays real-time operational KPIs across pharmacy, lab, diagnostic, and service order workflows. Hub for triaging pending queue items and active alerts before drilling into the Queue or Alerts sub-routes.

## Composition

All composition lives inline in the lazy route file. There is **no** `KanbanBoard` component.

### Page Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  Fulfillment Center                          [+ New Order]       │
│  Audit-first ops for pharmacy, lab & supply                      │
├──────────────────┬──────────────────┬────────────────────────────┤
│  Pending Queue   │  Active Alerts   │  Completed Today           │  ← Stats Strip
│  14              │  3               │  28                        │
├──────────────────┴──────────────────┴────────────────────────────┤
│  [All][Pharmacy][Lab][Diagnostic][Service]                       │  ← Type filter pills
├───────────────────────────────┬─────────────────────────────────┤
│  Recent Queue Items            │  Active Alerts                  │
│  ─────────────────────────    │  ─────────────────────────      │
│  ▏[💊] Raza Ahmed Khan        │  [📦] Paracetamol Low Stock      │
│    Paracetamol 500mg × 20     │     low_stock · 8m ago           │
│    [STAT][pharmacy] 5m ago    │                                  │
│  ─────────────────────────    │  [‼] Urgent: Insulin ICU         │
│  ▏[🩸] Fatima Malik           │     urgent_order · 18m ago       │
│    CBC + Blood Culture        │                                  │
│    [URGENT][lab] 12m ago      │  [🕐] Lab Report Overdue         │
│  ─────────────────────────    │     overdue · 35m ago            │
│  View all queue →             │  View all alerts →               │
└───────────────────────────────┴─────────────────────────────────┘
```

### Stats Strip

Three linked stat tiles rendered in a 3-column grid. Each tile navigates to its corresponding sub-route on click (wrapped in `Link` from `@tanstack/react-router`).

| Tile | Icon | Value Source | Nav Target | Alert State |
|------|------|-------------|-----------|-------------|
| **Pending Queue** | `ClipboardText` muted | `board.stats.queue_count` | `/queue` | — |
| **Active Alerts** | `Bell` muted/destructive | `board.stats.alert_count` | `/alerts` | Icon + count → `text-destructive` when `> 0` |
| **Completed Today** | `CheckCircle` muted/success | `board.stats.completed_today` | `/fulfillment/schedule` | Icon + count → `text-success` when `> 0` |

Tile anatomy:
```
┌──────────────────────────────────┐
│  [icon bg]  Count                │
│             Label                │
└──────────────────────────────────┘
```
- Icon container: `size-9 rounded-lg bg-muted` (default), `bg-destructive/10` when alerts stat, `bg-success/10` when completed stat
- Count: `text-xl font-semibold tabular-nums` — colored when non-zero for alert/complete
- Label: `text-xs text-muted-foreground`

### Type Filter Pills

Horizontal pill row above the queue panel. Filters `recent_queue` items by `type` field. Rendered as a `flex flex-wrap gap-1.5` of plain `<button>` elements with conditional active styling.

| Value | Label | Icon |
|-------|-------|------|
| `all` | All | — |
| `pharmacy` | Pharmacy | `Package` |
| `lab` | Lab | `Drop` |
| `diagnostic` | Diagnostic | `Stethoscope` |
| `service` | Service | `Wrench` |

Active pill: `border-primary/30 bg-primary/10 text-primary`
Inactive pill: `border-border bg-card text-muted-foreground hover:text-foreground`

Each pill shows the item count as a small `text-[10px] tabular-nums` suffix.

### Two-Column Content Grid

Rendered as `grid gap-4 md:grid-cols-2`.

#### Queue Panel (left)

- **Card header**: "Recent Queue Items" title + item count badge
- **Type filter pills** (above list, within card)
- **Queue item rows**: up to 5 most recent, filtered by type
- **Footer link**: "View all queue →" → `/queue`

**Queue Item Row Anatomy:**

```
┌─────────────────────────────────────────────────────┐
│▏ [type icon bg]  Patient Name        [STAT badge]   │  ← priority accent stripe (4px left border)
│                  Description…        [type badge]   │
│                  ⏱ 5m ago                           │
└─────────────────────────────────────────────────────┘
```

- **Priority accent stripe** (4px left border):
  - `stat` → `border-l-4 border-l-destructive`
  - `urgent` → `border-l-4 border-l-warning`
  - `routine` → `border-l-4 border-l-border`

- **Type icon container** (`size-8 rounded-lg`):
  - `pharmacy` → `bg-primary/10 text-primary` + `Package` icon
  - `lab` → `bg-warning/10 text-warning` + `Drop` icon
  - `diagnostic` → `bg-secondary text-secondary-foreground` + `Stethoscope` icon
  - `service` → `bg-muted text-muted-foreground` + `Wrench` icon

- **Priority badge:**
  - `stat` → `bg-destructive/10 text-destructive border-destructive/20` — label: "STAT"
  - `urgent` → `bg-warning/10 text-warning border-warning/20` — label: "Urgent"
  - `routine` → `variant="secondary"` — label: "Routine"

- **Type badge** (`variant="outline"`): "Pharmacy" / "Lab" / "Diagnostic" / "Service"
- **Time**: `Clock` icon + relative time string (e.g. "5m ago") in `text-muted-foreground`

Clicking a queue item opens the **Queue Item Detail Sheet**.

#### Alerts Panel (right)

- **Card header**: "Active Alerts" title + unresolved count badge
- **Alert rows**: up to 5 most recent unresolved alerts
- **Footer link**: "View all alerts →" → `/alerts`

**Alert Row Anatomy:**

```
┌─────────────────────────────────────────────────────┐
│  [severity icon bg]  Alert Title                    │
│                      type label · 8m ago            │
└─────────────────────────────────────────────────────┘
```

- **Severity icon container** (`size-8 rounded-lg`):
  - `low_stock` → `bg-warning/10 text-warning` + `Package` icon
  - `urgent_order` → `bg-destructive/10 text-destructive` + `WarningOctagon` icon
  - `overdue` → `bg-warning/10 text-warning` + `Clock` icon

- **Type label** (below title): human-readable: "Low Stock" / "Urgent Order" / "Overdue"
- **Time**: relative time string

### Queue Item Detail Sheet

Slides in from the right when a queue item is clicked. Width: `sm:max-w-[460px]`.

Content:
- **Header**: Patient name (title), description (subtitle)
- **Details grid**: Type (with icon), Status badge, Priority badge, Created time
- **Footer**: "Close" button (outline) + action button by status:
  - `pending` → "Process Order" (primary)
  - `in_progress` → "Mark Complete" (success-styled)
  - `completed` / `cancelled` → "Close" only

## Screen States

### Loading
`ContentSkeleton` component via TanStack Router's `pendingComponent` on the route.

### Empty / Demo Mode
When `board.stats.queue_count === 0 && board.recent_queue.length === 0 && board.recent_alerts.length === 0`, render `DEMO_BOARD` data with 5 realistic queue items (pharmacy/lab/diagnostic/service mix) and 3 alerts (low_stock/urgent_order/overdue). This keeps the UI visible in dev environments where Supabase tables may have no seed data.

Demo data characteristics:
- 5 queue items: 2 pharmacy (STAT + urgent), 1 lab (urgent), 1 diagnostic (routine), 1 service (urgent)
- 3 alerts: 1 low_stock, 1 urgent_order, 1 overdue
- Timestamps are relative (`Date.now() - N * 60000`) to keep "X min ago" labels fresh

### Warning Banner
`<Alert>` with `WarningCircle` icon shown above stats strip when `board.warning` is non-empty. Uses default `Alert` (outline) variant.

### Filter-Empty State
When type filter is active and no queue items match: `<Empty>` block inside the queue panel with message "No [type] items in queue."

### Error
TanStack Router + TanStack Query error boundaries handle loader failures. No explicit inline error state needed.

## Color & Token Reference

### Priority Tokens

| Priority | Badge classes | Accent stripe |
|----------|-------------|---------------|
| `stat` | `bg-destructive/10 text-destructive border-destructive/20` | `border-l-destructive` |
| `urgent` | `bg-warning/10 text-warning border-warning/20` | `border-l-warning` |
| `routine` | `variant="secondary"` | `border-l-border` |

### Alert Type Tokens

| Alert Type | Icon | Icon container | Text |
|-----------|------|---------------|------|
| `low_stock` | `Package` | `bg-warning/10 text-warning` | "Low Stock" |
| `urgent_order` | `WarningOctagon` | `bg-destructive/10 text-destructive` | "Urgent Order" |
| `overdue` | `Clock` | `bg-warning/10 text-warning` | "Overdue" |

### Queue Type Tokens

| Type | Icon | Icon container |
|------|------|---------------|
| `pharmacy` | `Package` | `bg-primary/10 text-primary` |
| `lab` | `Drop` | `bg-warning/10 text-warning` |
| `diagnostic` | `Stethoscope` | `bg-secondary text-secondary-foreground` |
| `service` | `Wrench` | `bg-muted text-muted-foreground` |

## Motion & Accessibility

- Focus-visible rings on all interactive elements (pill buttons, tiles, rows, sheet triggers)
- Minimum 44px touch targets for tile links and action buttons
- `aria-live="polite"` on queue count when type filter changes
- Sheet requires `SheetTitle` (accessible overlay title)
- Relative time strings should use `<time dateTime={isoStr}>` element
- Card hover: `hover:shadow-md transition-shadow` on queue item rows
- `prefers-reduced-motion`: no transform animations

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.tsx` | Route definition with loader |
| `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.lazy.tsx` | Page component (inline) |
| `apps/web-vite/app/lib/server-fns/fulfillment.ts` | `fulfillmentBoardQueryOptions` + server fn |
| `packages/data-layer/src/contracts/fulfillment.ts` | Valibot contracts + TypeScript types |
| `apps/web-vite/app/components/icons/phosphor.tsx` | Icon system wrapper |
| `@khanect/ui` | shadcn/base-nova components (Card, Badge, Button, Alert, Sheet, Empty) |

## Related Docs

- [`./queue.md`](./queue.md) — Queue sub-route spec
- [`./inventory.md`](./inventory.md) — Inventory sub-route spec
- [`./alerts.md`](./alerts.md) — Alerts sub-route spec
- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md) — Shell architecture
- [`../../spacing-and-layout/README.md`](../../spacing-and-layout/README.md) — Layout tokens and spacing

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/features/fulfillment/components/KanbanBoard.tsx`. No such component exists — the board is fully inline in the lazy route file.
