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
- Nearly all pages are inline in their lazy route files — only inventory delegates to a shared table component.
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
