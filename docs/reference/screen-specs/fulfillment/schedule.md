# Fulfillment Schedule

- Route: `/fulfillment/schedule`
- Route group: `_authenticated._fulfillment`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="fulfillment"` via `_authenticated._fulfillment.tsx` layout route

## Purpose

Fulfillment route for the daily schedule view. Displays today's pharmacy, lab, and service appointments in a chronological list.

## Page Composition

All composition lives inline in the lazy route file. There is **no** shared `SchedulePageContent` component.

### Header

```
h1 — "Fulfillment Schedule"
p — "Daily schedule for pharmacy, lab, and service appointments"
```

### Warning Banner

`Alert` with `AlertDescription` shown when `scheduleResult.warning` is non-empty.

### Today's Schedule Card

`Card` > `CardContent` containing:

- Header: `Calendar` icon + "Today's Schedule" (`text-lg font-semibold`)
- Event list or empty state

**Event Row:**
```
flex items-start gap-4 border-b py-3 last:border-0
```

- Time column: `Clock` icon + formatted time (`min-w-[100px]`)
- Content: Patient ID (truncated) + reason
- Status `Badge` on the right:
  - `completed` → `variant="secondary"`
  - `cancelled` → `variant="destructive"`
  - `confirmed` → `variant="default"`
  - default → `variant="outline"`

### Empty State

`p` — "No scheduled events for today" (`text-sm text-muted-foreground`)

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._fulfillment.fulfillment.schedule.lazy.tsx` | Inline page component |
| `@khanect/data-layer` — `scheduleWindowQueryOptions` | Daily schedule data |
| `@khanect/ui` — `Card`, `CardContent`, `Badge`, `Alert`, `AlertDescription` |
| `@/components/icons/phosphor` — `Calendar`, `Clock` |

## Related Docs

- [`../admin/schedule.md`](../admin/schedule.md)

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/schedule/pages/SchedulePageContent.tsx`. That component does not exist — the schedule page is fully inline in the lazy route file.
