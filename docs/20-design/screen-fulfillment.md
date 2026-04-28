# Fulfillment Screen Specs

> Route group: _authenticated._fulfillment | Shell: FulfillmentSidebar | Config: fulfillmentSidebarConfig | Sidebar: [`../left-sidebar.md`](../left-sidebar.md)


---

## Source: alerts.md

# Fulfillment Alerts

- Route: `/alerts`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route

## Purpose

Fulfillment route for operational alert summaries and inventory warnings. Displays summary stat cards (Low Stock, Expiring Soon, Expired) and a detailed alert list with acknowledge and adjust-stock actions.

## Page Composition

All composition lives inline in the lazy route file. There is **no** `InventoryAlerts` component.

### Header

```
h1 â€” "Operational Alerts"
p â€” "Critical warnings and system notifications for fulfillment operations"
```

### Summary Stat Cards

Three cards in a `grid gap-4 md:grid-cols-3`:

| Card | Count | Icon | Left border |
|------|-------|------|-------------|
| **Low Stock** | `lowStockCount` | `TrendUp` (warning, duotone) | `border-l-warning` |
| **Expiring Soon** | `expiringSoonCount` | `Warning` (info, duotone) | `border-l-info` |
| **Expired** | `expiredCount` | `WarningOctagon` (destructive, duotone) | `border-l-destructive` |

Each card: `flex items-center justify-between` with count (`text-2xl font-bold`) and subtitle.

### Alert List

`Card` > `CardContent` containing:

- Header: "All Alerts" (`text-lg font-semibold`)
- Empty state: `CheckCircle` icon + "All Clear" + descriptive text
- Alert rows: one per alert in `alertsResult.items`

**Alert Row:**
```
flex items-center justify-between py-3 px-4 rounded-lg border hover:bg-muted/50 transition-colors
```

- Left: type icon + title + subtitle (`type.replace("_", " ")` + date)
- Right: type `Badge` + "Adjust stock" button + "Acknowledge" button

Badge classes by type:
- `low_stock` â†’ `bg-warning/10 text-warning border border-warning/20`
- `expiring_soon` â†’ `bg-info/10 text-info border border-info/20`
- `expired` / `overdue` / `urgent_order` â†’ `bg-destructive/10 text-destructive border border-destructive/20`

### Actions

- **Adjust stock**: Opens `AdjustStockDialog` (from `components/fulfillment/AdjustStockDialog`) pre-filled with the inventory item linked to the alert.
- **Acknowledge**: Calls `useAcknowledgeAlertMutation(webRuntime)` with `{ id, status: "acknowledged" }`.

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

### Empty
When `alertsResult.items.length === 0`, the empty state shows a centered "All Clear" message.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.lazy.tsx` | Inline page component |
| `@khanect/data-layer` â€” `fulfillmentAlertsQueryOptions`, `fulfillmentInventoryQueryOptions`, `useAcknowledgeAlertMutation` | Data + mutations |
| `apps/web-vite/app/components/fulfillment/AdjustStockDialog.tsx` | Stock adjustment dialog |
| `@khanect/ui` â€” `Card`, `CardContent`, `Badge`, `Button` |
| `@/components/icons/phosphor` â€” `Warning`, `WarningOctagon`, `TrendUp`, `CheckCircle` |

## Related Docs

- [`./inventory.md`](./inventory.md)

> **Note:** Earlier specs incorrectly claimed this route reused an `InventoryAlerts` component. No such component exists â€” the alert page is fully inline.


---

## Source: fulfillment-board.md

# Fulfillment Board

- Route: `/fulfillment`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.tsx` (route definition + loader)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route
- Navigation source: `fulfillmentSidebarConfig` (fulfillment persona sidebar)

## Purpose

Primary command center for the fulfillment persona. Displays real-time operational KPIs across pharmacy, lab, diagnostic, and service order workflows. Hub for triaging pending queue items and active alerts before drilling into the Queue or Alerts sub-routes.

## Composition

All composition lives inline in the lazy route file. There is **no** `KanbanBoard` component.

### Page Layout Structure

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  Fulfillment Center                          [+ New Order]       â”‚
â”‚  Audit-first ops for pharmacy, lab & supply                      â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  Pending Queue   â”‚  Active Alerts   â”‚  Completed Today           â”‚  â† Stats Strip
â”‚  14              â”‚  3               â”‚  28                        â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  [All][Pharmacy][Lab][Diagnostic][Service]                       â”‚  â† Type filter pills
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  Recent Queue Items            â”‚  Active Alerts                  â”‚
â”‚  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€    â”‚  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€      â”‚
â”‚  â–[ðŸ’Š] Raza Ahmed Khan        â”‚  [ðŸ“¦] Paracetamol Low Stock      â”‚
â”‚    Paracetamol 500mg Ã— 20     â”‚     low_stock Â· 8m ago           â”‚
â”‚    [STAT][pharmacy] 5m ago    â”‚                                  â”‚
â”‚  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€    â”‚  [â€¼] Urgent: Insulin ICU         â”‚
â”‚  â–[ðŸ©¸] Fatima Malik           â”‚     urgent_order Â· 18m ago       â”‚
â”‚    CBC + Blood Culture        â”‚                                  â”‚
â”‚    [URGENT][lab] 12m ago      â”‚  [ðŸ•] Lab Report Overdue         â”‚
â”‚  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€    â”‚     overdue Â· 35m ago            â”‚
â”‚  View all queue â†’             â”‚  View all alerts â†’               â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

### Stats Strip

Three linked stat tiles rendered in a 3-column grid. Each tile navigates to its corresponding sub-route on click (wrapped in `Link` from `@tanstack/react-router`).

| Tile | Icon | Value Source | Nav Target | Alert State |
|------|------|-------------|-----------|-------------|
| **Pending Queue** | `ClipboardText` muted | `board.stats.queue_count` | `/queue` | â€” |
| **Active Alerts** | `Bell` muted/destructive | `board.stats.alert_count` | `/alerts` | Icon + count â†’ `text-destructive` when `> 0` |
| **Completed Today** | `CheckCircle` muted/success | `board.stats.completed_today` | `/fulfillment/schedule` | Icon + count â†’ `text-success` when `> 0` |

Tile anatomy:
```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  [icon bg]  Count                â”‚
â”‚             Label                â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```
- Icon container: `size-9 rounded-lg bg-muted` (default), `bg-destructive/10` when alerts stat, `bg-success/10` when completed stat
- Count: `text-xl font-semibold tabular-nums` â€” colored when non-zero for alert/complete
- Label: `text-xs text-muted-foreground`

### Type Filter Pills

Horizontal pill row above the queue panel. Filters `recent_queue` items by `type` field. Rendered as a `flex flex-wrap gap-1.5` of plain `<button>` elements with conditional active styling.

| Value | Label | Icon |
|-------|-------|------|
| `all` | All | â€” |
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
- **Footer link**: "View all queue â†’" â†’ `/queue`

**Queue Item Row Anatomy:**

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚â– [type icon bg]  Patient Name        [STAT badge]   â”‚  â† priority accent stripe (4px left border)
â”‚                  Descriptionâ€¦        [type badge]   â”‚
â”‚                  â± 5m ago                           â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

- **Priority accent stripe** (4px left border):
  - `stat` â†’ `border-l-4 border-l-destructive`
  - `urgent` â†’ `border-l-4 border-l-warning`
  - `routine` â†’ `border-l-4 border-l-border`

- **Type icon container** (`size-8 rounded-lg`):
  - `pharmacy` â†’ `bg-primary/10 text-primary` + `Package` icon
  - `lab` â†’ `bg-warning/10 text-warning` + `Drop` icon
  - `diagnostic` â†’ `bg-secondary text-secondary-foreground` + `Stethoscope` icon
  - `service` â†’ `bg-muted text-muted-foreground` + `Wrench` icon

- **Priority badge:**
  - `stat` â†’ `bg-destructive/10 text-destructive border-destructive/20` â€” label: "STAT"
  - `urgent` â†’ `bg-warning/10 text-warning border-warning/20` â€” label: "Urgent"
  - `routine` â†’ `variant="secondary"` â€” label: "Routine"

- **Type badge** (`variant="outline"`): "Pharmacy" / "Lab" / "Diagnostic" / "Service"
- **Time**: `Clock` icon + relative time string (e.g. "5m ago") in `text-muted-foreground`

Clicking a queue item opens the **Queue Item Detail Sheet**.

#### Alerts Panel (right)

- **Card header**: "Active Alerts" title + unresolved count badge
- **Alert rows**: up to 5 most recent unresolved alerts
- **Footer link**: "View all alerts â†’" â†’ `/alerts`

**Alert Row Anatomy:**

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  [severity icon bg]  Alert Title                    â”‚
â”‚                      type label Â· 8m ago            â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

- **Severity icon container** (`size-8 rounded-lg`):
  - `low_stock` â†’ `bg-warning/10 text-warning` + `Package` icon
  - `urgent_order` â†’ `bg-destructive/10 text-destructive` + `WarningOctagon` icon
  - `overdue` â†’ `bg-warning/10 text-warning` + `Clock` icon

- **Type label** (below title): human-readable: "Low Stock" / "Urgent Order" / "Overdue"
- **Time**: relative time string

### Queue Item Detail Sheet

Slides in from the right when a queue item is clicked. Width: `sm:max-w-[460px]`.

Content:
- **Header**: Patient name (title), description (subtitle)
- **Details grid**: Type (with icon), Status badge, Priority badge, Created time
- **Footer**: "Close" button (outline) + action button by status:
  - `pending` â†’ "Process Order" (primary)
  - `in_progress` â†’ "Mark Complete" (success-styled)
  - `completed` / `cancelled` â†’ "Close" only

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

- [`./queue.md`](./queue.md) â€” Queue sub-route spec
- [`./inventory.md`](./inventory.md) â€” Inventory sub-route spec
- [`./alerts.md`](./alerts.md) â€” Alerts sub-route spec
- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md) â€” Shell architecture
- [`../../spacing-and-layout/README.md`](../../spacing-and-layout/README.md) â€” Layout tokens and spacing

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/features/fulfillment/components/KanbanBoard.tsx`. No such component exists â€” the board is fully inline in the lazy route file.


---

## Source: inventory.md

# Fulfillment Inventory

- Route: `/inventory`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx` (page component)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route
- Primary screen entry: `FulfillmentInventoryTable` from `apps/web-vite/app/components/tables/fulfillment-inventory-table.tsx`

## Purpose

Inventory route for low-stock monitoring and inventory management. Displays the full inventory table with stock levels, reorder points, and expiry tracking.

## Page Composition

The lazy route is a thin wrapper:

```tsx
function FulfillmentInventoryPage() {
  return <FulfillmentInventoryTable />;
}
```

All table logic, columns, pagination, search, and data fetching live in the shared `FulfillmentInventoryTable` component.

## Implementation Notes

- The page delegates entirely to `components/tables/fulfillment-inventory-table`.
- **Not inline** â€” this is the only fulfillment route that uses a shared table component.
- Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/fulfillment/components/InventoryAlerts.tsx`. That component does not exist.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx` | Route wrapper |
| `apps/web-vite/app/components/tables/fulfillment-inventory-table.tsx` | Shared inventory table component |

## Related Docs

- [`./alerts.md`](./alerts.md) â€” Alerts sub-route spec


---

## Source: queue.md

# Fulfillment Queue

- Route: `/queue`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.queue.tsx` (route definition + loader)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.queue.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route
- Navigation source: `fulfillmentSidebarConfig` (fulfillment persona sidebar)
- Data: `fulfillmentQueueQueryOptions(webRuntime, tenantId)` â†’ `FulfillmentQueueResult`

## Purpose

Full list view of all fulfillment queue items across pharmacy, lab, diagnostic, and service types. Provides search, dual-axis filtering (status + type), and inline detail inspection via a slide-out sheet. Primary workhorse for fulfillment staff processing orders â€” unlike the board's 5-item preview, this page exposes the complete tenant queue.

## Composition

All composition lives inline in the lazy route file. There is **no** `ServiceQueue` component.

### Page Layout Structure

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  Fulfillment Queue                          [+ New Order]        â”‚
â”‚  Process and manage pharmacy, lab & service orders               â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  Total       â”‚  Pending     â”‚  In Progress â”‚  Completed Today   â”‚  â† Stats Strip
â”‚  42          â”‚  14          â”‚  6           â”‚  22                â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚  [ðŸ” Search patients, ordersâ€¦                                 ]  â”‚  â† Search input
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€  â”‚
â”‚  [All 42][Pending 14][In Progress 6][Completed 22][Cancelled 1] â”‚  â† Status pills
â”‚  [All][Pharmacy][Lab][Diagnostic][Service]                       â”‚  â† Type pills
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€  â”‚
â”‚  Queue Items                                     [42]            â”‚
â”‚  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€      â”‚
â”‚  â–[ðŸ’Š] Raza Ahmed Khan       [STAT][Pharmacy]    â— pending      â”‚
â”‚    Paracetamol 500mg Ã— 20 tabs â€” IP Bed 12   â± 5m ago          â”‚
â”‚  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€      â”‚
â”‚  â–[ðŸ©¸] Fatima Malik          [Urgent][Lab]  â— in_progress       â”‚
â”‚    CBC with differential + blood culture     â± 12m ago          â”‚
â”‚  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€      â”‚
â”‚  â–[ðŸ©»] Amna Hussain          [Routine][Diagnostic] â— pending   â”‚
â”‚    Portable chest X-ray â€” ICU Ward B         â± 45m ago          â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

### Stats Strip

Four informational stat tiles in a responsive grid (`grid gap-4 sm:grid-cols-2 lg:grid-cols-4`). Counts derived from the **full unfiltered item list** â€” they always reflect totals for the tenant, not the current filter state. No navigation links; stats are read-only on this page.

| Tile | Icon | Value Source | Color when > 0 |
|------|------|-------------|----------------|
| **Total** | `ClipboardText` | `items.length` | â€” (always muted) |
| **Pending** | `Clock` | count where `status === "pending"` | `text-warning` icon + value |
| **In Progress** | `User` | count where `status === "in_progress"` | `text-primary` icon + value |
| **Completed Today** | `CheckCircle` | count where `status === "completed"` | `text-success` icon + value |

Tile anatomy:
```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  [icon bg]  Count                â”‚
â”‚             Label                â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```
- Icon container: `size-9 rounded-lg bg-muted` (default), `bg-warning/10` / `bg-primary/10` / `bg-success/10` when count > 0
- Count: `text-xl font-semibold tabular-nums` â€” colored when the tile's semantic state is active
- Label: `text-xs text-muted-foreground`

### Search Input

Full-width `Input` with a leading `MagnifyingGlass` icon. Wrapped in a `relative` container.

- Placeholder: `"Search patients, ordersâ€¦"`
- `className="pl-9"` on `Input` to accommodate the icon
- Filters `filteredItems` client-side across `patient_name`, `description` (case-insensitive includes)
- No debounce required â€” filter runs synchronously against in-memory data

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
| `all` | All | â€” |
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
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚â– [type icon bg]  Patient Name                        â”‚  â† priority accent stripe (4px left border)
â”‚                  Descriptionâ€¦ (line-clamped Ã— 1)     â”‚
â”‚                  [STAT][Pharmacy][â— Pending] â± 5m   â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

- **Priority accent stripe** (4px left border):
  - `stat` â†’ `border-l-4 border-l-destructive`
  - `urgent` â†’ `border-l-4 border-l-warning`
  - `routine` â†’ `border-l-4 border-l-border`

- **Type icon container** (`size-8 rounded-lg`):
  - `pharmacy` â†’ `bg-primary/10 text-primary` + `Package` icon
  - `lab` â†’ `bg-warning/10 text-warning` + `Drop` icon
  - `diagnostic` â†’ `bg-secondary text-secondary-foreground` + `Stethoscope` icon
  - `service` â†’ `bg-muted text-muted-foreground` + `Wrench` icon

- **Priority badge:**
  - `stat` â†’ `bg-destructive/10 text-destructive border-destructive/20` â€” label: "STAT"
  - `urgent` â†’ `bg-warning/10 text-warning border-warning/20` â€” label: "Urgent"
  - `routine` â†’ `variant="secondary"` â€” label: "Routine"

- **Type badge** (`variant="outline"`): "Pharmacy" / "Lab" / "Diagnostic" / "Service"

- **Status badge:**
  - `pending` â†’ `variant="outline"` â€” label: "Pending"
  - `in_progress` â†’ `bg-primary/10 text-primary border-primary/20` â€” label: "In Progress"
  - `completed` â†’ `bg-success/10 text-success border-success/20` â€” label: "Completed"
  - `cancelled` â†’ `variant="destructive"` â€” label: "Cancelled"

- **Source type badge**: `QueueTypeBadge` from `components/fulfillment/QueueTypeBadge` (renders when `item.source_type` is present)

- **Time**: `<time dateTime={isoStr}>{timeAgo(isoStr)}</time>` in `text-[11px] text-muted-foreground`

Clicking a row opens the **Queue Item Detail Sheet**.

### Queue Item Detail Sheet

Slides in from the right. Width: `sm:max-w-[460px]`.

Content:
- **Header** (`SheetHeader`): Patient name (`SheetTitle`), description (`SheetDescription`)
- **Details grid** (`grid grid-cols-2 gap-3`): Type (icon + label), Status badge, Priority badge, Received time
- **Footer** (`SheetFooter`): "Close" (outline) + action button by status:
  - `pending` â†’ "Process Order" (primary) â€” calls `updateQueueItemStatus.mutate({ id, status: "in_progress" })`
  - `in_progress` â†’ "Mark Complete" (success-styled className) â€” calls `updateQueueItemStatus.mutate({ id, status: "completed" })`
  - `completed` / `cancelled` â†’ "Close" only

Status mutations use `useUpdateQueueItemStatusMutation(webRuntime)` from `@khanect/data-layer`.

## Screen States

### Loading
`ContentSkeleton` via TanStack Router's `pendingComponent` on the route.

### Empty / Demo Mode
When `queueResult.items.length === 0`, render `DEMO_QUEUE` with 10 realistic items. Keeps the UI functional in dev environments where Supabase tables have no seed data.

Demo data characteristics:
- 5 pending: pharmacy(STAT), pharmacy(urgent), lab(urgent), diagnostic(routine), service(urgent)
- 2 in_progress: lab(urgent), pharmacy(routine)
- 2 completed: pharmacy(routine), lab(routine) â€” older timestamps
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

- [`./fulfillment-board.md`](./fulfillment-board.md) â€” Board overview spec
- [`./alerts.md`](./alerts.md) â€” Alerts sub-route spec
- [`./inventory.md`](./inventory.md) â€” Inventory sub-route spec
- [`../../reference-map/layout-and-shell.md`](../../reference-map/layout-and-shell.md) â€” Shell architecture

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/features/fulfillment/components/ServiceQueue.tsx`. No such component exists â€” the queue is fully inline in the lazy route file.


---

## Source: README.md

# Fulfillment Screens

Verified against `apps/web-vite/app/routes/_authenticated._fulfillment.*`.

## Persona Scope

- route group: `_authenticated._fulfillment`
- layout file: `apps/web-vite/app/routes/_authenticated._fulfillment.tsx`
- shell: `AppShell persona="fulfillment"`
- sidebar: `FulfillmentSidebar` (from `components/shell/FulfillmentSidebar.tsx`)
- right drawer: not rendered for the fulfillment persona

## Route Inventory

| Route | Lazy route file | Primary screen entry | Page type | Doc status |
| --- | --- | --- | --- | --- |
| `/fulfillment` | `_authenticated._fulfillment.fulfillment.lazy.tsx` | inline `FulfillmentBoardPage` | inline | documented |
| `/queue` | `_authenticated._fulfillment.queue.lazy.tsx` | inline `FulfillmentQueuePage` | inline | documented |
| `/inventory` | `_authenticated._fulfillment.inventory.lazy.tsx` | `FulfillmentInventoryTable` from `components/tables/fulfillment-inventory-table` | shared component | documented |
| `/alerts` | `_authenticated._fulfillment.alerts.lazy.tsx` | inline `FulfillmentAlertsPage` | inline | documented |
| `/fulfillment/schedule` | `_authenticated._fulfillment.fulfillment.schedule.lazy.tsx` | inline `FulfillmentSchedulePage` | inline | documented |
| `/fulfillment/settings` | `_authenticated._fulfillment.fulfillment.settings.lazy.tsx` | inline `FulfillmentSettingsPage` | inline | documented |
| `/requisitions` | `_authenticated._fulfillment.requisitions.lazy.tsx` | inline `WardRequisitionsPage` | inline | documented |

## Notes

- All fulfillment routes are TanStack Router flat files in `apps/web-vite/app/routes/`.
- Nearly all pages are inline in their lazy route files â€” only inventory delegates to a shared table component.
- There is no `features/fulfillment/` directory. No `KanbanBoard`, `ServiceQueue`, `InventoryAlerts`, or `PriorityAlert` components exist as claimed in older specs.
- The `/requisitions` route is a ward medication/supply request form and was not documented in earlier specs.

## Screen Docs

- [`fulfillment-board.md`](./fulfillment-board.md)
- [`queue.md`](./queue.md)
- [`inventory.md`](./inventory.md)
- [`alerts.md`](./alerts.md)
- [`schedule.md`](./schedule.md)
- [`settings.md`](./settings.md)
- [`requisitions.md`](./requisitions.md)


---

## Source: requisitions.md

# Fulfillment Requisitions

- Route: `/requisitions`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.requisitions.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.requisitions.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route

## Purpose

Ward requisition form for requesting medications and supplies. Fulfillment staff (or ward staff with fulfillment access) can submit requisitions that enter the fulfillment queue.

## Page Composition

All composition lives inline in the lazy route file.

### Header

```
h1 â€” "Ward Requisitions"
p â€” "Request medications and supplies for a ward or bed"
[Request medication] â€” scroll-to-form button
```

### Requisition Form

`Card` with `id="requisition-form"` containing a TanStack Form (`@tanstack/react-form`):

| Field | Type | Label | Default |
|-------|------|-------|---------|
| `wardName` | text | Ward | "" |
| `bedName` | text | Bed | "" |
| `itemName` | text | Search medication or supply | "" |
| `sku` | text | SKU | "" |
| `quantity` | number | Quantity | 1 |
| `urgency` | select | Urgency | "routine" |
| `notes` | text | Notes | "" |

Urgency options: Routine, Urgent, STAT.

### Submission

- Submit button: `Button type="submit"` with loading state (`createQueueItemMutation.isPending`)
- On success: `toast.success("Request sent to pharmacy")` + `form.reset()`
- On error: `toast.error("Failed to send request")`
- Creates a queue item via `useCreateQueueItemMutation(webRuntime)` with `type: "requisition"`

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

### Submitting
Button shows "Sendingâ€¦" while mutation is pending.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.requisitions.lazy.tsx` | Inline page component |
| `@tanstack/react-form` | Form state management |
| `@khanect/data-layer` â€” `useCreateQueueItemMutation` | Requisition creation |
| `@khanect/ui` â€” `Card`, `CardHeader`, `CardTitle`, `CardContent`, `Button`, `Input`, `Label`, `NativeSelect` |
| `sonner` â€” Toast notifications |

## Related Docs

- [`./queue.md`](./queue.md) â€” Fulfillment queue (where requisitions appear)


---

## Source: schedule.md

# Fulfillment Schedule

- Route: `/fulfillment/schedule`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route

## Purpose

Fulfillment route for the daily schedule view. Displays today's pharmacy, lab, and service appointments in a chronological list.

## Page Composition

All composition lives inline in the lazy route file. There is **no** shared `SchedulePageContent` component.

### Header

```
h1 â€” "Fulfillment Schedule"
p â€” "Daily schedule for pharmacy, lab, and service appointments"
```

### Warning Banner

`Alert` with `AlertDescription` shown when `scheduleResult.warning` is non-empty.

### Today's Schedule Card

`Card` > `CardContent` containing:

- Header: `Calendar` icon + "Today's Schedule" (`text-lg font-semibold`)
- Event list or empty state

**Event Row:**
```
flex items-start gap-4 border-b py-3 last:border-0
```

- Time column: `Clock` icon + formatted time (`min-w-[100px]`)
- Content: Patient ID (truncated) + reason
- Status `Badge` on the right:
  - `completed` â†’ `variant="secondary"`
  - `cancelled` â†’ `variant="destructive"`
  - `confirmed` â†’ `variant="default"`
  - default â†’ `variant="outline"`

### Empty State

`p` â€” "No scheduled events for today" (`text-sm text-muted-foreground`)

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.lazy.tsx` | Inline page component |
| `@khanect/data-layer` â€” `scheduleWindowQueryOptions` | Daily schedule data |
| `@khanect/ui` â€” `Card`, `CardContent`, `Badge`, `Alert`, `AlertDescription` |
| `@/components/icons/phosphor` â€” `Calendar`, `Clock` |

## Related Docs

- [`../admin/schedule.md`](../admin/schedule.md)

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/schedule/pages/SchedulePageContent.tsx`. That component does not exist â€” the schedule page is fully inline in the lazy route file.


---

## Source: settings.md

# Fulfillment Settings

- Route: `/fulfillment/settings`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.lazy.tsx` (page component â€” **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route

## Purpose

Fulfillment route for operational configuration. Displays read-only settings cards for general, notifications, permissions, and team information.

## Page Composition

All composition lives inline in the lazy route file. There is **no** shared `SettingsPageContent` component.

### Header

```
h1 â€” "Fulfillment Settings"
p â€” "Configure pharmacy, lab, and service fulfillment preferences"
```

### Settings Cards (grid gap-4 md:grid-cols-2)

Four cards, each with an icon header and key/value rows:

| Card | Icon | Settings |
|------|------|----------|
| **General** | `Gear` | Working Hours, Timezone, Default Priority |
| **Notifications** | `Bell` | Email Alerts, SMS Alerts, Push Notifications |
| **Permissions** | `Shield` | Allow Self-Assignment, Require Approval For |
| **Team** | `Users` | Active Staff, On-Call Staff |

Card structure:
```
rounded-xl border bg-card p-6 shadow-sm
  header: icon + title (text-lg font-semibold)
  rows: flex justify-between py-2 border-b last:border-0
    left: text-sm text-muted-foreground (setting name)
    right: text-sm font-medium (setting value)
```

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.settings.lazy.tsx` | Inline page component |
| `@khanect/ui` â€” `Card`-like structure with semantic divs |
| `@/components/icons/phosphor` â€” `Gear`, `Bell`, `Shield`, `Users` |

## Related Docs

- [`../admin/settings.md`](../admin/settings.md)

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/settings/pages/SettingsPageContent.tsx`. That component does not exist â€” the settings page is fully inline in the lazy route file.
