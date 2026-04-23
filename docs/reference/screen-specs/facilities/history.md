# Facilities History

- Route: `/facilities/history`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.lazy.tsx` (page component)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route
- Primary screen entry: `FacilitiesHistoryTable` from `apps/web-vite/app/components/tables/facilities-history-table.tsx`

## Purpose

Facilities history route for completed and cancelled jobs.

## Page Composition

The lazy route is a thin wrapper:

```tsx
function FacilitiesHistoryPage() {
  return <FacilitiesHistoryTable />;
}
```

All table logic, columns, pagination, and data fetching live in the shared `FacilitiesHistoryTable` component.

## Implementation Notes

- The page delegates entirely to `components/tables/facilities-history-table`.
- Status badge styling in the table should be treated as the live implementation, even though the data source may include demo content.
- **Not inline** — this is one of the few facilities routes that uses a shared table component.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.history.lazy.tsx` | Route wrapper |
| `apps/web-vite/app/components/tables/facilities-history-table.tsx` | Shared table component |

## Related Docs

- [`./my-jobs.md`](./my-jobs.md)
