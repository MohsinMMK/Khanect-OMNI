# Facilities Schedule

- Route: `/facilities/schedule`
- Route group: `_authenticated._facilities`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.lazy.tsx` (page component — **inline**)
- Layout shell: `AppShell persona="facilities"` via `_authenticated._facilities.tsx` layout route

## Purpose

Facilities route for the weekly schedule view. Displays shift assignments and scheduled events in a 7-day calendar grid.

## Page Composition

All composition lives inline in the lazy route file.

### Header

```
h1 — "Schedule"
p — "Weekly schedule and shift assignments"
```

### Warning Banner

`Alert` with `WarningCircle` icon shown when `data.warning` is non-empty.

### Weekly Calendar Grid

Rendered inside a `Card` > `CardContent`:

- Week range header: `Calendar` icon + `weekStart.toLocaleDateString()` — `weekEnd.toLocaleDateString()`
- Event count: `data.events.length` events
- 7-column grid (`grid grid-cols-7 gap-4`) with day names (Sun–Sat)
- Each day column shows events sorted by time

### Event Card

Each event renders as a rounded box with status-based styling:

| Status | Classes |
|--------|---------|
| `completed` | `border border-border bg-muted/40` |
| `cancelled` | `border border-destructive/20 bg-destructive/5` |
| default | `border border-primary/20 bg-primary/5` |

Content:
- `event.reason || "Appointment"` — truncated, `font-medium text-xs`
- `Clock` icon + formatted time
- `User` icon + "Patient" (if `patientId` present)
- `Badge` with status label

### Empty Day

`No events` — `text-xs text-muted-foreground py-4`

## Screen States

### Loading
`ContentSkeleton` via route `pendingComponent`.

### Empty
When `data.events.length === 0`, all 7 day columns show the empty day state.

## Key Dependencies

| File | Purpose |
|------|---------|
| `apps/web-vite/app/routes/_authenticated._facilities.facilities.schedule.lazy.tsx` | Inline page component |
| `@khanect/data-layer` — `scheduleWindowQueryOptions` | Weekly schedule data |
| `@khanect/ui` — `Card`, `CardContent`, `Badge`, `Alert`, `AlertDescription` |
| `@/components/icons/phosphor` — `Calendar`, `Clock`, `User`, `WarningCircle` |

## Related Docs

- [`../admin/schedule.md`](../admin/schedule.md)
- [`../../10-shadcn-compliance.md`](../../10-shadcn-compliance.md)

> **Note:** Earlier specs incorrectly claimed this route used `apps/web-vite/app/components/schedule/pages/SchedulePageContent.tsx`. That component does not exist — the schedule page is fully inline in the lazy route file.
