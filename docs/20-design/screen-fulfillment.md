# Fulfillment Screen Specs

> **Live map:** `graphify query "fulfillment persona routes queue inventory board"` · `graphify explain "AppShell"`
> Route→file mapping drifts with refactors. Use graphify for navigation; this doc is the UX contract.

See also: [`../graphify.md`](../graphify.md)

## Fulfillment Alerts

### Purpose

Fulfillment route for operational alert summaries and inventory warnings. Displays summary stat cards (Low Stock, Expiring Soon, Expired) and a detailed alert list with acknowledge and adjust-stock actions.

## Fulfillment Board

### Purpose

Primary command center for the fulfillment persona. Displays real-time operational KPIs across pharmacy, lab, diagnostic, and service order workflows. Hub for triaging pending queue items and active alerts before drilling into the Queue or Alerts sub-routes.

### Composition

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

## Fulfillment Inventory

### Purpose

Inventory route for low-stock monitoring and inventory management. Displays the full inventory table with stock levels, reorder points, and expiry tracking.

## Fulfillment Queue

### Purpose

Full list view of all fulfillment queue items across pharmacy, lab, diagnostic, and service types. Provides search, dual-axis filtering (status + type), and inline detail inspection via a slide-out sheet. Primary workhorse for fulfillment staff processing orders — unlike the board's 5-item preview, this page exposes the complete tenant queue.

### Composition

All composition lives inline in the lazy route file. There is **no** `ServiceQueue` component.

### Page Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  Fulfillment Queue                          [+ New Order]        │
│  Process and manage pharmacy, lab & service orders               │
├──────────────┬──────────────┬──────────────┬────────────────────┤
│  Total       │  Pending     │  In Progress │  Completed Today   │  ← Stats Strip
│  42          │  14          │  6           │  22                │
├──────────────┴──────────────┴──────────────┴────────────────────┤
│  [🔍 Search patients, orders…                                 ]  │  ← Search input
├────────────────────────────────────────────────────────────────  │
│  [All 42][Pending 14][In Progress 6][Completed 22][Cancelled 1] │  ← Status pills
│  [All][Pharmacy][Lab][Diagnostic][Service]                       │  ← Type pills
├────────────────────────────────────────────────────────────────  │
│  Queue Items                                     [42]            │
│  ─────────────────────────────────────────────────────────      │
│  ▏[💊] Raza Ahmed Khan       [STAT][Pharmacy]    ● pending      │
│    Paracetamol 500mg × 20 tabs — IP Bed 12   ⏱ 5m ago          │
│  ─────────────────────────────────────────────────────────      │
│  ▏[🩸] Fatima Malik          [Urgent][Lab]  ● in_progress       │
│    CBC with differential + blood culture     ⏱ 12m ago          │
│  ─────────────────────────────────────────────────────────      │
│  ▏[🩻] Amna Hussain          [Routine][Diagnostic] ● pending   │
│    Portable chest X-ray — ICU Ward B         ⏱ 45m ago          │
└──────────────────────────────────────────────────────────────────┘
```

### Stats Strip

Four informational stat tiles in a responsive grid (`grid gap-4 sm:grid-cols-2 lg:grid-cols-4`). Counts derived from the **full unfiltered item list** — they always reflect totals for the tenant, not the current filter state. No navigation links; stats are read-only on this page.

| Tile | Icon | Value Source | Color when > 0 |
|------|------|-------------|----------------|
| **Total** | `ClipboardText` | `items.length` | — (always muted) |
| **Pending** | `Clock` | count where `status === "pending"` | `text-warning` icon + value |
| **In Progress** | `User` | count where `status === "in_progress"` | `text-primary` icon + value |
| **Completed Today** | `CheckCircle` | count where `status === "completed"` | `text-success` icon + value |

Tile anatomy:
```
┌──────────────────────────────────┐
│  [icon bg]  Count                │
│             Label                │
└──────────────────────────────────┘
```
- Icon container: `size-9 rounded-lg bg-muted` (default), `bg-warning/10` / `bg-primary/10` / `bg-success/10` when count > 0
- Count: `text-xl font-semibold tabular-nums` — colored when the tile's semantic state is active
- Label: `text-xs text-muted-foreground`

### Search Input

Full-width `Input` with a leading `MagnifyingGlass` icon. Wrapped in a `relative` container.

- Placeholder: `"Search patients, orders…"`
- `className="pl-9"` on `Input` to accommodate the icon
- Filters `filteredItems` client-side across `patient_name`, `description` (case-insensitive includes)
- No debounce required — filter runs synchronously against in-memory data

### Status Filter Pills

Horizontal pill row rendered as `flex flex-wrap gap-1.5` of plain `<button>` elements.
Counts reflect the full unfiltered item list.

| Value | Label |
|-------|-------|
| `all` | All |
| `pending` | Pending |
| `in_progress` | In Progress |
| `completed` | Completed |
| `cancelled` | Cancelled |

- Active: `border-primary/30 bg-primary/10 text-primary`
- Inactive: `border-border bg-card text-muted-foreground hover:text-foreground`
- Count suffix: `text-[10px] tabular-nums`
- `aria-live="polite"` on the pill container

### Type Filter Pills

Second pill row, same visual style as status pills.

| Value | Label | Icon |
|-------|-------|------|
| `all` | All | — |
| `pharmacy` | Pharmacy | `Package` |
| `lab` | Lab | `Drop` |
| `diagnostic` | Diagnostic | `Stethoscope` |
| `service` | Service | `Wrench` |

### Queue Items List

`Card` with:
- `CardHeader`: "Queue Items" title + `Badge` showing `filteredItems.length`
- `CardContent`: item rows or empty state

Items rendered as `flex flex-col` of `QueueItemRow` components (inline in the route file).

**Queue Item Row Anatomy:**

```
┌─────────────────────────────────────────────────────┐
│▏ [type icon bg]  Patient Name                        │  ← priority accent stripe (4px left border)
│                  Description… (line-clamped × 1)     │
│                  [STAT][Pharmacy][● Pending] ⏱ 5m   │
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

- **Status badge:**
  - `pending` → `variant="outline"` — label: "Pending"
  - `in_progress` → `bg-primary/10 text-primary border-primary/20` — label: "In Progress"
  - `completed` → `bg-success/10 text-success border-success/20` — label: "Completed"
  - `cancelled` → `variant="destructive"` — label: "Cancelled"

- **Source type badge**: `QueueTypeBadge` from `components/fulfillment/QueueTypeBadge` (renders when `item.source_type` is present)

- **Time**: `<time dateTime={isoStr}>{timeAgo(isoStr)}</time>` in `text-[11px] text-muted-foreground`

Clicking a row opens the **Queue Item Detail Sheet**.

### Queue Item Detail Sheet

Slides in from the right. Width: `sm:max-w-[460px]`.

Content:
- **Header** (`SheetHeader`): Patient name (`SheetTitle`), description (`SheetDescription`)
- **Details grid** (`grid grid-cols-2 gap-3`): Type (icon + label), Status badge, Priority badge, Received time
- **Footer** (`SheetFooter`): "Close" (outline) + action button by status:
  - `pending` → "Process Order" (primary) — calls `updateQueueItemStatus.mutate({ id, status: "in_progress" })`
  - `in_progress` → "Mark Complete" (success-styled className) — calls `updateQueueItemStatus.mutate({ id, status: "completed" })`
  - `completed` / `cancelled` → "Close" only

Status mutations use `useUpdateQueueItemStatusMutation(webRuntime)` from `@khanect/data-layer`.

## Fulfillment Requisitions

### Purpose

Ward requisition form for requesting medications and supplies. Fulfillment staff (or ward staff with fulfillment access) can submit requisitions that enter the fulfillment queue.

## Fulfillment Schedule

### Purpose

Fulfillment route for the daily schedule view. Displays today's pharmacy, lab, and service appointments in a chronological list.

## Fulfillment Settings

### Purpose

Fulfillment route for operational configuration. Displays read-only settings cards for general, notifications, permissions, and team information.
