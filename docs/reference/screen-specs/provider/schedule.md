# Provider Schedule

- Route: `/provider/schedule`
- Route group: `(provider)`
- Wrapper file: `apps/web/src/app/(provider)/provider/schedule/page.tsx`
- Primary screen entry: `apps/web/src/features/schedule/pages/SchedulePageContent.tsx`
- Layout shell: `UniversalLayout persona="provider"`

## Purpose

Provider route for the shared schedule experience.

## Implementation Notes

- provider schedule uses the shared `SchedulePageContent` feature screen
- `UniversalLayout` applies the provider schedule overflow behavior for this route

## Related Docs

- [`../admin/schedule.md`](../admin/schedule.md)
