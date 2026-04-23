# Staff Rounds Screen

- Route: `/(tabs)/index` (labeled "Rounds")
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/index.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: facilities

## Purpose

Ward overview for clinical staff. Shows bed capacity statistics and list of wards for navigation.

## Composition

- Header with title "Rounds" and subtitle "Ward overview"
- Stats row (3-column):
  - Total Beds (blue)
  - Available (green)
  - Occupied (orange)
- "Wards" section header
- Ward list (FlatList)

## Ward Card

- Ward name (bold)
- Available beds badge (green)
- Occupied count + Total beds

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - FlatList, RefreshControl
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useWardsListQuery`, `WardSummary`
- `../../lib/data-layer/runtime` - `createMobileStaffRuntime`
- `../../components/ScanFAB` - floating scan action button

## Navigation Notes

- Default tab screen (index)
- Ward tap → `/patients?ward_id={id}`
- Stats calculated from ward data
- Scan access via `ScanFAB` floating button

## Platform Considerations

- Uses FlatList for ward list
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Stats aggregated from all wards:
  - `totalBeds`: sum of all bed counts
  - `occupiedBeds`: sum of occupied beds
  - `availableBeds`: sum of available beds
- Ward cards show available count as green badge
- Empty state shows "No wards found"
- Wrapped in `Suspense` with loading fallback

## Related Docs

- [`./scan.md`](./scan.md) - Patient scanning (via ScanFAB)
- [`./patient-detail.md`](./patient-detail.md) - Patient chart view
