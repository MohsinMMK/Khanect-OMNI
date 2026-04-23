# Staff Record Vitals Screen

- Route: `/patient/[id]/vitals`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/patient/[id]_vitals.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (dynamic route)
- Owning feature: clinical

## Purpose

Vitals data entry form for a specific patient. Accessible from the Patient chart Vitals tab.

## Composition

- Back button ("← Back")
- Title "Record Vitals"
- Patient initials avatar (top-right, if name available)
- `VitalsForm` component (main content)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`, `useLocalSearchParams`)
- `react-native` - View, Text, TouchableOpacity, ActivityIndicator
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `usePatientRecordQuery`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/vitals/VitalsForm` - vitals input form

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Patient chart → Vitals tab → "+ Record" button
- Back navigation via back button or `router.back()`
- Form `onSaved` and `onCancel` both call `router.back()`

## Platform Considerations

- SafeAreaView for notch handling
- `Suspense` boundary with `ActivityIndicator` fallback
- Patient data fetched via `usePatientRecordQuery` inside `VitalsScreenContent`

## Implementation Notes

- Requires `id` param from URL; shows error state if missing
- `VitalsForm` handles all input validation and API submission
- Patient avatar shows first initials of `first_name` + `last_name`
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./patient-detail.md`](./patient-detail.md) - Patient chart (access point)
