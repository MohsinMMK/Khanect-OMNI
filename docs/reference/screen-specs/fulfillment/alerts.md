# Fulfillment Alerts

- Route: `/alerts`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.alerts.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route

## Purpose

Fulfillment route for operational alert summaries and inventory warnings. Displays summary stat cards (Low Stock, Expiring Soon, Expired) and a detailed alert list with acknowledge and adjust-stock actions.

## Page Composition

All composition lives inline in the lazy route file. There is **no** `InventoryAlerts` component.

### Header

```
h1 — "Operational Alerts"
p — "Critical warnings and system notifications for fulfillment operations"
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
- `low_stock` → `bg-warning/10 text-warning border border-warning/20`
- `expiring_soon` → `bg-info/10 text-info border border-info/20`
- `expired` / `overdue` / `urgent_order` → `bg-destructive/10 text-destructive border border-destructive/20`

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
| `@khanect/data-layer` — `fulfillmentAlertsQueryOptions`, `fulfillmentInventoryQueryOptions`, `useAcknowledgeAlertMutation` | Data + mutations |
| `apps/web-vite/app/components/fulfillment/AdjustStockDialog.tsx` | Stock adjustment dialog |
| `@khanect/ui` — `Card`, `CardContent`, `Badge`, `Button` |
| `@/components/icons/phosphor` — `Warning`, `WarningOctagon`, `TrendUp`, `CheckCircle` |

## Related Docs

- [`./inventory.md`](./inventory.md)

> **Note:** Earlier specs incorrectly claimed this route reused an `InventoryAlerts` component. No such component exists — the alert page is fully inline.
