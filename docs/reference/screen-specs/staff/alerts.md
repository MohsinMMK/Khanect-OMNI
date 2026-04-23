# Staff Alerts Screen

- Route: `/(tabs)/alerts`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/alerts.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: notifications

## Purpose

Critical notifications for clinical staff. Shows alerts by severity with quick actions.

## Composition

- Header with title "Alerts" and `ScanHeaderIcon`
- Subtitle "Critical notifications"
- Alert list (FlatList)

## Alert Card

- Severity badges (dual):
  - Severity: urgent/red, high/orange, medium/yellow, low/gray
  - Type badge
- Title (bold, larger)
- Description (2 lines max)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - FlatList, RefreshControl
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useAlertsListQuery`, `MobileAlert`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/ScanHeaderIcon` - header scan action

## Severity Colors

| Severity | Background | Text | Border |
|----------|------------|------|--------|
| urgent | red-100 | red-700 | red-200 |
| high | orange-100 | orange-700 | orange-200 |
| medium | yellow-100 | yellow-700 | yellow-200 |
| low | gray-100 | gray-700 | gray-200 |

## Navigation Notes

- Tab screen (part of main navigation)
- Alert tap navigates based on `entityType`:
  - `entityType === 'patient'` → `/patient/{entityId}`
  - Others: no action (currently)
- Scan access via `ScanHeaderIcon` in header

## Platform Considerations

- Uses FlatList for performance
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Alerts sorted by severity (server-side)
- Shows empty state "No alerts"
- Dual badge layout for severity + type
- Cards have colored border matching severity
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./patient-detail.md`](./patient-detail.md) - Patient chart (destination)
- [`../patient/messages.md`](../patient/messages.md) - Patient notifications
