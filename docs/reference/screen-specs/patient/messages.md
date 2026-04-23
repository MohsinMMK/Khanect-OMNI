# Patient Messages Screen

- Route: `/(tabs)/care/messages`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/care/messages.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/care/_layout.tsx`
- Navigation type: `stack` (within Care tab)
- Owning feature: notifications

## Purpose

Displays patient notifications and messages from the healthcare system.

## Composition

- Header with title "Notifications" and subtitle
- Notification list (ScrollView)
- Empty state (when no notifications)

## Notification Card

- Bell icon (colored by read status)
- Title (bold)
- Message text
- Timestamp
- Unread indicator (left border accent)

## Key Dependencies

- `phosphor-react-native` - Icons (Bell)
- `react-native-safe-area-context` - SafeAreaView
- `../../lib/api` - `fetchNotifications`, `NotificationMessage`

## Navigation Notes

- Stack screen inside the Care tab
- Accessed from Care hub → Messages
- Notification cards currently display-only
- No detail view or action buttons

## Platform Considerations

- Uses ScrollView (not FlatList, typical notification volume is low)
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Migrated from `(tabs)/messages.tsx` into the Care stack
- Currently uses placeholder/empty state in production
- Unread notifications have:
  - `border-l-4 border-l-primary-600` left border
  - Blue bell icon on `bg-primary-100`
- Read notifications have:
  - No left border
  - Gray bell icon on `bg-gray-100`
- Date formatting uses `toLocaleDateString()`

## Related Docs

- [`./care.md`](./care.md) - Care hub (access point)
- [`./profile.md`](./profile.md) - Profile with notification settings link
- [`../../staff/alerts.md`](../../staff/alerts.md) - Staff alerts screen
