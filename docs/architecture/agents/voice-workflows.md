# Voice Workflows

## Purpose

The voice architecture supports patients who want to book or manage appointments through natural speech in the mobile app. The orchestrator owns the voice session and coordinates STT, agent routing, TTS, and notifications.

## Status

- `Planned`: `agent/voice_gateway.go`, `agent/stt_client.go`, `agent/tts_client.go`, `agent/voice_session.go`
- `Target`: production-grade voice booking in multiple Indian languages with emergency escalation

## End-to-end patient voice flow

1. Patient opens `apps/mobile-patient/`.
2. The app loads tenant branding from local tenant state.
3. The patient taps the call-for-appointment action.
4. The app opens a WebSocket to `/api/ai/voice/stream` using JWT auth.
5. The orchestrator validates the JWT and checks voice-initiation permission.
6. A voice-session record is created with `tenant_id`, `user_id`, and `session_id`.
7. Patient audio is sent to Sarvam STT.
8. Transcribed text returns to the orchestrator.
9. The orchestrator classifies intent and invokes the triage agent.
10. Triage returns urgency and department.
11. The orchestrator checks booking access and invokes the booking agent.
12. Booking queries tenant-scoped availability.
13. Available slots are returned through TTS.
14. The patient confirms a slot by voice.
15. Booking creates the appointment and triggers SMS or WhatsApp confirmation through the jobs adapter.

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
