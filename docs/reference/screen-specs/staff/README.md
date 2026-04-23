# Staff Mobile Screens

Verified against `apps/mobile-staff/src/app/` and the shared staff shell files.

## Persona Scope

- app: mobile-staff
- default layout: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- shell pattern: `SafeAreaView` + scrollable content
- tab bar config: `NativeTabs` from `expo-router/unstable-native-tabs` with SF Symbols (iOS) and Material Symbols (Android)
- target users: Nurses, providers, ward staff
- icon library: `phosphor-react-native` (used in `ScanHeaderIcon`, `ScanFAB`)

## Route Inventory

### Tab Screens (Primary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Tab Label | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/(tabs)/index` | `src/app/(tabs)/index.tsx` | inline `RoundsScreen` | facilities | Rounds | documented |
| `/(tabs)/tasks` | `src/app/(tabs)/tasks.tsx` | inline `TasksScreen` | tasks | Tasks | documented |
| `/(tabs)/schedule` | `src/app/(tabs)/schedule.tsx` | inline `ScheduleScreen` | schedule | Schedule | documented |
| `/(tabs)/alerts` | `src/app/(tabs)/alerts.tsx` | inline `AlertsScreen` | notifications | Alerts | documented |
| `/(tabs)/profile` | `src/app/(tabs)/profile.tsx` | inline `ProfileScreen` | auth | Profile | documented |

### Stack Screens (Secondary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Navigation | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/scan` | `src/app/scan.tsx` | inline `ScanScreen` | facilities | FAB on Rounds/Tasks, header icon elsewhere | documented |
| `/patient/[id]` | `src/app/patient/[id].tsx` | inline `PatientChartScreen` | clinical | push from Scan or Alerts | documented |
| `/patient/[id]/vitals` | `src/app/patient/[id]_vitals.tsx` | inline `RecordVitalsScreen` | clinical | push from Patient chart Vitals tab | documented |
| `/patient/[id]/note` | `src/app/patient/[id]_note.tsx` | inline `ClinicalNoteScreen` | clinical | push from Patient chart Notes tab | documented |
| `/claims/upload` | `src/app/claims/upload.tsx` | inline `ClaimsUploadScreen` | billing | manual nav / future integration | documented |
| `/login` | `src/app/login.tsx` | inline `StaffLoginScreen` | auth | auth gate | documented |

## Navigation Notes

- Tab bar has 5 items: **Rounds, Tasks, Schedule, Alerts, Profile**
- Tab bar uses native icons: SF Symbols on iOS, Material Symbols on Android (via `NativeTabs.Trigger.Icon`)
- **Scan is not a tab** — it lives at `/scan` (non-tab route) and is accessible via `ScanFAB` on Rounds/Tasks or `ScanHeaderIcon` in headers
- Scan screen uses camera for barcode/QR scanning
- Patient detail is dynamic route with `[id]` parameter
- Login is separate from patient app login

## Platform Considerations

- All screens use `SafeAreaView` for notch/dynamic island handling
- Scan screen requires camera permissions
- Uses `expo-camera` for barcode scanning
- Supports QR, EAN13, EAN8, Code128, Code39

## Screen Docs

### Tab Screens
- [`home.md`](./home.md) (Rounds)
- [`tasks.md`](./tasks.md)
- [`schedule.md`](./schedule.md)
- [`alerts.md`](./alerts.md)
- [`profile.md`](./profile.md)

### Stack Screens
- [`scan.md`](./scan.md)
- [`patient-detail.md`](./patient-detail.md)
- [`patient-vitals.md`](./patient-vitals.md)
- [`patient-note.md`](./patient-note.md)
- [`claims-upload.md`](./claims-upload.md)
- [`login.md`](./login.md)

## Component Docs
- [`components/tab-bar.md`](./components/tab-bar.md)
