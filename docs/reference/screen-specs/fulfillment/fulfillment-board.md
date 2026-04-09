# Fulfillment Board

- Route: `/fulfillment`
- Route group: `_authenticated._fulfillment`
- Wrapper file: `apps/web-vite/src/routes/_authenticated._fulfillment/fulfillment/index.lazy.tsx`
- Primary screen entry: `apps/web-vite/src/components/fulfillment/components/KanbanBoard.tsx`
- Layout shell: `UniversalLayout persona="fulfillment"`

## Purpose

Main fulfillment board for the Kanban-based service workflow.

## Key Dependencies

- `apps/web-vite/src/components/fulfillment/components/KanbanBoard.tsx`
- `apps/web-vite/src/components/fulfillment/components/KanbanCard.tsx`
- `apps/web-vite/src/components/fulfillment/components/KanbanColumn.tsx`
- `apps/web-vite/src/components/fulfillment/lib/board-domain.ts`
- `apps/web-vite/src/components/fulfillment/lib/board-adapter.ts`

## Implementation Notes

- fulfillment board is one of the stronger feature-owned screens in the current app
- unlike admin/provider, fulfillment does not currently render the shared right drawer from `UniversalLayout`

## Related Docs

- [`./queue.md`](./queue.md)
- [`./inventory.md`](./inventory.md)
