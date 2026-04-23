# Staff Clinical Note Screen

- Route: `/patient/[id]/note`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/patient/[id]_note.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (dynamic route)
- Owning feature: clinical

## Purpose

Clinical note entry/editing form for a specific patient. Supports writing new SOAP notes or editing existing ones. Accessible from the Patient chart Notes tab.

## Composition

- Back button ("← Back")
- Title "Clinical Note"
- `NoteForm` component (main content)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`, `useLocalSearchParams`)
- `react-native` - View, Text, TouchableOpacity, ActivityIndicator
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `usePatientRecordQuery`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/notes/NoteForm` - note input form

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Patient chart → Notes tab → "+ Write" button
- Back navigation via back button or `router.back()`
- Form `onSaved` and `onCancel` both call `router.back()`
- Optional `noteId` query param for editing existing notes

## Platform Considerations

- SafeAreaView for notch handling
- `Suspense` boundary with `ActivityIndicator` fallback
- Patient data and existing note fetched via `usePatientRecordQuery` inside `NoteScreenContent`

## Implementation Notes

- Requires `id` param from URL; shows error state if missing
- Optional `noteId` param triggers edit mode (looks up note from `record.clinicalNotes`)
- `NoteForm` handles all input validation and API submission
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./patient-detail.md`](./patient-detail.md) - Patient chart (access point)
