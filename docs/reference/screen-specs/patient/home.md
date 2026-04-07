# Patient Home Screen

- Route: `/(tabs)/index`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/index.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: dashboard

## Purpose

Primary landing surface for patients after authentication. Provides quick actions, upcoming appointment preview, health stats, and access to voice assistant.

## Composition

- Welcome header with user's name
- Quick Actions (2-column grid):
  - Book Appointment (primary CTA, blue bg)
  - View Records (secondary, gray bg)
- Upcoming Appointment card (if any)
- Stats row (2-column):
  - Visits this month
  - Active prescriptions
- Health Tip card
- Floating VoiceButton (fixed position)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `@phosphor-icons/react` - Icons (Calendar, FileText, Pill, Stethoscope, Clock, MapPin, Lightbulb)
- `react-native-safe-area-context` - SafeAreaView
- `../../stores/authStore` - User data
- `../../components/voice/VoiceButton` - Voice assistant FAB

## Navigation Notes

- Default route after login
- Quick action "Book" → `/booking`
- Quick action "View Records" → `/(tabs)/records`
- Upcoming appointment card is display-only (no tap action)
- VoiceButton floats above all content, opens `/voice-call`

## Platform Considerations

- Uses `SafeAreaView` for notch handling
- ScrollView with `showsVerticalScrollIndicator={false}`
- Pull-to-refresh enabled (placeholder implementation)
- VoiceButton positioned with absolute positioning

## Implementation Notes

- User name pulled from `user?.user_metadata?.full_name`
- Upcoming appointment is hardcoded/mock data
- Stats are static (3 visits, 5 prescriptions)
- Health tip is static content
- VoiceButton uses dynamic import to gate LiveKit on web

## Related Docs

- [`./appointments.md`](./appointments.md) - Appointments list
- [`./records.md`](./records.md) - Medical records
- [`./booking.md`](./booking.md) - Book appointment flow
- [`./voice-call.md`](./voice-call.md) - Voice call screen
