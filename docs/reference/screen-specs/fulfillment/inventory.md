# Fulfillment Inventory

- Route: `/inventory`
- Route group: `(fulfillment)`
- Wrapper file: `apps/web/src/app/(fulfillment)/inventory/page.tsx`
- Primary screen entry: `apps/web/src/features/fulfillment/components/InventoryAlerts.tsx`
- Layout shell: `UniversalLayout persona="fulfillment"`

## Purpose

Inventory route for low-stock monitoring and future inventory-table work.

## Implementation Notes

- the page is partly feature-backed and partly placeholder content
- the "All Inventory" section is still a route-level placeholder, not a real inventory table implementation

## Related Docs

- [`./alerts.md`](./alerts.md)
