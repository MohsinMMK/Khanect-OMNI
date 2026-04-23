# Staff Scan Screen

- Route: `/scan`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/scan.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: facilities

## Purpose

Barcode/QR scanner for patient wristbands. Allows quick patient lookup and chart access.

## Composition

States:
1. **Permission Request** - Camera permission not granted
2. **Scanner** - Active camera view with overlay
3. **Success** - Patient found, show summary
4. **Error** - Scan failed or patient not found

## Scanner View

- Full-screen camera (black background)
- White rounded-rectangle overlay (256x256px)
- Instruction text: "Point camera at wristband"

## Success View

- Patient name + initials avatar
- Date of birth
- Blood type (if available)
- Allergies warning (if available)
- Current bed location (if available)
- Actions: "View Full Chart", "Scan Again"

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `expo-camera` - `CameraView`, `useCameraPermissions`
- `react-native-safe-area-context` - SafeAreaView
- `../lib/api` - `scanBarcode`, `ScanResult`

## Supported Barcode Types

- QR
- EAN13
- EAN8
- Code128
- Code39

## Navigation Notes

- **Not a tab screen** — accessible via:
  - `ScanFAB` floating button on Rounds and Tasks screens
  - `ScanHeaderIcon` in header on Alerts, Schedule, and Profile screens
- "View Full Chart" → `/patient/{id}`
- Back navigation returns to previous screen

## Platform Considerations

- Requires camera permission
- Permission denial shows graceful fallback
- Camera view uses `flex: 1` for full screen
- SafeAreaView for notch handling

## Implementation Notes

- Barcode scanned via `onBarcodeScanned` callback
- API `scanBarcode` returns patient data
- One scan per session (resets with "Scan Again")
- Shows loading state during API call

## Security Notes

- Only shows limited info before chart access
- Allergies prominently displayed
- Requires explicit tap to view full chart

## Related Docs

- [`./patient-detail.md`](./patient-detail.md) - Full patient chart
- [`./home.md`](./home.md) - Ward rounds (alternative access)
- [`./components/tab-bar.md`](./components/tab-bar.md) - Scan is no longer a tab
