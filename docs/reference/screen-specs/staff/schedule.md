# Staff Schedule Screen

- Route: `/(tabs)/schedule`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/schedule.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: schedule

## Purpose

Daily schedule/timeline for clinical staff. Shows today's appointments and tasks in chronological order.

## Composition

- Header with title "Schedule" and `ScanHeaderIcon`
- Subtitle "Today's timeline"
- Error banner (conditional)
- Loading state
- Empty state
- Timeline grouped by time

## Event Card

- Title (bold)
- Status (uppercase, colored)
- Time range
- Notes (optional)

## Key Dependencies

- `expo-router` - Navigation
- `react-native` - ScrollView, RefreshControl
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useScheduleWindowQuery`, `ScheduleEvent`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/ScanHeaderIcon` - header scan action

## Status Colors

| Status | Text Color |
|--------|------------|
| completed | green-700 |
| in_progress, confirmed | blue-700 |
| cancelled, no_show | red-700 |
| default | yellow-700 |

## Navigation Notes

- Tab screen (part of main navigation)
- Events currently display-only (no tap action)
- Scan access via `ScanHeaderIcon` in header

## Platform Considerations

- Uses ScrollView (typically < 50 items per day)
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Fetches today's events only (00:00:00 to 23:59:59)
- Includes tasks via `include_tasks: true`
- Sorted chronologically by start time
- Grouped by formatted time label (e.g., "9:00 AM")
- Time formatting: `toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })`

## Related Docs

- [`./tasks.md`](./tasks.md) - Task management
- [`../patient/appointments.md`](../patient/appointments.md) - Patient appointments view
