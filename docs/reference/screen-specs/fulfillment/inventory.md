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
- **Not inline** — this is the only fulfillment route that uses a shared table component.
- Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/fulfillment/components/InventoryAlerts.tsx`. That component does not exist.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.inventory.lazy.tsx` | Route wrapper |
| `apps/web-vite/app/components/tables/fulfillment-inventory-table.tsx` | Shared inventory table component |

## Related Docs

- [`./alerts.md`](./alerts.md) — Alerts sub-route spec
