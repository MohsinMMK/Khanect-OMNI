# Fulfillment Inventory

- Route: `/inventory`
- Route group: `_authenticated._fulfillment`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._fulfillment/inventory/index.lazy.tsx`
- Primary screen entry: `apps/web-vite/app/components/fulfillment/components/InventoryAlerts.tsx`
- Layout shell: `UniversalLayout persona="fulfillment"`

## Purpose

Inventory route for low-stock monitoring and future inventory-table work.

## Implementation Notes

- the page is partly feature-backed and partly placeholder content
- the "All Inventory" section is still a route-level placeholder, not a real inventory table implementation

## Related Docs

- [`./alerts.md`](./alerts.md)
