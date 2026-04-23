# Patient Voice Call Screen

- Route: `/voice-call`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/voice-call.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (full-screen)
- Owning feature: voice

## Purpose

AI voice assistant interface for patients. Handles voice connection, session state, emergency escalation, and booking confirmations.

## Composition

- Full-screen dark theme (bg-gray-900)
- Dynamic content based on connection state:
  - Unavailable state (service down)
  - Reconnecting state
  - Handoff state (human agent needed)
  - Connecting state
  - Active session (mic indicator, transcript)
- Escalation button (when triggered)
- Emergency button (hold for 3s)
- End call button (red)
- Back button (when inactive)

## Session States

| State | Color | Icon | Label |
|-------|-------|------|-------|
| idle | gray | MicOff | Ready |
| listening | green | Mic | Listening... |
| processing | yellow | MicOff | Processing... |
| responding | blue | MicOff | Responding... |
| error | red | MicOff | Error |

## Key Dependencies

- `expo-router` - Navigation
- `phosphor-react-native` - Icons (Phone, Microphone, MicrophoneSlash, ArrowsClockwise, Users, WarningCircle)
- `react-native-safe-area-context` - SafeAreaView
- `../contexts/VoiceContext` - `useVoice` hook
- `../lib/analytics/voice` - `voiceAnalytics`
- `../components/voice/BookingConfirmation` - Booking overlay
- `../components/voice/EmergencyButton` - Emergency hold button
- `../components/voice/EscalationButton` - Human escalation

## Navigation Notes

- Full-screen stack (no tab bar)
- Accessed via VoiceButton FAB on Home screen or from Care hub
- Emergency trigger → `/emergency`
- Escalation → `/reception` (not yet implemented)
- End call → `router.back()`

## Platform Considerations

- LiveKit is native-only; screen checks `isAvailable` before connecting
- SafeAreaView for notch handling
- Emergency uses long-press with haptics
- Analytics track session start/end, escalations

## Implementation Notes

- Uses `useVoice()` context for all voice state
- Tracks session duration for analytics
- Booking confirmation shown as overlay when agent requests
- Reconnection logic with max attempts
- Error recovery options (retry, contact reception)

## State Machine

```
Idle → Connecting → Connected (listening/processing/responding)
  ↓           ↓              ↓
Error    Reconnecting    Emergency → /emergency
  ↓           ↓              ↓
Back    Handoff          Escalation → /reception
```

## Related Docs

- [`./emergency.md`](./emergency.md) - Emergency screen
- [`./care.md`](./care.md) - Care hub (alternative access point)
- [`./home.md`](./home.md) - Home with VoiceButton
- [`../../mobile-shared.md`](../../mobile-shared.md) - LiveKit integration notes
