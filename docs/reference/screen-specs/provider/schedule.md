# Provider Schedule

- Route: `/provider/schedule`
- Route group: `_authenticated._provider`
- Wrapper file: `apps/web-vite/app/routes/_authenticated._provider/provider/schedule/index.lazy.tsx`
- Primary screen entry: `apps/web-vite/app/components/schedule/pages/SchedulePageContent.tsx`
- Layout shell: `UniversalLayout persona="provider"`

## Purpose

Provider route for the shared schedule experience.

## Implementation Notes

- provider schedule uses the shared `SchedulePageContent` feature screen
- `UniversalLayout` applies the provider schedule overflow behavior for this route

## Related Docs

- [`../admin/schedule.md`](../admin/schedule.md)
