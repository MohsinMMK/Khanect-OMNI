# Admin Schedule

- Route: `/schedule`
- Route group: `_authenticated/_admin`
- Route files:
  - `apps/web-vite/app/routes/_authenticated._admin.schedule.tsx` (route definition)
  - `apps/web-vite/app/routes/_authenticated._admin.schedule.lazy.tsx` (inline `SchedulePage`)
- Primary screen entry: `apps/web-vite/app/components/schedule/SchedulePageContent.tsx`
- Layout shell: `AdminSidebar` shell

## Purpose

Shared schedule workspace reused across multiple personas, with the admin route acting as the hospital-wide schedule view.

## Key Dependencies

- `apps/web-vite/app/components/schedule/SchedulePageContent.tsx`
- `apps/web-vite/app/components/schedule/ScheduleHeader.tsx`
- `apps/web-vite/app/components/schedule/DayTimelineView.tsx`
- `apps/web-vite/app/components/schedule/WeekTimelineView.tsx`
- `apps/web-vite/app/components/schedule/MonthTimelineView.tsx`
- `apps/web-vite/app/components/schedule/CurrentTimeIndicator.tsx`
- `apps/web-vite/app/components/schedule/ScheduleStats.tsx`
- `apps/web-vite/app/components/schedule/AppointmentDetailSheet.tsx`

## Implementation Notes

- The admin shell applies special overflow handling to `/schedule`
- The route defines `SchedulePage` inline which simply renders `<SchedulePageContent />`
- This route uses the same `SchedulePageContent` component reused by provider, facilities, and fulfillment schedule pages
- Schedule cards and statuses now follow semantic and chart-token guidance documented elsewhere in `docs/reference`

## Related Docs

- [`../provider/schedule.md`](../provider/schedule.md)
- [`../facilities/schedule.md`](../facilities/schedule.md)
- [`../fulfillment/schedule.md`](../fulfillment/schedule.md)
