# Staff Tasks Screen

- Route: `/(tabs)/tasks`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/tasks.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: tasks

## Purpose

Task management for clinical staff. Shows assigned tasks with priority filtering and status actions.

## Composition

- Header with title "Tasks" and subtitle "Your assigned tasks"
- Filter pills (All Active, Pending, In Progress)
- Task list (FlatList)
- `ScanFAB` floating action button

## Task Card

- Title (bold, 1 line max)
- Priority badge (colored: urgent/red, high/orange, medium/yellow, low/gray)
- Description (2 lines max, optional)
- Due time (relative: "5m", "2h", or date)
- Status action buttons (Start/Complete)

## Key Dependencies

- `expo-router` - Navigation
- `react-native` - FlatList, RefreshControl
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useTasksListQuery`, `Task`
- `../../lib/api` - `updateTaskStatus`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/ScanFAB` - floating scan action button

## Priority Colors

| Priority | Background | Text |
|----------|------------|------|
| urgent | red-100 | red-700 |
| high | orange-100 | orange-700 |
| medium | yellow-100 | yellow-700 |
| low | gray-100 | gray-700 |

## Status Flow

```
pending → in_progress → completed
   ↓
cancelled (not implemented)
```

## Navigation Notes

- Tab screen (part of main navigation)
- No detail screen (actions inline)
- Scan access via `ScanFAB` floating button

## Platform Considerations

- Uses FlatList for performance
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Filters: 'all', 'pending', 'in_progress'
- API fetches with status param
- Due time formatted relatively:
  - `< 0`: "Xm ago"
  - `< 60m`: "Xm"
  - `< 24h`: "Xh"
  - `>= 24h`: date string
- Status update triggers refresh via `updateTaskStatus` then `refetch`
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./schedule.md`](./schedule.md) - Schedule with task events
- [`./patient-detail.md`](./patient-detail.md) - Patient-specific tasks
