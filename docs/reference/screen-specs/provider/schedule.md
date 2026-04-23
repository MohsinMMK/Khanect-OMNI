# Provider Schedule

- Route: `/provider/schedule`
- Route group: `_authenticated._provider`
- Layout file: `apps/web-vite/app/routes/_authenticated._provider.tsx`
- Route file: `apps/web-vite/app/routes/_authenticated._provider.provider_.schedule.lazy.tsx`
- Primary screen entry: `SchedulePageContent` from `apps/web-vite/app/components/schedule/SchedulePageContent.tsx`
- Layout shell: `AppShell persona="provider"`

## Purpose

Provider route for the shared schedule experience.

## Implementation

The route is a thin wrapper (~12 lines):

```tsx
function ProviderSchedulePage() {
  return <SchedulePageContent surface="provider" defaultView="week" />;
}
```

- `pendingComponent` is `ContentSkeleton`
- The actual schedule UI lives in the shared `SchedulePageContent` component
- **Note:** the import path is `components/schedule/SchedulePageContent.tsx` — not `components/schedule/pages/SchedulePageContent.tsx`

## Related Docs

- [`../admin/schedule.md`](../admin/schedule.md)
