# Voice Workflows

## Purpose

The voice architecture supports patients who want to book or manage appointments through natural speech in the mobile app. The orchestrator owns the voice session and coordinates STT, agent routing, TTS, and notifications.

## Status

- `Implemented`: `agent/voice_gateway.go`, `agent/stt_client.go`, `agent/tts_client.go`, `agent/voice_session.go`, `agent/livekit_config.go`, `agent/livekit_token.go`, `agent/livekit_agent.go`, `agent/genkit_voice_pipeline.go`, `agent/language_detector.go`, `agent/audio_publish.go`
- LiveKit voice gateway deployed to staging
- `Target`: production-grade voice on physical devices (WebRTC unsupported in Expo Go), Exotel SIP transfer for emergency escalation

## End-to-end patient voice flow

1. Patient opens `apps/mobile-patient/`.
2. The app loads tenant branding from local tenant state.
3. The patient taps the call-for-appointment action.
4. The app calls `POST /api/ai/voice/token` with JWT auth and optional language hint.
5. The backend validates the JWT, checks the `AGENT_VOICE_ENABLED` feature flag and LiveKit configuration.
6. A LiveKit room is created (2-participant limit, 2-minute empty timeout).
7. A voice-session record is persisted with `tenant_id`, `user_id`, `session_id`, and `correlation_id`.
8. A client LiveKit token and an agent LiveKit token are generated.
9. The server-side `LiveKitAgent` joins the room in a background goroutine.
10. The client connects to the LiveKit room using the returned token and URL.
11. Patient audio arrives as WebRTC audio track; the agent subscribes and reads RTP packets.
12. Silence detection (800ms threshold) triggers processing of accumulated audio.
13. Audio is sent to Sarvam STT (WebSocket, with circuit breaker fallback to mock).
14. Transcribed text is checked for P0 emergency keywords before any other processing.
15. Safety screening runs (PII detection, jailbreak detection).
16. The voice pipeline classifies intent (LLM-based or deterministic keyword fallback).
17. Tools execute based on intent (slot check, triage, booking draft).
18. The pipeline generates a natural language response via the voice agent LLM.
19. Response text is synthesized through Sarvam TTS (WebSocket, with circuit breaker fallback).
20. TTS audio is published to the LiveKit room via Opus audio track (CGO-enabled platforms) or data channel (Windows dev).
21. Emergency, escalation, and farewell events are sent via LiveKit data channel.
22. Inactivity timeout (5 minutes) or farewell intent cleanly closes the session.

Note: the original WebSocket endpoint (`GET /api/ai/voice/stream`) is deprecated and returns 410 Gone, directing clients to the LiveKit-based flow.

## Security checkpoints

- JWT must be valid and unexpired.
- `tenant_id` must map to an active tenant.
- OpenFGA check runs before each protected agent dispatch.
- Database access remains tenant-scoped through adapter filters and RLS.
- `agent/safety.go` screens voice-transcribed text before processing.

## Session state expectations

Voice sessions need durable state for:
- session identifier
- tenant identifier
- user identifier
- language
- active intent
- triage result
- selected slot
- booking identifier
- completion or timeout state

## Supported languages

| Language | STT | TTS | Priority |
|----------|-----|-----|----------|
| English | Yes | Yes | P0 |
| Hindi | Yes | Yes | P0 |
| Telugu | Yes | Yes | P0 |
| Urdu | Yes | Yes | P1 |
| Tamil | Yes | Yes | P2 |
| Kannada | Yes | Yes | P2 |

## Language routing

Sarvam STT auto-detects language. The orchestrator stores the session language and instructs the LLM and TTS to reply in the same language. If detection confidence drops below `0.7`, the system should ask the patient to confirm the language before continuing.

## Translation policy

Patient-facing interaction stays in the patient's preferred language. Clinical normalization can happen in English for downstream records, but the user response and confirmation messages should be returned in the patient's language.

## Voice-specific failure handling

If STT, TTS, or booking work degrades, the orchestrator should either retry inside budget, fall back to a human escalation path, or safely terminate the interaction with a clear next step. Emergency handling never waits on normal voice flow.
