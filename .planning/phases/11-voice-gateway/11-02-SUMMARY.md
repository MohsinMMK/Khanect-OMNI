---
phase: 11
plan: 02
title: Mobile LiveKit Voice UI
status: complete
started: 2026-03-18
completed: 2026-03-18
commit: ed732030
---

# Summary: Mobile LiveKit Voice UI

## What Was Done

Replaced WebSocket voice transport with LiveKit React Native SDK in mobile-patient app.

### New Files
- `src/hooks/useVoiceRoom.ts` — LiveKit room connection hook (replaces useVoiceSocket.ts). Fetches token from POST /api/ai/voice/token, creates Room, enables local microphone, handles events (Connected, Disconnected, Reconnecting, TrackSubscribed, DataReceived), parses data channel messages, exponential backoff reconnection.
- `src/components/voice/VoiceButton.tsx` — FAB with Mic icon, absolute bottom-right, navigates to /voice-call
- `src/components/voice/BookingConfirmation.tsx` — Booking overlay card with doctor/dept/datetime, confirm/cancel buttons
- `src/app/voice-call.tsx` — Full-screen dark voice call screen with color-coded state indicator, transcript display, end call button, BookingConfirmation overlay

### Modified Files
- `src/types/voice.ts` — Removed WS types (VoiceMessageType, VoiceMessage, AudioChunkPayload, etc.), added VoiceTokenResponse, DataMessageType, DataMessage, BookingPayload
- `src/config/audio.ts` — Removed Opus encoding settings, kept capture options and session limits
- `src/contexts/VoiceContext.tsx` — Added transcript/booking props, updated from useVoiceSocket to useVoiceRoom
- `src/app/_layout.tsx` — VoiceProviderWrapper using useVoiceRoom, wraps Slot
- `src/app/(tabs)/index.tsx` — Added VoiceButton FAB

### Deleted Files
- `src/hooks/useVoiceSocket.ts` — Fully replaced by useVoiceRoom.ts

### Dependencies Added
- `@livekit/react-native`, `@livekit/react-native-webrtc`, `livekit-client`
- `@livekit/react-native-webrtc` plugin in app.json (microphone permission)

### Key Decisions
- Requires development build (not Expo Go) — native WebRTC modules
- Zustand voiceStore.ts reused unchanged
- Data channel for metadata (transcripts, state, bookings) — no separate WebSocket

## Verification
- TypeScript compilation passes
- CI passed (Deploy Staging workflow)
