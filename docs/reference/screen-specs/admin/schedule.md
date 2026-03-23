# Admin Schedule

- Route: `/schedule`
- Route group: `(dashboard)`
- Wrapper file: `apps/web/src/app/(dashboard)/schedule/page.tsx`
- Primary screen entry: `apps/web/src/features/schedule/pages/SchedulePageContent.tsx`
- Layout shell: `UniversalLayout persona="admin"`

## Purpose

Shared schedule workspace reused across multiple personas, with the admin route acting as the hospital-wide schedule view.

## Key Dependencies

- `apps/web/src/features/schedule/components/ScheduleHeader.tsx`
- `apps/web/src/features/schedule/components/DayTimelineView.tsx`
- `apps/web/src/features/schedule/components/WeekTimelineView.tsx`
- `apps/web/src/features/schedule/components/MonthTimelineView.tsx`
- `apps/web/src/features/schedule/components/CurrentTimeIndicator.tsx`

## Implementation Notes

- `UniversalLayout` applies special overflow handling to `/schedule`
- this route uses the same `SchedulePageContent` component reused by provider, facilities, and fulfillment schedule pages
- schedule cards and statuses now follow semantic and chart-token guidance documented elsewhere in `docs/reference`

## Related Docs

- [`../provider/schedule.md`](../provider/schedule.md)
- [`../facilities/schedule.md`](../facilities/schedule.md)
- [`../fulfillment/schedule.md`](../fulfillment/schedule.md)
