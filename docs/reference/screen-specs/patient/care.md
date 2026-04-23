# Patient Care Screen

- Route: `/(tabs)/care`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/care/index.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/care/_layout.tsx`
- Navigation type: `tabs` (Care tab stack)
- Owning feature: care

## Purpose

Unified entry point for all care interactions. Groups messages, AI assistant, voice call, and emergency under a single tab.

## Composition

- Header with title "Care" and subtitle
- Primary CTA card: "Start Care Session" (Phone icon) → `/voice-call`
- Care actions list:
  - Messages (ChatCircle icon) → `/care/messages`
  - AI Assistant (Robot icon) → `/care/ai`
  - Voice Call (Phone icon) → `/voice-call`
  - Emergency (FirstAid icon, destructive variant) → `/emergency`
- Empty state hint card

## Care Action Row

- Icon in a rounded gray circle
- Title (bold)
- Description (gray, smaller)
- Chevron right (`CaretRight`)
- Destructive variant uses red border for Emergency

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `phosphor-react-native` - Icons (ChatCircle, Phone, Robot, FirstAid, CaretRight)
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/shared` - `SurfaceCard`
- `../../../components/patient-screen-shell` - `PatientScreenShell`

## Navigation Notes

- Tab screen (part of main navigation)
- Care hub routes to nested stack screens within the Care tab
- Voice call and emergency are app-root modals accessed via `router.push()`

## Platform Considerations

- Uses ScrollView with `showsVerticalScrollIndicator={false}`
- SafeAreaView for notch handling
- Each care action is a `TouchableOpacity` with `accessibilityRole="button"`

## Implementation Notes

- Care tab stack layout (`care/_layout.tsx`) uses `Stack` with `headerShown: false`
- Messages screen was migrated from `(tabs)/messages.tsx` into this stack
- AI assistant screen is a placeholder linking to voice call

## Related Docs

- [`./messages.md`](./messages.md) - Messages / notifications screen
- [`./voice-call.md`](./voice-call.md) - Voice call screen
- [`./emergency.md`](./emergency.md) - Emergency screen
