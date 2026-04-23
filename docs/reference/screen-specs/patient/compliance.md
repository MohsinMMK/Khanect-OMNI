# Patient Compliance Screen

- Route: `/compliance`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/compliance.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: compliance

## Purpose

Displays patient's data compliance status including DPDP Act compliance and ABDM integration status.

## Composition

- Header with back button and title "Compliance & Data"
- Loading state (ActivityIndicator)
- Error state with retry
- Info box (DPDP Act rights explanation)
- Primary Consent Card
- DPDP Act Compliance Card
- ABDM Integration Card
- Timestamp (last updated)

## Card Structure

Each card has:
- Icon + Title header
- Status badge (colored)
- Details rows (label + value)

## Key Dependencies

- `expo-router` - Navigation
- `phosphor-react-native` - Icons (Shield, Database, Pulse, CaretLeft)
- `react-native-safe-area-context` - SafeAreaView
- `../stores/authStore` - User data (patient_id)
- `@khanect/data-layer` - `useComplianceSummaryQuery`

## Status Colors

| Status | Color |
|--------|-------|
| granted, compliant, active | green (#22c55e) |
| pending, partial | amber (#f59e0b) |
| revoked, non_compliant, inactive, expired | red (#ef4444) |
| default | gray (#6b7280) |

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Profile → Compliance & Data
- Back button returns to Profile
- Pull-to-refresh supported

## Platform Considerations

- Uses StyleSheet for card styling
- SafeAreaView for notch handling
- ScrollView with RefreshControl

## Implementation Notes

- DPDP = Digital Personal Data Protection Act 2023 (India)
- ABDM = Ayushman Bharat Digital Mission
- Shows consent purpose, last updated date
- FHIR compliance indicator for ABDM
- Last audit date displayed if available
- Data fetched via `@khanect/data-layer` TanStack Query hooks

## Related Docs

- [`./profile.md`](./profile.md) - Profile screen (access point)
- [`../../admin/compliance.md`](../admin/compliance.md) - Admin compliance dashboard
