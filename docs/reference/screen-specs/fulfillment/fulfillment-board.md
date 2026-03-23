# Fulfillment Board

- Route: `/fulfillment`
- Route group: `(fulfillment)`
- Wrapper file: `apps/web/src/app/(fulfillment)/fulfillment/page.tsx`
- Primary screen entry: `apps/web/src/features/fulfillment/components/KanbanBoard.tsx`
- Layout shell: `UniversalLayout persona="fulfillment"`

## Purpose

Main fulfillment board for the Kanban-based service workflow.

## Key Dependencies

- `apps/web/src/features/fulfillment/components/KanbanBoard.tsx`
- `apps/web/src/features/fulfillment/components/KanbanCard.tsx`
- `apps/web/src/features/fulfillment/components/KanbanColumn.tsx`
- `apps/web/src/features/fulfillment/lib/board-domain.ts`
- `apps/web/src/features/fulfillment/lib/board-adapter.ts`

## Implementation Notes

- fulfillment board is one of the stronger feature-owned screens in the current app
- unlike admin/provider, fulfillment does not currently render the shared right drawer from `UniversalLayout`

## Related Docs

- [`./queue.md`](./queue.md)
- [`./inventory.md`](./inventory.md)
