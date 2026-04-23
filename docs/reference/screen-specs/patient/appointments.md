# Patient Appointments Screen

- Route: `/(tabs)/appointments`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/appointments.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: schedule

## Purpose

Displays patient's appointment history with upcoming and past sections. Allows booking new appointments.

## Composition

- Header with title "Appointments"
- FAB button (+) to book new appointment
- Error banner (conditional)
- Loading state with ActivityIndicator
- FlatList with sections:
  - "Upcoming" header
  - Upcoming appointments list (or empty state)
  - "Past" header
  - Past appointments list (or empty state)

## Appointment Card

- Provider name (bold)
- Status badge (colored by status)
- Specialty
- Date/Time row (Calendar icon + date, Clock icon + time)
- Chevron right (decorative)

## Key Dependencies

- `expo-router` - Navigation
- `date-fns` - Date formatting
- `phosphor-react-native` - Icons (Plus, Calendar, Clock, CaretRight)
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useScheduleWindowQuery`, `useSetScheduleEventStatusMutation`, `ScheduleEvent`

## Status Colors

| Status | Background | Text |
|--------|------------|------|
| scheduled | yellow-100 | yellow-800 |
| confirmed | green-100 | green-800 |
| completed | gray-100 | gray-800 |
| cancelled | red-100 | red-800 |
| no_show | orange-100 | orange-800 |

## Navigation Notes

- Tab screen (part of main navigation)
- FAB (+) → `/booking`
- Appointment cards are tappable (triggers status confirmation mutation)

## Platform Considerations

- Uses FlatList for performance with long lists
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Appointments split into upcoming/past based on status and time
- Sorted by date (upcoming ascending, past descending)
- Uses `PAST_STATUSES` array to determine category
- Date formatting uses `date-fns` with patterns: 'EEE, MMM d' and 'h:mm a'
- Data fetched via `@khanect/data-layer` TanStack Query hooks with a mobile patient runtime

## Related Docs

- [`./booking.md`](./booking.md) - Book appointment flow
- [`./home.md`](./home.md) - Home screen with upcoming preview
