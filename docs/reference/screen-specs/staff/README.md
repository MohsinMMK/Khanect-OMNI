# Staff Mobile Screens

Verified against `apps/mobile-staff/src/app/` and the shared staff shell files.

## Persona Scope

- app: mobile-staff
- default layout: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- shell pattern: `SafeAreaView` + scrollable content
- tab bar config: inline in layout file (text-only icons)
- target users: Nurses, providers, ward staff

## Route Inventory

### Tab Screens (Primary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Tab Label | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/(tabs)/index` | `src/app/(tabs)/index.tsx` | inline `RoundsScreen` | facilities | Rounds | documented |
| `/(tabs)/tasks` | `src/app/(tabs)/tasks.tsx` | inline `TasksScreen` | tasks | Tasks | documented |
| `/(tabs)/schedule` | `src/app/(tabs)/schedule.tsx` | inline `ScheduleScreen` | schedule | Schedule | documented |
| `/(tabs)/scan` | `src/app/(tabs)/scan.tsx` | inline `ScanScreen` | facilities | Scan | documented |
| `/(tabs)/alerts` | `src/app/(tabs)/alerts.tsx` | inline `AlertsScreen` | notifications | Alerts | documented |

### Stack Screens (Secondary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Navigation | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/patient/[id]` | `src/app/patient/[id].tsx` | inline `PatientChartScreen` | clinical | push from Scan or Alerts | documented |
| `/login` | `src/app/login.tsx` | inline `StaffLoginScreen` | auth | auth gate | documented |

## Navigation Notes

- Tab bar has 5 items: Rounds, Tasks, Schedule, Scan, Alerts
- Tab bar uses text labels instead of icons (simpler, accessible)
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
- [`scan.md`](./scan.md)
- [`alerts.md`](./alerts.md)

### Stack Screens
- [`patient-detail.md`](./patient-detail.md)
- [`login.md`](./login.md)

## Component Docs
- [`components/tab-bar.md`](./components/tab-bar.md)
