# Phase 10: Sarvam Clients and Circuit Breaker - Context

**Gathered:** 2026-03-12
**Status:** Superseded by Phase 11 (LiveKit Voice Gateway) — STT/TTS clients, circuit breakers, and audio codecs were implemented as part of this phase's work and are reused by the LiveKit agent. The WebSocket transport was replaced by LiveKit SFU.
**Source:** ROADMAP.md Phase 10 specification

<domain>
## Phase Boundary

Implement Sarvam AI STT/TTS clients, mobile audio encoding, and circuit breaker protection for resilience. This phase provides the core voice AI provider integration and resilience patterns.

**Audio Flow:**
```
Mobile App (Opus) → WebSocket → Server (opus→WAV conversion) → Sarvam STT
Sarvam TTS → WAV → Server → WebSocket → Mobile App
```

**Key Decisions:**
- Mobile sends Opus (compressed), server converts to WAV for Sarvam
- Use `sony/gobreaker` for circuit breaker implementation
- Use `pion/opus` for audio conversion (if needed)
- Separate circuit breakers for STT and TTS
- Mock modes for all clients when `AI_PROVIDER_MODE=mock`

</domain>

<decisions>
## Implementation Decisions

### Backend - Sarvam STT Client
- **Model:** saaras:v3
- **Modes:** transcribe, translate, verbatim, translit, codemix
- **Language auto-detection:** 0.7 confidence threshold
- **Audio format:** WAV/PCM (server-side conversion from Opus)
- **WebSocket integration:** Stream audio, receive transcripts

### Backend - Sarvam TTS Client
- **Model:** bulbul:v3
- **Languages (P0):** English, Hindi, Telugu
- **Languages (P1/P2):** Urdu, Tamil, Kannada
- **Configurable:** speaker, pace, temperature
- **WebSocket integration:** Send text, receive audio chunks

### Backend - Circuit Breaker
- **Library:** github.com/sony/gobreaker
- **Separate breakers:** STT, TTS (isolated failure domains)
- **Default threshold:** 5 failures in 60 seconds
- **Fallback:** Mock mode when circuits open
- **Metrics:** State changes, failure counts

### Backend - Audio Conversion
- **Library:** github.com/pion/opus
- **Decode:** Opus → WAV for Sarvam STT
- **Encode:** WAV → Opus for mobile (if needed)

### Mobile - Audio Recording
- **Library:** expo-av (already installed ~15.0.2)
- **Format:** Opus encoding
- **Chunking:** Stream to WebSocket in small chunks

### Mobile - Audio Playback
- **Library:** expo-av
- **Format:** WAV/PCM from server
- **Buffering:** Handle jitter, packet loss

### Claude's Discretion
- Specific error handling strategies
- Exact chunk sizes for audio streaming
- Retry/backoff strategies for network failures
- Testing approach for audio components

</decisions>

<specifics>
## Specific Ideas

### API References
- Sarvam STT API: WebSocket streaming, saaras:v3 model
- Sarvam TTS API: WebSocket streaming, bulbul:v3 model

### File Locations
**Backend:**
- `services/backend/agent/stt_client.go`
- `services/backend/agent/tts_client.go`
- `services/backend/agent/circuit_breaker.go`
- `services/backend/agent/audio/encoder.go`
- `services/backend/agent/language_detector.go`

**Mobile:**
- `apps/mobile-patient/src/lib/audio/recorder.ts`
- `apps/mobile-patient/src/lib/audio/player.ts`
- `apps/mobile-patient/src/lib/audio/buffer.ts`
- `apps/mobile-patient/src/hooks/useAudioStream.ts`
- `apps/mobile-patient/src/config/audio.ts`

### Dependencies to Add
```go
// Backend
github.com/sony/gobreaker
github.com/pion/opus
```

</specifics>

<deferred>
## Deferred Ideas

- **Exotel Integration:** Phase 14 (deferred) - for SMS/WhatsApp/phone fallback
- **Advanced Audio Processing:** Noise cancellation, voice activity detection - future enhancement
- **Multiple Voice Providers:** Support for other TTS providers - future consideration

</deferred>

---

*Phase: 10-sarvam-clients-circuit-breaker*
*Context gathered: 2026-03-12*
