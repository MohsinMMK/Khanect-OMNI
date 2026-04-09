# Admin Schedule

- Route: `/schedule`
- Route group: `_authenticated._admin`
- Wrapper file: `apps/web-vite/src/routes/_authenticated._admin.schedule.lazy.tsx`
- Primary screen entry: `apps/web-vite/src/components/schedule/SchedulePageContent.tsx`
- Layout shell: `AdminSidebar` shell

## Purpose

Shared schedule workspace reused across multiple personas, with the admin route acting as the hospital-wide schedule view.

## Key Dependencies

- `apps/web-vite/src/components/schedule/ScheduleHeader.tsx`
- `apps/web-vite/src/components/schedule/DayTimelineView.tsx`
- `apps/web-vite/src/components/schedule/WeekTimelineView.tsx`
- `apps/web-vite/src/components/schedule/MonthTimelineView.tsx`
- `apps/web-vite/src/components/schedule/CurrentTimeIndicator.tsx`

## Implementation Notes

- the admin shell applies special overflow handling to `/schedule`
- this route uses the same `SchedulePageContent` component reused by provider, facilities, and fulfillment schedule pages
- schedule cards and statuses now follow semantic and chart-token guidance documented elsewhere in `docs/reference`

## Related Docs

- [`../provider/schedule.md`](../provider/schedule.md)
- [`../facilities/schedule.md`](../facilities/schedule.md)
- [`../fulfillment/schedule.md`](../fulfillment/schedule.md)
