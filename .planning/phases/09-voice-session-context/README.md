# Phase 9: Voice Session and Context Management

**Status:** Superseded by Phase 11 (LiveKit Voice Gateway)

---

> **Note:** This phase was superseded by Phase 11 (LiveKit Voice Gateway). The voice session
> lifecycle (`voice_session.go`) and context manager (`context_manager.go`) from this phase
> were implemented and are reused by the LiveKit agent. The WebSocket transport layer was
> replaced by LiveKit SFU + WebRTC. Mobile WebSocket hooks were replaced by LiveKit React
> Native SDK integration (pending in Phase 11).

## Overview (Original — Superseded)

Implement voice session lifecycle, bounded context management, and mobile WebSocket foundation for in-app voice interactions.

**Architecture:** ~~In-App Voice via WebSocket~~ → Replaced by LiveKit SFU + WebRTC
- Patient speaks into mobile app microphone
- ~~Audio streams via WebSocket to backend~~ → Audio via LiveKit WebRTC
- Session state persisted in PostgreSQL
- Context managed with automatic summarization

---

## Requirements Addressed

| Requirement | Description | Plans |
|-------------|-------------|-------|
| AGENT-05 | Voice Session Management | 09-02 |
| AGENT-11 | Context Manager | 09-03 |
| AGENT-10 | Migration 005 (voice_sessions) | 09-01 |

---

## Execution Plan

### Wave 1 (Parallel)

| Plan | File | Description | Dependencies |
|------|------|-------------|--------------|
| **09-01** | `005_voice_sessions.up.sql` | Database migration for session storage | None |
| **09-02** | `voice_session.go` | Session lifecycle and state machine | None |

### Wave 2 (Sequential)

| Plan | File | Description | Dependencies |
|------|------|-------------|--------------|
| **09-03** | `context_manager.go` | Bounded context with summarization | 09-02 |
| **09-04** | Mobile WebSocket foundation | Hooks, context, store | 09-02 |

---

## Key Deliverables

### Backend (Go)

```
services/backend/agent/
├── migrations/
│   ├── 005_voice_sessions.up.sql      # Session table
│   └── 005_voice_sessions.down.sql    # Rollback
├── voice_session.go                   # Session management
├── voice_session_test.go              # Tests
├── context_manager.go                 # Context + summarization
└── context_manager_test.go            # Tests
```

### Mobile (React Native)

```
apps/mobile-patient/src/
├── hooks/
│   └── useVoiceSocket.ts              # WebSocket management
├── contexts/
│   └── VoiceContext.tsx               # Global voice state
├── stores/
│   └── voiceStore.ts                  # Zustand store
└── types/
    └── voice.ts                       # TypeScript types
```

---

## State Machine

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
                          │
                          ▼
              ┌───────────────────────┐
              │ completed/disconnected │
              └───────────────────────┘
```

---

## Context Budgets

| Mode | Tokens | Turns | Summarize At |
|------|--------|-------|--------------|
| Voice | 4096 | 20 | 3276 (80%) |
| Chat | 8192 | 50 | 6554 (80%) |

---

## Critical State (Never Summarized)

- `tenant_id` - Multi-tenant isolation
- `user_id` / `patient_id` - User identity  
- `session_language` - Language preference
- `emergency_flag` - Safety indicator

---

## Commands

```bash
# Execute entire phase
/gsd:execute-phase 9

# Execute single plan
/gsd:execute-phase 9 --plan 01

# Verify after execution
/gsd:verify-phase 9
```

---

## Success Criteria

- [ ] Migration 005 creates voice_sessions table
- [ ] VoiceSessionManager handles state transitions correctly
- [ ] Context manager tracks tokens and triggers summarization
- [ ] Critical state preserved during summarization
- [ ] Mobile WebSocket hook connects and reconnects properly
- [ ] All tests pass

---

## Next Phase

**Phase 10:** Sarvam STT/TTS Clients and Circuit Breaker

---

*Planned: 2026-03-12*
