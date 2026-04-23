# Staff Profile Screen

- Route: `/(tabs)/profile`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/(tabs)/profile.tsx`
- Layout file: `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: auth

## Purpose

Staff profile and account screen. Displays authenticated user information and provides sign-out action.

## Composition

- Header with staff name and role via `StaffScreenShell`
- `ScanHeaderIcon` in top-right corner
- Info card (`SurfaceCard`) with three rows:
  - Email
  - Department
  - Hospital
- Sign Out button (red bordered, full width)

## Profile Info Card

- Email: from `user?.email`
- Department: from `user_metadata.department`
- Hospital: from `user_metadata.hospital_name`
- Fallbacks: "Not available" / "Not assigned"

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - View, Text, TouchableOpacity, ScrollView
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/shared` - `SurfaceCard`
- `../../stores/authStore` - `useAuthStore`, `signOut`
- `../../components/ScanHeaderIcon` - header scan action
- `../../components/staff-screen-shell` - `StaffScreenShell`

## Navigation Notes

- Tab screen (5th tab, part of main navigation)
- Sign Out → `router.replace('/login')` after `signOut()`
- Scan access via `ScanHeaderIcon` in header

## Platform Considerations

- Uses ScrollView for content
- SafeAreaView for notch handling
- Sign Out uses red border styling for destructive action

## Implementation Notes

- Reads `user_metadata` from auth store for name, role, department, hospital_name
- Wraps content in `StaffScreenShell` for consistent header styling
- Uses `SurfaceCard` with `persona="staff"` for info display
- `signOut` is async and triggers navigation after completion

## Security Notes

- No sensitive data editing (read-only profile)
- Sign out clears auth state and redirects to login
- Staff accounts pre-created (no self-registration)

## Related Docs

- [`./login.md`](./login.md) - Login destination after sign out
- [`./components/tab-bar.md`](./components/tab-bar.md) - Tab bar configuration
