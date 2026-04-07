# Patient Messages Screen

- Route: `/(tabs)/messages`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/messages.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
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

- `@phosphor-icons/react` - Icons (Bell)
- `react-native-safe-area-context` - SafeAreaView
- `../../lib/api` - `fetchNotifications`, `NotificationMessage`

## Navigation Notes

- Tab screen (part of main navigation)
- Notification cards currently display-only
- No detail view or action buttons

## Platform Considerations

- Uses ScrollView (not FlatList, typical notification volume is low)
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Currently uses placeholder/empty state in production
- Unread notifications have:
  - `border-l-4 border-l-primary-600` left border
  - Blue bell icon on `bg-primary-100`
- Read notifications have:
  - No left border
  - Gray bell icon on `bg-gray-100`
- Date formatting uses `toLocaleDateString()`

## Related Docs

- [`./profile.md`](./profile.md) - Profile with notification settings link
- [`../../staff/alerts.md`](../../staff/alerts.md) - Staff alerts screen
