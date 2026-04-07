# Patient Profile Screen

- Route: `/(tabs)/profile`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/profile.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: settings

## Purpose

Patient profile and settings hub. Displays user info and provides access to billing, compliance, and app settings.

## Composition

- Header with title "Profile"
- Profile Card:
  - User avatar (initials)
  - Full name
  - Email address
- Settings Section:
  - Billing & Payments
  - Compliance & Data
  - Notifications
  - Biometric Login
  - Privacy & Security
  - Help & Support
- Sign Out button (red, bottom)

## Key Dependencies

- `expo-router` - Navigation
- `@phosphor-icons/react` - Icons (User, Bell, Shield, HelpCircle, SignOut, CaretRight, Fingerprint, CreditCard, FileCheck)
- `react-native-safe-area-context` - SafeAreaView
- `../../stores/authStore` - User data, signOut

## Navigation Notes

- Tab screen (part of main navigation)
- Billing & Payments → `/billing`
- Compliance & Data → `/compliance`
- Other settings items currently placeholder (no action)
- Sign Out triggers confirmation alert, then calls `signOut()`

## Platform Considerations

- Uses ScrollView for scrollable content
- SafeAreaView for notch handling
- Sign Out uses `Alert.alert` for iOS/Android native confirmation

## Implementation Notes

- User data from `user?.user_metadata?.full_name` and `user?.email`
- `SettingItem` component defined inline
- Settings rows show chevron for navigable items
- Sign Out is destructive action (red styling, confirmation)

## Related Docs

- [`./billing.md`](./billing.md) - Billing & payments screen
- [`./compliance.md`](./compliance.md) - DPDP compliance screen
- [`./login.md`](./login.md) - Login (destination after sign out)
