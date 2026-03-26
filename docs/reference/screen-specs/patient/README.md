# Patient Mobile Screens

Verified against `apps/mobile-patient/src/app/` and the shared patient shell files.

## Persona Scope

- app: mobile-patient
- default layout: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- shell pattern: `SafeAreaView` + scrollable content
- tab bar config: inline in layout file
- voice integration: LiveKit (native-only, gated for web)

## Route Inventory

### Tab Screens (Primary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Tab Icon | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/(tabs)/index` | `src/app/(tabs)/index.tsx` | inline `HomeScreen` | dashboard | Home | documented |
| `/(tabs)/appointments` | `src/app/(tabs)/appointments.tsx` | inline `AppointmentsScreen` | schedule | Calendar | documented |
| `/(tabs)/records` | `src/app/(tabs)/records.tsx` | inline `RecordsScreen` | clinical | FileText | documented |
| `/(tabs)/messages` | `src/app/(tabs)/messages.tsx` | inline `MessagesScreen` | notifications | MessageCircle | documented |
| `/(tabs)/profile` | `src/app/(tabs)/profile.tsx` | inline `ProfileScreen` | settings | User | documented |

### Stack Screens (Secondary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Navigation | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/booking` | `src/app/booking.tsx` | inline `BookingScreen` | schedule | push from Home/Appointments | documented |
| `/billing` | `src/app/billing.tsx` | inline `BillingScreen` | billing | push from Profile | documented |
| `/compliance` | `src/app/compliance.tsx` | inline `ComplianceScreen` | compliance | push from Profile | documented |
| `/emergency` | `src/app/emergency.tsx` | inline `EmergencyScreen` | emergency | push from Voice Call | documented |
| `/voice-call` | `src/app/voice-call.tsx` | inline `VoiceCallScreen` | voice | push from VoiceButton | documented |
| `/voice-history` | `src/app/voice-history.tsx` | inline `VoiceHistoryScreen` | voice | push from Profile (future) | documented |
| `/login` | `src/app/login.tsx` | inline `LoginScreen` | auth | auth gate | documented |
| `/signup` | `src/app/signup.tsx` | inline `SignupScreen` | auth | auth gate | documented |

## Navigation Notes

- Tab bar has 5 items: Home, Appointments, Records, Messages, Profile
- Tab bar is hidden on stack screens (booking, billing, etc.)
- Voice call is accessed via floating `VoiceButton` on Home screen
- Emergency screen is triggered by long-press on VoiceCall screen

## Platform Considerations

- All screens use `SafeAreaView` for notch/dynamic island handling
- `KeyboardAvoidingView` used on login/signup for keyboard handling
- Voice features use LiveKit (native-only, gated via `Platform.OS` checks)
- Camera/scan features not present in patient app (staff-only)

## Screen Docs

### Tab Screens
- [`home.md`](./home.md)
- [`appointments.md`](./appointments.md)
- [`records.md`](./records.md)
- [`messages.md`](./messages.md)
- [`profile.md`](./profile.md)

### Stack Screens
- [`booking.md`](./booking.md)
- [`billing.md`](./billing.md)
- [`compliance.md`](./compliance.md)
- [`emergency.md`](./emergency.md)
- [`voice-call.md`](./voice-call.md)
- [`voice-history.md`](./voice-history.md)
- [`login.md`](./login.md)
- [`signup.md`](./signup.md)

## Component Docs
- [`components/tab-bar.md`](./components/tab-bar.md)
