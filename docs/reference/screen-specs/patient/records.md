# Patient Records Screen

- Route: `/(tabs)/records`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/records.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: clinical

## Purpose

Displays patient's medical records with AI-generated clinical summary and categorized record list.

## Composition

- Header with title "Medical Records"
- FAB button (+) to upload records
- Clinical Summary Card (AI-generated)
- Category filter pills (All, Lab Results, Prescription, Imaging)
- Records list (filtered by category)

## Clinical Summary Card States

| State | Visual | Description |
|-------|--------|-------------|
| loading | Blue border/bg | Loading summary... |
| ready | Green border/bg | Summary with highlights |
| consent-required | Amber border/bg | Consent needed |
| unavailable | Gray border | No summary available |
| error | Rose border/bg | Error loading |

## Record Card

- Category icon (LAB, RX, IMG, DOC)
- Record title
- Category + date row
- Chevron right

## Key Dependencies

- `expo-router` - Navigation
- `date-fns` - Date formatting
- `lucide-react-native` - Icons (Plus, ChevronRight)
- `react-native-safe-area-context` - SafeAreaView
- `../../lib/api` - `fetchMedicalRecords`, `fetchPatientClinicalSummary`
- `../../lib/clinical-summary` - `loadClinicalSummaryCardState`, `resolvePatientRecordId`
- `../../stores/authStore` - User data

## Navigation Notes

- Tab screen (part of main navigation)
- FAB (+) → `/records/upload` (not yet implemented)
- Record cards are tappable (no detail screen yet)

## Platform Considerations

- ScrollView with RefreshControl for pull-to-refresh
- SafeAreaView for notch handling
- Horizontal scroll for filter pills

## Implementation Notes

- Records categorized: Lab Results, Prescription, Imaging, Report
- Category icons: LAB, RX, IMG, DOC
- Clinical summary loads via `loadClinicalSummaryCardState` helper
- Patient ID resolved from user metadata
- Upload route exists but implementation pending

## Related Docs

- [`./home.md`](./home.md) - Home screen with quick records access
- [`../../staff/patient-detail.md`](../../staff/patient-detail.md) - Staff view of patient records
