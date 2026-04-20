# Fulfillment Screens

Verified against `apps/web-vite/app/app/(fulfillment)` and the shared fulfillment shell.

## Persona Scope

- route group: `(fulfillment)`
- layout file: `apps/web-vite/app/app/(fulfillment)/layout.tsx`
- shell: `UniversalLayout persona="fulfillment"`
- sidebar config: `fulfillmentSidebarConfig`
- right drawer: not rendered by `UniversalLayout`, even though the drawer component contains fulfillment billing logic

## Route Inventory

| Route | Wrapper file | Primary screen entry | Owning feature | Doc status |
| --- | --- | --- | --- | --- |
| `/fulfillment` | `apps/web-vite/app/app/(fulfillment)/fulfillment/page.tsx` | `apps/web-vite/app/features/fulfillment/components/KanbanBoard.tsx` | fulfillment | documented |
| `/queue` | `apps/web-vite/app/app/(fulfillment)/queue/page.tsx` | `apps/web-vite/app/features/fulfillment/components/ServiceQueue.tsx` | fulfillment | documented |
| `/inventory` | `apps/web-vite/app/app/(fulfillment)/inventory/page.tsx` | `apps/web-vite/app/features/fulfillment/components/InventoryAlerts.tsx` plus inline placeholder table | fulfillment | documented |
| `/alerts` | `apps/web-vite/app/app/(fulfillment)/alerts/page.tsx` | inline route composition with cards and `InventoryAlerts` | fulfillment | documented |
| `/fulfillment/schedule` | `apps/web-vite/app/app/(fulfillment)/fulfillment/schedule/page.tsx` | `apps/web-vite/app/features/schedule/pages/SchedulePageContent.tsx` | schedule | documented |
| `/fulfillment/settings` | `apps/web-vite/app/app/(fulfillment)/fulfillment/settings/page.tsx` | `apps/web-vite/app/features/settings/pages/SettingsPageContent.tsx` | settings | documented |

## Screen Docs

- [`fulfillment-board.md`](./fulfillment-board.md)
- [`queue.md`](./queue.md)
- [`inventory.md`](./inventory.md)
- [`alerts.md`](./alerts.md)
- [`schedule.md`](./schedule.md)
- [`settings.md`](./settings.md)
