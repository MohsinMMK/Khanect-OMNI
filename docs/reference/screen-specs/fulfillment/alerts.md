# Fulfillment Alerts

- Route: `/alerts`
- Route group: `(fulfillment)`
- Wrapper file: `apps/web/src/app/(fulfillment)/alerts/page.tsx`
- Primary screen entry: inline route composition using `InventoryAlerts`
- Layout shell: `UniversalLayout persona="fulfillment"`

## Purpose

Fulfillment route for operational alert summaries and inventory warnings.

## Implementation Notes

- the header cards and inventory-warning section are route-local composition
- this route is separate from `/inventory` even though both reuse `InventoryAlerts`

## Related Docs

- [`./inventory.md`](./inventory.md)
