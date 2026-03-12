# Phase 9: Voice Session and Context Management - Context

**Gathered:** 2026-03-12
**Status:** Ready for planning
**Source:** ROADMAP.md Phase 9 specification

---

<domain>
## Phase Boundary

This phase implements voice session lifecycle and bounded context management for in-app voice interactions (patient speaks into mobile app, not phone/PSTN).

**What this phase delivers:**
1. Backend voice session management with state machine
2. Bounded context manager with summarization
3. Database migration for session storage
4. Mobile WebSocket hook and voice context foundation

**What this phase does NOT include:**
- Sarvam STT/TTS clients (Phase 10)
- Voice gateway WebSocket endpoint (Phase 11)
- Escalation system (Phase 12)
- Exotel integration (Phase 14 - deferred)

**Architecture decisions locked:**
- In-app voice only (WebSocket-based)
- No phone/PSTN integration
- Mobile sends Opus, server converts to WAV
- Emergency shows in-app screen (not phone transfer)
- Session state persisted in PostgreSQL
- Context summarization at 80% token budget

</domain>

<decisions>
## Implementation Decisions

### Session Management (AGENT-05)
- **State machine states:** connecting → authenticating → language_detecting → listening → processing → responding → listening/completed/disconnected
- **Session timeout:** 5 minutes configurable
- **Context retention:** 20 turns for voice, 4096 tokens
- **Critical state protection:** emergency_flag, tenant_id, patient_id never summarized

### Context Manager (AGENT-11)
- **Token budgets:** 4096 for voice, 8192 for chat
- **Summarization trigger:** 80% of token budget
- **Summarization model:** Fast/cheap model (not primary LLM)
- **Critical state preservation:** During summarization, protected fields are preserved

### Database (AGENT-10)
- **Migration 005:** voice_sessions table with state tracking
- **Fields:** session_id, tenant_id, user_id, language, intent, triage_result, booking_id, emergency_flag, created_at, updated_at, expires_at

### Mobile Foundation
- **WebSocket hook:** useVoiceSocket.ts with reconnection (60s window)
- **State management:** Zustand store for voice state
- **Audio:** expo-av for recording/playback (Phase 10 adds Opus encoding)

### Claude's Discretion
- Specific Go package structure within agent service
- Exact database index choices for session queries
- Error message wording for session failures
- Mobile UI component styling details
- Specific WebSocket message protocol version

</decisions>

<specifics>
## Specific Ideas

### Session State Machine
```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│  connecting │────▶│authenticating│────▶│language_detecting│
└─────────────┘     └─────────────┘     └─────────────────┘
                                                  │
                    ┌─────────────┐              ▼
           ┌───────│  listening  │◀─────┌─────────────┐
           │       └─────────────┘      │  responding │
           │              │             └─────────────┘
           │              ▼                    ▲
           │       ┌─────────────┐             │
           └──────│  processing │─────────────┘
                   └─────────────┘
```

### WebSocket Protocol (Mobile ↔ Server)
```typescript
interface VoiceMessage {
  type: 'audio_chunk' | 'transcript' | 'response' | 'error' | 'ping' | 'pong' | 'state_change';
  payload: any;
  timestamp: number;
  session_id: string;
}
```

### Token Budget Math
- Voice: 4096 tokens ≈ 20 turns average
- Summarize at: 3276 tokens (80%)
- Reserve for summarization: 512 tokens
- Available per turn: ~180 tokens average

### Critical State Fields (Never Summarized)
- `tenant_id` - Multi-tenant isolation
- `user_id` / `patient_id` - User identity
- `session_language` - Language preference
- `emergency_flag` - Safety indicator
- `session_id` - Session identification

</specifics>

<deferred>
## Deferred Ideas

- Full WebSocket gateway implementation (Phase 11)
- Audio encoding/decoding (Phase 10)
- Emergency escalation UI (Phase 12)
- Session history/analytics (Phase 13)
- Voice session encryption at rest (future security enhancement)
- Cross-device session handoff (future feature)

</deferred>

---

*Phase: 09-voice-session-context*
*Context gathered: 2026-03-12 from ROADMAP.md Phase 9*
