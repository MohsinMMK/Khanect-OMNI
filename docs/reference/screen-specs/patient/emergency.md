# Patient Emergency Screen

- Route: `/emergency`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/emergency.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (modal-like)
- Owning feature: emergency

## Purpose

Emergency assistance screen triggered from voice call or Care hub. Provides quick access to call hospital or emergency services.

## Composition

- Red emergency header with siren icon
- Title "EMERGENCY"
- Subtitle "This sounds like a medical emergency"
- Hospital Info Card:
  - Hospital name
  - Phone number
  - Address
- Call Hospital Now button (red, primary CTA)
- Divider with "OR"
- Dial 112 link (National Emergency)
- Back to Home button

## Key Dependencies

- `expo-router` - Navigation
- `phosphor-react-native` - Icons (Phone, MapPin, ArrowLeft, Siren)
- `expo-haptics` - Haptic feedback
- `react-native` - Linking (for tel: URLs)
- `react-native-safe-area-context` - SafeAreaView

## Hardcoded Values (TODO)

```ts
const HOSPITAL_NAME = 'Apollo Hospital';
const HOSPITAL_PHONE = '040-1234-5678';
const HOSPITAL_ADDRESS = 'Jubilee Hills, Hyderabad';
```

> These should come from tenant config or environment.

## Navigation Notes

- Triggered from VoiceCall screen via emergency long-press or from Care hub
- No tab bar (full-screen modal style)
- Back to Home → `router.replace('/')`

## Platform Considerations

- Uses `Linking.openURL()` for phone calls
- Haptic feedback on button press (`Haptics.impactAsync`)
- SafeAreaView for notch handling
- Red color scheme for urgency

## Implementation Notes

- Emergency triggered by 3-second long-press on VoiceCall screen
- Phone numbers formatted with `replace(/-/g, '')` for tel: links
- 112 is India's national emergency number
- UI uses inline styles for red color consistency

## Related Docs

- [`./voice-call.md`](./voice-call.md) - Voice call screen (trigger source)
- [`./care.md`](./care.md) - Care hub (alternative access point)
