# Patient Booking Screen

- Route: `/booking`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/booking.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: schedule

## Purpose

Allows patients to book new appointments by entering provider ID, date, time, and reason.

## Composition

- Header with title "Book Appointment"
- Subtitle "Create a new schedule event"
- Error banner (conditional)
- Form fields (in card):
  - Provider ID (text input)
  - Date YYYY-MM-DD (text input)
  - Time HH:mm (text input)
  - Reason optional (multiline text input)
- Book button (primary)
- Cancel button (text)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `date-fns` - Date formatting (for defaults)
- `react-native-safe-area-context` - SafeAreaView
- `../lib/api` - `createScheduleEvent`

## Validation Rules

- Provider ID required (trimmed)
- Date format: `YYYY-MM-DD`
- Time format: `HH:mm`
- Combined date/time must be valid Date

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Home quick action or Appointments FAB
- Success → `router.replace('/appointments')`
- Cancel → `router.back()`

## Platform Considerations

- `keyboardShouldPersistTaps="handled"` on ScrollView
- SafeAreaView for notch handling
- Form in card with border styling

## Implementation Notes

- Default date/time is tomorrow at current hour
- Uses inline styles for inputs (border, rounded, padding)
- Loading state shows ActivityIndicator in button
- Error shown in red banner above form

## Related Docs

- [`./appointments.md`](./appointments.md) - Appointments list (destination)
- [`./home.md`](./home.md) - Home with book quick action
