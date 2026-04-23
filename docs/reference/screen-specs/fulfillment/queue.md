# Fulfillment Queue

- Route: `/queue`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.queue.tsx` (route definition + loader)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.queue.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route
- Navigation source: `fulfillmentSidebarConfig` (fulfillment persona sidebar)
- Data: `fulfillmentQueueQueryOptions(webRuntime, tenantId)` → `FulfillmentQueueResult`

## Purpose

Full list view of all fulfillment queue items across pharmacy, lab, diagnostic, and service types. Provides search, dual-axis filtering (status + type), and inline detail inspection via a slide-out sheet. Primary workhorse for fulfillment staff processing orders — unlike the board's 5-item preview, this page exposes the complete tenant queue.

## Composition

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

## Screen States

### Loading
`ContentSkeleton` via TanStack Router's `pendingComponent` on the route.

### Empty / Demo Mode
When `queueResult.items.length === 0`, render `DEMO_QUEUE` with 10 realistic items. Keeps the UI functional in dev environments where Supabase tables have no seed data.

Demo data characteristics:
- 5 pending: pharmacy(STAT), pharmacy(urgent), lab(urgent), diagnostic(routine), service(urgent)
- 2 in_progress: lab(urgent), pharmacy(routine)
- 2 completed: pharmacy(routine), lab(routine) — older timestamps
- 1 cancelled: service(routine)
- Timestamps: `Date.now() - N * 60_000` so relative labels stay fresh

### Warning Banner
`<Alert>` with `WarningCircle` icon above stats strip when `queueResult.warning` is non-empty.

### Filter-Empty State
When filters + search yield no matches: `<Empty>` block with `ClipboardText` icon and "No items match" message.

### Error
TanStack Router + TanStack Query error boundaries handle loader failures.

## Color & Token Reference

### Priority Tokens

| Priority | Badge classes | Accent stripe |
|----------|-------------|---------------|
| `stat` | `bg-destructive/10 text-destructive border-destructive/20` | `border-l-destructive` |
| `urgent` | `bg-warning/10 text-warning border-warning/20` | `border-l-warning` |
| `routine` | `variant="secondary"` | `border-l-border` |

### Status Tokens

| Status | Badge classes |
|--------|-------------|
| `pending` | `variant="outline"` |
| `in_progress` | `bg-primary/10 text-primary border-primary/20` |
| `completed` | `bg-success/10 text-success border-success/20` |
| `cancelled` | `variant="destructive"` |

### Queue Type Tokens

| Type | Icon | Icon container |
|------|------|---------------|
| `pharmacy` | `Package` | `bg-primary/10 text-primary` |
| `lab` | `Drop` | `bg-warning/10 text-warning` |
| `diagnostic` | `Stethoscope` | `bg-secondary text-secondary-foreground` |
| `service` | `Wrench` | `bg-muted text-muted-foreground` |

## Motion & Accessibility

- Focus-visible rings on all interactive elements (pill buttons, rows, sheet close/action)
- Minimum 44px touch targets for action buttons
- `aria-live="polite"` on status pill container when filter changes
- Sheet requires `SheetTitle` (accessible overlay title)
- Relative time strings use `<time dateTime={isoStr}>` element
- Row hover: `hover:bg-muted/40 transition-colors`
- `prefers-reduced-motion`: no transform animations

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.queue.tsx` | Route definition with loader |
| `apps/web-vite/app/routes/_authenticated._fulfillment.queue.lazy.tsx` | Page component (inline) |
| `@khanect/data-layer` | `fulfillmentQueueQueryOptions`, `useTenantSessionQuery`, `useUpdateQueueItemStatusMutation`, `FulfillmentQueueResult`, `FulfillmentQueueItem` |
| `apps/web-vite/app/components/fulfillment/QueueTypeBadge.tsx` | Source-type badge |
| `apps/web-vite/app/lib/data-layer/runtime` | `createWebRuntime` |
| `apps/web-vite/app/components/icons/phosphor.tsx` | Icon system wrapper |
| `@khanect/ui` | Card, Badge, Button, Alert, Sheet, Empty, Input, Separator |

## Related Docs

- [`./fulfillment-board.md`](./fulfillment-board.md) — Board overview spec
- [`./alerts.md`](./alerts.md) — Alerts sub-route spec
- [`./inventory.md`](./inventory.md) — Inventory sub-route spec
- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md) — Shell architecture

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/features/fulfillment/components/ServiceQueue.tsx`. No such component exists — the queue is fully inline in the lazy route file.
